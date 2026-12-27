import { TRACK_01_CCAAS } from './t01-ccaas.js';
import { TRACK_02_FDE } from './t02-fde.js';
import { TRACK_03_ANTHROPIC } from './t03-anthropic.js';
import { TRACK_04_OPENAI } from './t04-openai.js';
import { TRACK_05_XAI } from './t05-xai.js';
import { TRACK_06_HF } from './t06-hf.js';
import { TRACK_07_NVIDIA } from './t07-nvidia.js';
import { TRACK_08_IBM } from './t08-ibm.js';
import { TRACK_09_AWS } from './t09-aws.js';
import { TRACK_10_AZURE } from './t10-azure.js';

export const ALL_ALGO_LABS = [
  ...TRACK_01_CCAAS,
  ...TRACK_02_FDE,
  ...TRACK_03_ANTHROPIC,
  ...TRACK_04_OPENAI,
  ...TRACK_05_XAI,
  ...TRACK_06_HF,
  ...TRACK_07_NVIDIA,
  ...TRACK_08_IBM,
  ...TRACK_09_AWS,
  ...TRACK_10_AZURE,
];

export const ALGO_MAP = new Map(ALL_ALGO_LABS.map((lab) => [lab.labId, lab]));

export function getAlgoLab(labId) {
  return ALGO_MAP.get(labId) || null;
}
