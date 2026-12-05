
'use strict';

const fs = require('node:fs');

const file = process.argv[2] || 'style.css';
const backup = file + '.before-theme.bak';

const original = fs.readFileSync(file, 'utf8');

if (
  !original.includes('Phase 1: Application Shell') ||
  !original.includes('Phase 2: Interior Tool Panels') ||
  (original.match(/:root\s*\{/g) || []).length !== 2
) {
  throw new Error(
    'Unexpected stylesheet version. No changes made.'
  );
}

if (fs.existsSync(backup)) {
  throw new Error(
    'Backup already exists. No changes made.'
  );
}


// =========================================
// CENTRALIZED MTT DESIGN TOKENS
// =========================================

const tokens = `:root {

  --ui-background: #171a1e;
  --ui-panel: #23272c;
  --ui-control: #2c3137;
  --ui-border: #454c54;
  --ui-accent: #61a6ee;
  --ui-muted: #a8afb8;
  --ui-selection: #303e4c;

  --ui-text: #e2e8f0;
  --ui-inset: #191c20;
  --ui-input-border: #555d66;

  --ui-primary: #344d64;
  --ui-primary-border: #597f9e;
  --ui-primary-hover: #405e78;
  --ui-hover: #373d44;

  --ui-reading: #8cc0f5;

  --ui-radius: 4px;
  --ui-panel-radius: 6px;

  --ui-font: "Segoe UI", Arial, sans-serif;
  --ui-mono: Consolas, monospace;

  /* Legacy aliases */

  --bg: var(--ui-background);
  --shell: var(--ui-background);
  --panel: var(--ui-panel);
  --raised: var(--ui-control);
  --light: var(--ui-selection);
  --line: var(--ui-border);

  --txt: #edf4fb;
  --muted: var(--ui-muted);
  --blue: var(--ui-accent);

  --red: #d14b50;
  --green: #50d588;
  --amber: #f4bf54;

  --shadow: 0 8px 26px #0005;

}`;

let rootCount = 0;

let css = original.replace(
  /:root\s*\{[^{}]*\}/g,
  () => ++rootCount === 1 ? tokens : ''
);


// =========================================
// STANDARD COMPONENT STYLES
// =========================================

const patches = new Map();

const add = (selectors, declarations) => {

  for (const s of selectors.split('|')) {

    patches.set(s, {
      ...patches.get(s),
      ...declarations
    });

  }

};

const panel = {
  background: 'var(--ui-panel)',
  'border-color': 'var(--ui-border)',
  'border-radius': 'var(--ui-panel-radius)',
  'box-shadow': 'none'
};

const inset = {
  background: 'var(--ui-inset)',
  'border-color': 'var(--ui-border)',
  'border-radius': 'var(--ui-radius)'
};

const control = {
  background: 'var(--ui-control)',
  'border-color': 'var(--ui-border)',
  'border-radius': 'var(--ui-radius)'
};

const field = {
  background: 'var(--ui-background)',
  'border-color': 'var(--ui-input-border)',
  'border-radius': 'var(--ui-radius)',
  color: 'var(--ui-text)'
};


// Shared application panels

add(
  '.sidebar,.panel|.moduleTile|.peDetails|' +
  '.subpanel|.mttCalcDetails|.etCard|' +
  '.edCard|.icdCard|.etsPanel|.footerbar',
  panel
);


// Recessed measurement and diagram panels

add(
  '.stat|.peMeta>div|.peFacts>div|' +
  '.edMetrics>div|.edHtElement|' +
  '.edAnSignalMeter|.etsMachine|' +
  '.schematic|.peWire|.icdGraphic|' +
  '.etsGraphic|#edSnDiagram|#edAnDiagram|' +
  '.placeholderGraphic|.rung',
  inset
);


// Control surfaces

add(
  '.tag|.step|.pill|.badgeDemo|' +
  '.lampGroup|.helpbtn|.peDetails>summary|' +
  '.edSnExamples button|#edHtExample,#edHtFault',
  control
);


// Troubleshooting and diagnostic panels

add(
  '.edMessage|.etBlock|' +
  '.icdExplanation,.icdTroubleshooting',
  {
    background: 'var(--ui-inset)',
    'border-radius': 'var(--ui-radius)'
  }
);


// Input fields

add(
  '.search input|.faultRow select|' +
  '.etToolbar input,.etToolbar select|' +
  '.edField input|.edField select|' +
  '.etsPanel select',
  field
);


// Secondary text

add(
  '.moduleTile span|.peNote|.peMeta small|' +
  '.peFacts|.tag label|.tag strong|' +
  '.etCount|.edAnSignalLabels|.lower|' +
  '.footNote|.etsSmall|.etCategory|.icdCategory',
  {
    color: 'var(--ui-muted)'
  }
);


// Hover states

add(
  '.moduleTile:hover',
  {
    'border-color': 'var(--ui-accent)'
  }
);

add(
  '.helpbtn:hover|.edSnExamples button:hover',
  {
    background: 'var(--ui-hover)'
  }
);


// Progress indicators

add(
  '.edAnSignalTrack|.progress',
  {
    background: 'var(--ui-control)'
  }
);

add(
  '.progress>span',
  {
    background: 'var(--ui-accent)'
  }
);


// Numerical readings

add(
  '.edAnSignalMeter strong|' +
  '.edMetrics strong|' +
  '.etsHistoryRow strong',
  {
    color: 'var(--ui-reading)',
    'font-family': 'var(--ui-mono)',
    'font-variant-numeric': 'tabular-nums'
  }
);

add(
  '.peMeta strong',
  {
    'font-family': 'var(--ui-mono)'
  }
);


// Diagnostic headings

add(
  '.edBody h4|' +
  '.icdExplanation h4,.icdTroubleshooting h4|' +
  '.etChecks h4',
  {
    color: 'var(--ui-accent)'
  }
);


// Secondary controls

add(
  '.edSnExamples button|' +
  '#edHtExample,#edHtFault|.helpbtn',
  {
    color: 'var(--ui-text)',
    'font-weight': '600'
  }
);


// Preserve pressed-control indication

add(
  '.etsPanel button[aria-pressed="true"]',
  {
    'border-color': '#fbbf24'
  }
);


// =========================================
// UPDATE EXISTING CSS RULES
// =========================================

const normalize = s => s
  .replace(/\s+/g, ' ')
  .trim()
  .replace(/\s*,\s*/g, ',')
  .replace(/\s*>\s*/g, '>');

const seen = new Set();

const leaf = /([^{}]+)\{([^{}]*)\}/g;

css = css.replace(
  leaf,
  (rule, header, body) => {

    const key = normalize(
      header.replace(/\/\*[\s\S]*?\*\//g, '')
    );

    if (!patches.has(key)) {
      return rule;
    }

    if (
      !/(?:^|;)\s*(?:background|color|border(?:-color)?)\s*:/i
        .test(body)
    ) {
      return rule;
    }

    seen.add(key);

    for (
      const [prop, value]
      of Object.entries(patches.get(key))
    ) {

      body = body.replace(
        new RegExp(
          '(^|;)\\s*' + prop + '\\s*:[^;]*',
          'g'
        ),
        '$1'
      );

      body = body
        .trimEnd()
        .replace(/;+\s*$/, '');

      body +=
        ';\n    ' + prop + ': ' + value + ';\n';

    }

    return header + '{' + body + '}';

  }
);

if (seen.size !== patches.size) {

  const missing = [...patches.keys()]
    .filter(k => !seen.has(k));

  throw new Error(
    'Unexpected selectors: ' +
    missing.join(', ') +
    '. No changes made.'
  );

}


// =========================================
// NORMALIZE EXISTING REFINEMENT RULES
// =========================================

const marker = css.indexOf(
  '/* =========================================\n' +
  '   MTT V2 - PROFESSIONAL UI REFINEMENT'
);

const pos = marker >= 0
  ? marker
  : css.indexOf(
      '/* =========================================\r\n' +
      '   MTT V2 - PROFESSIONAL UI REFINEMENT'
    );

if (pos < 0) {

  throw new Error(
    'Theme section not found. No changes made.'
  );

}

const palette = {

  '#e2e8f0': '--ui-text',
  '#191c20': '--ui-inset',
  '#555d66': '--ui-input-border',

  '#344d64': '--ui-primary',
  '#597f9e': '--ui-primary-border',
  '#405e78': '--ui-primary-hover',

  '#373d44': '--ui-hover',
  '#8cc0f5': '--ui-reading'

};

let theme = css.slice(pos).replace(
  /#[0-9a-f]{6}\b/gi,
  color => palette[color.toLowerCase()]
    ? `var(${palette[color.toLowerCase()]})`
    : color
);

theme = theme
  .replace(
    'Phase 1: Application Shell',
    'Shared UI - Application Shell'
  )
  .replace(
    'Phase 2: Interior Tool Panels',
    'Shared UI - Interior Tool Panels'
  );

css = css.slice(0, pos) + theme;


// Preserve amber indication on selected controls

css = css.replace(
  /\.etsPanel button\[aria-pressed="true"\]\s*\{/g,

  '.etsPanel button[aria-pressed="true"],\n' +
  '.etsPanel button:not(.etsGreen):not(.etsRed)' +
  '[aria-pressed="true"] {'
);


// Remove empty declarations

css = css
  .replace(/;\s*;/g, ';')
  .replace(/\{\s*;/g, '{');


// =========================================
// CREATE BACKUP AND SAVE STYLESHEET
// =========================================

fs.writeFileSync(
  backup,
  original,
  { flag: 'wx' }
);

fs.writeFileSync(file, css);

console.log(
  `Updated ${file}; original saved as ${backup}.`
);

console.log(
  `Updated ${seen.size} existing selector groups.`
);
