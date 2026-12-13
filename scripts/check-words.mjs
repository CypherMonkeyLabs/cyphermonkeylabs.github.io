import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const roots = [
  'index.html',
  'privacy.html',
  '404.html',
  'labs',
  'ecosystem',
  'open-source',
  'community',
  'about',
  'site.json',
  'src',
  'assets/css',
  'assets/js',
  'data/glossary.json',
  'data/repos.json',
  'data/labs.json',
];
const banned = /\b(LLC|consulting|hire|pricing|paid|clients|services|quote|rates)\b/i;

async function files(entry, out = []) {
  const info = await stat(entry);
  if (info.isDirectory()) {
    for (const name of await readdir(entry)) await files(path.join(entry, name), out);
    return out;
  }
  if (/\.(html|js|css|json|mjs)$/.test(entry)) out.push(entry);
  return out;
}

const hits = [];
for (const root of roots) {
  for (const file of await files(root)) {
    let text = await readFile(file, 'utf8');
    text = text.replace(/Amazon Web Services/gi, 'AmazonWebVendor');
    text = text.replaceAll('Always free. No fees, no services, no sales.', 'ALWAYS_FREE_LINE');
    if (banned.test(text)) hits.push(file);
  }
}
if (hits.length) {
  console.error(`commercial wording in:\n${hits.join('\n')}`);
  process.exit(1);
}
console.log('wording check ok');
