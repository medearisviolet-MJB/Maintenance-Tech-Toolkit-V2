
'use strict';

// MTT V2 — Read-only styling audit

const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;

const colorPattern =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?![\w-])|\b(?:rgba?|hsla?)\([^)]*\)/gi;

const uiProperty =
  /(?<![\w-])(?:background(?:-color|-image)?|color|border(?:-[\w-]+)?|outline(?:-[\w-]+)?|box-shadow|text-shadow|accent-color)\s*:\s*([^;{}]+)/gi;


function count(text, pattern) {
  return Array.from(text.matchAll(pattern)).length;
}


// Locate JavaScript and CSS files.

function walk(dir) {

  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir, {
    withFileTypes: true
  }).flatMap(entry => {

    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return walk(full);
    }

    return entry.isFile() &&
      /\.(?:css|js|mjs|cjs)$/i.test(entry.name)
      ? [full]
      : [];
  });
}


// Inspect individual files.

function audit(file) {

  const source = fs.readFileSync(file, 'utf8');

  const isCSS = /\.css$/i.test(file);

  const embedded = [
    ...source.matchAll(
      /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi
    )
  ];

  const inline = [
    ...source.matchAll(
      /\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi
    )
  ];

  const chunks = isCSS
    ? [{ text: source, offset: 0 }]
    : [
        ...embedded.map(m => ({
          text: m[1],
          offset: m.index + m[0].indexOf('>') + 1
        })),

        ...inline.map(m => ({
          text: m[2],
          offset: m.index + m[0].indexOf(m[1]) + 1
        }))
      ];

  const legacy = [];
  const selectors = new Map();


  // Examine styling declarations.

  for (const chunk of chunks) {

    const css = chunk.text.replace(
      /\/\*[\s\S]*?\*\//g,
      m => m.replace(/[^\r\n]/g, ' ')
    );

    for (const m of css.matchAll(uiProperty)) {

      if (!count(m[1], colorPattern)) continue;

      const line = source
        .slice(0, chunk.offset + m.index)
        .split('\n').length;

      legacy.push({
        line,
        rule: m[0].replace(/\s+/g, ' ').trim()
      });
    }


    // Identify repeated selectors.

    for (const m of css.matchAll(/([^{};]+)\{/g)) {

      const selector = m[1]
        .trim()
        .replace(/\s+/g, ' ');

      if (
        !selector ||
        selector.startsWith('@') ||
        !/^[.#\w:\[*]/.test(selector)
      ) continue;

      selectors.set(
        selector,
        (selectors.get(selector) || 0) + 1
      );
    }
  }

  const duplicates = [...selectors]
    .filter(([, n]) => n > 1);


  return {

    file: path.relative(root, file)
      .replace(/\\/g, '/'),

    embedded: embedded.length,

    inline: inline.length,

    jsStyle: count(
      source,
      /\.style\s*(?:\.[\w$]+\s*(?:=(?!=)|\()|\[)/g
    ),

    tokens: count(
      source,
      /var\(\s*--ui-[\w-]+/g
    ),

    colors: count(source, colorPattern),

    legacy,

    duplicates
  };
}


// Scan project folders.

const files = [
  ...walk(path.join(root, 'js')),
  ...walk(path.join(root, 'css'))
];


if (!files.length) {

  console.error(
    'No JS or CSS files found. ' +
    'Put this script in the project root.'
  );

  process.exitCode = 1;

} else {

  const report = files
    .map(audit)
    .sort((a, b) =>
      b.legacy.length - a.legacy.length ||
      a.file.localeCompare(b.file)
    );


  console.log(
    '\nMTT V2 — READ-ONLY STYLE AUDIT\n'
  );

  console.log(
    `Scanned ${files.length} files.\n`
  );


  // Display overall results.

  console.table(report.map(r => ({

    File: r.file,

    Blocks: r.embedded,

    Inline: r.inline,

    JSStyle: r.jsStyle,

    Tokens: r.tokens,

    Colors: r.colors,

    Legacy: r.legacy.length,

    Repeat: r.duplicates.length

  })));


  // Display priority review candidates.

  console.log(
    '\nTOP STYLE REVIEW CANDIDATES\n'
  );

  for (const r of report
    .filter(r => r.legacy.length)
    .slice(0, 12)) {

    console.log(
      `${r.file} — ${r.legacy.length} ` +
      'literal UI color declarations'
    );

    for (const item of r.legacy.slice(0, 4)) {

      console.log(
        `  L${item.line}: ` +
        item.rule.slice(0, 120)
      );
    }

    if (r.duplicates.length) {

      console.log(
        '  Repeated selectors: ' +
        r.duplicates
          .slice(0, 3)
          .map(([s, n]) => `${s} (${n})`)
          .join(', ')
      );
    }

    console.log('');
  }


  console.log(
    'Review only: colors, repeated selectors ' +
    'and inline styles may be intentional.'
  );

  console.log(
    'Audit finished. No project files were modified.'
  );
}
