import { readFile } from 'node:fs/promises';
import { ALL_ALGO_LABS } from '../src/algo/registry.js';

const catalog = JSON.parse(await readFile('data/catalog-99.json', 'utf8'));
const catIds = new Set(catalog.labs.map((l) => l.id));
const algoIds = new Set();
const algoTitles = new Set();
const formulas = new Set();
const flows = new Set();
const svgs = new Set();
const metricSigs = new Set();
const errors = [];

const banned = /\b(LLC|consulting|hire|pricing|paid|clients|services|quote|rates)\b/i;

if (ALL_ALGO_LABS.length !== 99) errors.push(`Expected 99 labs, got ${ALL_ALGO_LABS.length}`);

let dynamicCount = 0;
let runs = 0;

for (const lab of ALL_ALGO_LABS) {
  if (!catIds.has(lab.labId)) errors.push(`Unknown labId: ${lab.labId}`);
  if (algoIds.has(lab.algoId)) errors.push(`Duplicate algoId: ${lab.algoId}`);
  algoIds.add(lab.algoId);

  if (algoTitles.has(lab.algoTitle)) errors.push(`Duplicate algoTitle: ${lab.algoTitle}`);
  algoTitles.add(lab.algoTitle);

  if (formulas.has(lab.formula)) errors.push(`Duplicate formula: ${lab.formula}`);
  formulas.add(lab.formula);

  const flowKey = JSON.stringify(lab.flow);
  if (flows.has(flowKey)) errors.push(`Duplicate flow on ${lab.labId}: ${flowKey}`);
  flows.add(flowKey);

  // Check banned words in metadata
  const textBlob = JSON.stringify({
    t: lab.algoTitle, s: lab.plainSummary, f: lab.formula,
    fl: lab.flow, m: lab.methods, ti: lab.tips,
    p: lab.params.map((x) => x.label),
  });
  if (banned.test(textBlob)) {
    const match = textBlob.match(banned);
    errors.push(`Banned word '${match?.[0]}' in ${lab.labId}`);
  }

  // Run default + all presets
  const baseState = {};
  for (const p of lab.params) baseState[p.key] = p.value;
  const outDefault = lab.run(baseState);
  runs++;

  if (!outDefault?.svg?.includes('<svg')) errors.push(`Invalid SVG in ${lab.labId}`);
  if (svgs.has(outDefault.svg)) errors.push(`Duplicate default SVG output on ${lab.labId}`);
  svgs.add(outDefault.svg);

  const mSig = outDefault.metrics.map((m) => m.label + ':' + m.value).join('|');
  if (metricSigs.has(mSig)) errors.push(`Duplicate metric signature on ${lab.labId}`);
  metricSigs.add(mSig);

  const checkOutput = (out, tag) => {
    const full = out.svg + JSON.stringify(out.metrics) + JSON.stringify(out.trace);
    if (/\bNaN\b|Infinity|undefined/.test(full)) {
      errors.push(`Bad numeric/undefined output in ${lab.labId} [${tag}]`);
    }
    if (/#(?:000|111|222|0f172a|111827)\b/i.test(out.svg)) {
      errors.push(`Dark color detected in SVG for ${lab.labId} [${tag}]`);
    }
  };
  checkOutput(outDefault, 'default');

  const presetOuts = [];
  for (const [pk, pr] of Object.entries(lab.presets || {})) {
    const st = { ...baseState, ...pr.values };
    const out = lab.run(st);
    runs++;
    checkOutput(out, pk);
    presetOuts.push(out.svg + JSON.stringify(out.metrics));
  }
  if (new Set(presetOuts).size >= 2) dynamicCount++;
  else errors.push(`Presets did not mutate output on ${lab.labId}`);
}

for (const id of catIds) {
  if (!ALL_ALGO_LABS.some((l) => l.labId === id)) errors.push(`Missing catalog labId: ${id}`);
}

console.log(`Audit Summary:
  Total Labs: ${ALL_ALGO_LABS.length}/99
  Unique algoId: ${algoIds.size}/99
  Unique algoTitle: ${algoTitles.size}/99
  Unique formula: ${formulas.size}/99
  Unique flow diagrams: ${flows.size}/99
  Unique SVG renders: ${svgs.size}/99
  Unique metric signatures: ${metricSigs.size}/99
  Dynamic preset mutation: ${dynamicCount}/99
  Total simulation runs: ${runs}
  Errors: ${errors.length}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
