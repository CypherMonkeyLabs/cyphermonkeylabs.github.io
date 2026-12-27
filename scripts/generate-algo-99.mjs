import { readFile, writeFile } from 'node:fs/promises';
import { ALL_ALGO_LABS } from '../src/algo/registry.js';

const catalog = JSON.parse(await readFile('data/catalog-99.json', 'utf8'));
const byId = new Map(ALL_ALGO_LABS.map((l) => [l.labId, l]));

const items = catalog.labs.map((lab) => {
  const algo = byId.get(lab.id);
  if (!algo) throw new Error(`Missing algo definition for lab ${lab.number} (${lab.id})`);
  return {
    number: lab.number,
    seq: lab.seq,
    labId: lab.id,
    trackId: lab.trackId,
    title: lab.title,
    algoId: algo.algoId,
    algoTitle: algo.algoTitle,
    icon: algo.icon,
    accent: algo.accent,
    vizType: algo.vizType,
    complexity: algo.complexity,
    formula: algo.formula,
    plainSummary: algo.plainSummary,
    flow: algo.flow,
    methods: algo.methods,
    tips: algo.tips,
    paramKeys: algo.params.map((p) => p.key),
    presetKeys: Object.keys(algo.presets || {}),
  };
});

await writeFile('data/algo-99.json', JSON.stringify({
  schemaVersion: 1,
  generatedOn: '2026-12-26',
  totalLabs: items.length,
  labs: items,
}, null, 2) + '\n');

console.log(`Generated data/algo-99.json with ${items.length} unique algorithmic labs`);
