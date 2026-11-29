import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';

const OUT_DIR = './build/web';

// Copy game files
const INCLUDE = [
  'assets',
  'engine/core',
  'engine/LICENSE',
  'js',
  'style',
  'favicon.ico',
  'manifest.json',
  'service-worker.js',
];

// Clean output directory
rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

for (const entry of INCLUDE) {
  cpSync(entry, join(OUT_DIR, entry), { recursive: true });
}

// Copy index.html with debug script removed
const HTML = readFileSync('index.html', 'utf-8');

const CLEANED_HTML = HTML
  .replace(/\s*<!-- Debug Library\..*?-->\s*\n/s, '\n')
  .replace(/\s*<script src="\.\/engine\/debug\/debug\.js"><\/script>\s*\n/, '\n');

writeFileSync(join(OUT_DIR, 'index.html'), CLEANED_HTML);

console.log(`Web build output: ${OUT_DIR}`);
