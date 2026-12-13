'use strict';

// MTT V2 — Android Web Asset Synchronization
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const target = path.join(root, 'www');
const assets = ['index.html', 'css', 'js', 'images'];

for (const asset of assets) {
  if (!fs.existsSync(path.join(root, asset))) {
    throw new Error(`Missing source asset: ${asset}`);
  }
}

fs.mkdirSync(target, { recursive: true });

for (const asset of assets) {
  const source = path.join(root, asset);
  const destination = path.join(target, asset);

  fs.rmSync(destination, { recursive: true, force: true });
  fs.cpSync(source, destination, { recursive: true });

  console.log(`Copied: ${asset}`);
}

console.log('MTT V2 web assets synchronized successfully.');