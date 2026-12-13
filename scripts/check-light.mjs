import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const skipDir = new Set(['node_modules', '.git', 'pagefind', 'worker', 'vendor']);

function lum(hex) {
  const value = hex.replace('#', '');
  const n = Number.parseInt(value.slice(0, 6), 16);
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const r = channel((n >> 16) & 255);
  const g = channel((n >> 8) & 255);
  const b = channel(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

async function files(dir, out = []) {
  let entries = [];
  try {
    entries = await readdir(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (skipDir.has(name)) continue;
    const full = path.join(dir, name);
    const info = await stat(full);
    if (info.isDirectory()) await files(full, out);
    else if (/\.(css|html|js|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

const darkQuery = /prefers-color-scheme\s*:\s*dark/i;
const darkScheme = /color-scheme\s*:\s*dark/i;
const bgProp = /(?:^|[\s;{])(--bg\d?|--bg-elev|--bg-deep|--paper|--surface|--surface-2|background|background-color)\s*:\s*([^;}{]+)/gi;
const hex = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

const hits = [];
for (const file of await files('.')) {
  const text = await readFile(file, 'utf8');
  if (darkQuery.test(text)) hits.push(`${file}: prefers-color-scheme dark`);
  if (darkScheme.test(text)) hits.push(`${file}: color-scheme dark`);
  if (!file.endsWith('.css') && !file.endsWith('.html')) continue;
  for (const match of text.matchAll(bgProp)) {
    const value = match[2];
    for (const color of value.matchAll(hex)) {
      const raw = color[1].length === 3 ? color[1].split('').map((c) => c + c).join('') : color[1];
      if (lum(raw) <= 0.85) hits.push(`${file}: dark surface ${match[1].trim()} #${raw}`);
    }
  }
}

const tokens = await readFile('assets/css/tokens.css', 'utf8');
if (!/color-scheme:\s*light/.test(tokens)) hits.push('assets/css/tokens.css: missing color-scheme light');
for (const paper of ['#FFFDF7', '#FFF8EE', '#F4FBFA', '#FFF6F3']) {
  if (!tokens.includes(paper)) hits.push(`assets/css/tokens.css: missing ${paper}`);
}

if (hits.length) {
  console.error(hits.join('\n'));
  process.exit(1);
}
console.log('light check ok');
