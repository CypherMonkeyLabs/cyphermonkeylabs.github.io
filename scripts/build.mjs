import { execFile } from 'node:child_process';
import { copyFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import esbuild from 'esbuild';
import { renderSite } from './render-site.mjs';

const exec = promisify(execFile);

await esbuild.build({
  entryPoints: {
    shell: 'src/shell.js',
    garden: 'src/garden.js',
    community: 'src/community.js',
    'algo-labs': 'src/algo/index.js',
  },
  bundle: true,
  format: 'esm',
  outdir: 'assets/js',
  minify: true,
  target: 'es2022',
  legalComments: 'none',
});

await copyFile('src/labs.js', 'assets/js/labs.js');
await copyFile('src/boot.js', 'assets/js/boot.js');
await copyFile('src/redirect.js', 'assets/js/redirect.js');
await copyFile('src/repo-stars.js', 'assets/js/repo-stars.js');
await renderSite();

await exec('npx', [
  'pagefind',
  '--site', '.',
  '--output-path', 'pagefind',
  '--glob', '{index.html,labs/**/*.html,ecosystem/**/*.html,open-source/**/*.html,community/**/*.html,about/**/*.html,privacy.html}',
], { cwd: process.cwd() });

console.log('build complete');
