// Shared sunlit rainbow-pastel SVG visualization & math engine for all 99 algorithmic labs.
// Zero external dependencies. Zero dark surfaces.

export const PASTEL = {
  sky: '#B5DEFF',
  skyStrong: '#3B82F6',
  mint: '#B8F0D2',
  mintStrong: '#10B981',
  peach: '#FFD3A8',
  peachStrong: '#F97316',
  blush: '#FFB3C7',
  blushStrong: '#EC4899',
  lilac: '#D9C8FF',
  lilacStrong: '#7C3AED',
  lemon: '#FFF1A6',
  lemonStrong: '#EAB308',
  ink: '#1F2A44',
  inkMuted: '#4A5470',
  paper: '#FFFDF7',
  surface: '#FFFFFF',
  line: '#DCE4F2',
  primary: '#5B4BDB',
  success: '#1E6B4F',
  danger: '#9F1239',
};

export const PALETTE = [
  PASTEL.primary,
  PASTEL.skyStrong,
  PASTEL.mintStrong,
  PASTEL.peachStrong,
  PASTEL.blushStrong,
  PASTEL.lilacStrong,
];

export const SOFT_PALETTE = [
  PASTEL.lilac,
  PASTEL.sky,
  PASTEL.mint,
  PASTEL.peach,
  PASTEL.blush,
  PASTEL.lemon,
];

export function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function clamp(x, min, max) {
  return Math.max(min, Math.min(max, x));
}

export function round(x, d = 2) {
  if (!Number.isFinite(x)) return 0;
  const p = 10 ** d;
  return Math.round(x * p) / p;
}

export function fmt(x, d = 2) {
  if (!Number.isFinite(x)) return '0';
  return round(x, d).toLocaleString('en-US', { maximumFractionDigits: d });
}

export function rng(seed = 42) {
  let s = (Math.floor(Math.abs(seed) * 1000) + 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function normalSample(rand) {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function softmax(xs) {
  const m = Math.max(...xs);
  const ex = xs.map((v) => Math.exp(clamp(v - m, -40, 40)));
  const sum = ex.reduce((a, b) => a + b, 0) || 1;
  return ex.map((v) => v / sum);
}

export function erlangC(a, c) {
  if (c <= a) return 1;
  let sum = 0;
  let term = 1;
  for (let k = 0; k < c; k++) {
    if (k > 0) term *= a / k;
    sum += term;
  }
  const cTerm = (term * (a / c)) * (c / (c - a));
  return cTerm / (sum + cTerm);
}

export function erfApprox(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

export function normCdf(z) {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

export function hashStr(str) {
  let h = 2166136261 >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function icon3d(kind = 'prism', accent = 'sky', uid = 'i0') {
  const colorMap = {
    sky: [PASTEL.sky, PASTEL.skyStrong, PASTEL.lilac],
    mint: [PASTEL.mint, PASTEL.mintStrong, PASTEL.sky],
    peach: [PASTEL.peach, PASTEL.peachStrong, PASTEL.lemon],
    blush: [PASTEL.blush, PASTEL.blushStrong, PASTEL.peach],
    lilac: [PASTEL.lilac, PASTEL.lilacStrong, PASTEL.blush],
    lemon: [PASTEL.lemon, PASTEL.lemonStrong, PASTEL.mint],
  };
  const [c1, c2, c3] = colorMap[accent] || colorMap.sky;
  const id = `g3d-${uid.replace(/[^a-z0-9]/gi, '')}`;
  const shapes = {
    wave: `<path d="M16 36 C22 18, 28 50, 34 26 C38 14, 44 46, 48 30" fill="none" stroke="${PASTEL.surface}" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="36" r="3.5" fill="${PASTEL.lemon}"/><circle cx="48" cy="30" r="3.5" fill="${PASTEL.mint}"/>`,
    cube: `<polygon points="32,14 48,23 48,41 32,50 16,41 16,23" fill="url(#${id}-b)" stroke="${PASTEL.surface}" stroke-width="2"/><polygon points="32,14 48,23 32,32 16,23" fill="${PASTEL.surface}" fill-opacity="0.72"/><polygon points="32,32 48,23 48,41 32,50" fill="${c2}" fill-opacity="0.32"/><line x1="32" y1="32" x2="32" y2="50" stroke="${PASTEL.surface}" stroke-width="2"/>`,
    nodes: `<line x1="20" y1="22" x2="44" y2="20" stroke="${PASTEL.surface}" stroke-width="2.5"/><line x1="20" y1="22" x2="32" y2="44" stroke="${PASTEL.surface}" stroke-width="2.5"/><line x1="44" y1="20" x2="32" y2="44" stroke="${PASTEL.surface}" stroke-width="2.5"/><circle cx="20" cy="22" r="6" fill="${PASTEL.surface}"/><circle cx="44" cy="20" r="6" fill="${PASTEL.lemon}"/><circle cx="32" cy="44" r="7" fill="${PASTEL.mint}"/>`,
    orbit: `<ellipse cx="32" cy="32" rx="20" ry="9" transform="rotate(-24 32 32)" fill="none" stroke="${PASTEL.surface}" stroke-width="2.8"/><ellipse cx="32" cy="32" rx="20" ry="9" transform="rotate(34 32 32)" fill="none" stroke="${PASTEL.lemon}" stroke-width="2.2"/><circle cx="32" cy="32" r="8" fill="${PASTEL.surface}"/><circle cx="49" cy="24" r="3.5" fill="${PASTEL.blush}"/>`,
    shield: `<path d="M32 14 L48 20 V33 C48 43 40 49 32 52 C24 49 16 43 16 33 V20 Z" fill="${PASTEL.surface}" fill-opacity="0.88" stroke="${c2}" stroke-width="2"/><path d="M25 32 L30 37 L40 26" fill="none" stroke="${c2}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    bolt: `<polygon points="35,13 19,35 31,35 28,51 45,29 33,29" fill="${PASTEL.surface}" stroke="${c2}" stroke-width="1.8" stroke-linejoin="round"/>`,
    quantum: `<circle cx="32" cy="32" r="16" fill="none" stroke="${PASTEL.surface}" stroke-width="2.6"/><ellipse cx="32" cy="32" rx="16" ry="6" fill="none" stroke="${PASTEL.surface}" stroke-width="2" stroke-dasharray="3 2"/><line x1="32" y1="16" x2="43" y2="23" stroke="${PASTEL.lemon}" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="23" r="4" fill="${PASTEL.lemon}"/><circle cx="32" cy="32" r="3" fill="${PASTEL.surface}"/>`,
    layers: `<polygon points="32,14 50,23 32,31 14,23" fill="${PASTEL.surface}" fill-opacity="0.9"/><polygon points="14,31 32,39 50,31 50,35 32,43 14,35" fill="${PASTEL.lemon}" fill-opacity="0.9"/><polygon points="14,39 32,47 50,39 50,43 32,51 14,43" fill="${PASTEL.mint}" fill-opacity="0.9"/>`,
    chip: `<rect x="20" y="20" width="24" height="24" rx="5" fill="${PASTEL.surface}" stroke="${c2}" stroke-width="2"/><rect x="26" y="26" width="12" height="12" rx="2.5" fill="url(#${id}-b)"/><path d="M26 15v5M32 15v5M38 15v5M26 44v5M32 44v5M38 44v5M15 26h5M15 32h5M15 38h5M44 26h5M44 32h5M44 38h5" stroke="${PASTEL.surface}" stroke-width="2.5" stroke-linecap="round"/>`,
    prism: `<polygon points="32,12 52,46 12,46" fill="${PASTEL.surface}" fill-opacity="0.88" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/><line x1="12" y1="33" x2="25" y2="30" stroke="${PASTEL.lemon}" stroke-width="2.5"/><line x1="40" y1="27" x2="54" y2="23" stroke="${PASTEL.blushStrong}" stroke-width="2.2"/><line x1="43" y1="31" x2="55" y2="32" stroke="${PASTEL.mintStrong}" stroke-width="2.2"/><line x1="46" y1="36" x2="55" y2="41" stroke="${PASTEL.skyStrong}" stroke-width="2.2"/>`,
  };
  return `<svg class="algo-icon-3d" viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
      <linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect x="6" y="10" width="52" height="48" rx="16" fill="${c2}" fill-opacity="0.18"/>
    <rect x="4" y="4" width="56" height="54" rx="17" fill="url(#${id}-a)" stroke="${PASTEL.surface}" stroke-width="2.5"/>
    <path d="M12 14 Q32 4 52 14" fill="none" stroke="${PASTEL.surface}" stroke-opacity="0.65" stroke-width="3" stroke-linecap="round"/>
    ${shapes[kind] || shapes.prism}
  </svg>`;
}

// --- SVG Visualization Builders ---

function svgWrap(w, h, label, inner) {
  return `<svg class="algo-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="${PASTEL.paper}" stroke="${PASTEL.line}" stroke-width="1.5"/>
    ${inner}
  </svg>`;
}

export function lineChart({ title = 'Trend', xLabel = '', yLabel = '', xLabels = [], series = [], threshold = null, w = 640, h = 260 }) {
  const padL = 56, padR = 22, padT = 34, padB = 42;
  const cw = w - padL - padR, ch = h - padT - padB;
  const allVals = series.flatMap((s) => s.values.filter(Number.isFinite));
  if (threshold && Number.isFinite(threshold.value)) allVals.push(threshold.value);
  let yMin = Math.min(...allVals, 0);
  let yMax = Math.max(...allVals, 1);
  if (yMax - yMin < 1e-6) yMax = yMin + 1;
  const span = yMax - yMin;
  yMax += span * 0.08;
  const yTo = (v) => padT + ch - ((v - yMin) / (yMax - yMin)) * ch;
  const maxN = Math.max(2, ...series.map((s) => s.values.length));
  const xTo = (i) => padL + (i / (maxN - 1)) * cw;

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const val = yMin + ((yMax - yMin) * i) / 4;
    const yy = yTo(val);
    grid += `<line x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}" stroke="${PASTEL.line}" stroke-dasharray="3 4"/>`;
    grid += `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${PASTEL.inkMuted}">${fmt(val, val >= 10 ? 1 : 2)}</text>`;
  }
  const tickStep = Math.max(1, Math.floor((xLabels.length || maxN) / 6));
  for (let i = 0; i < (xLabels.length || maxN); i += tickStep) {
    const xx = xTo(i);
    const lbl = xLabels[i] ?? i;
    grid += `<text x="${xx}" y="${h - 18}" text-anchor="middle" font-size="11" fill="${PASTEL.inkMuted}">${esc(lbl)}</text>`;
  }

  let paths = '';
  series.forEach((s, si) => {
    const color = s.color || PALETTE[si % PALETTE.length];
    const pts = s.values.map((v, i) => [xTo(i), yTo(v)]);
    const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${round(x, 1)},${round(y, 1)}`).join(' ');
    if (si === 0) {
      const area = `${d} L${round(pts[pts.length - 1][0], 1)},${padT + ch} L${round(pts[0][0], 1)},${padT + ch} Z`;
      paths += `<path d="${area}" fill="${color}" fill-opacity="0.14"/>`;
    }
    paths += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (pts.length <= 24) {
      pts.forEach(([x, y], i) => {
        paths += `<circle cx="${round(x, 1)}" cy="${round(y, 1)}" r="3.2" fill="${PASTEL.surface}" stroke="${color}" stroke-width="2"><title>${esc(s.name)} ${esc(xLabels[i] ?? i)}: ${fmt(s.values[i])}</title></circle>`;
      });
    }
  });

  let thresh = '';
  if (threshold && Number.isFinite(threshold.value)) {
    const ty = yTo(threshold.value);
    thresh = `<line x1="${padL}" y1="${ty}" x2="${w - padR}" y2="${ty}" stroke="${PASTEL.danger}" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="${w - padR - 4}" y="${Math.max(padT + 12, ty - 5)}" text-anchor="end" font-size="11" font-weight="700" fill="${PASTEL.danger}">${esc(threshold.label || 'Target')}</text>`;
  }

  let legend = '';
  let lx = padL;
  series.forEach((s, si) => {
    const color = s.color || PALETTE[si % PALETTE.length];
    legend += `<rect x="${lx}" y="11" width="12" height="5" rx="2.5" fill="${color}"/>
      <text x="${lx + 16}" y="17" font-size="11" font-weight="600" fill="${PASTEL.ink}">${esc(s.name)}</text>`;
    lx += Math.min(180, s.name.length * 7 + 34);
  });

  const axesLabels = `${xLabel ? `<text x="${padL + cw / 2}" y="${h - 4}" text-anchor="middle" font-size="11" fill="${PASTEL.inkMuted}">${esc(xLabel)}</text>` : ''}
    ${yLabel ? `<text x="14" y="${padT + ch / 2}" text-anchor="middle" font-size="11" fill="${PASTEL.inkMuted}" transform="rotate(-90 14 ${padT + ch / 2})">${esc(yLabel)}</text>` : ''}`;

  return svgWrap(w, h, title, grid + paths + thresh + legend + axesLabels);
}

export function barChart({ title = 'Distribution', items = [], unit = '', threshold = null, w = 640, h = 250 }) {
  const padL = 52, padR = 20, padT = 28, padB = 50;
  const cw = w - padL - padR, ch = h - padT - padB;
  const maxVal = Math.max(...items.map((d) => Math.abs(d.value)), threshold?.value || 0, 1) * 1.12;
  const n = Math.max(1, items.length);
  const gap = Math.min(16, cw / (n * 5));
  const bw = Math.max(8, (cw - gap * (n - 1)) / n);
  const yTo = (v) => padT + ch - (Math.max(0, v) / maxVal) * ch;

  let out = '';
  for (let i = 0; i <= 4; i++) {
    const val = (maxVal * i) / 4;
    const yy = yTo(val);
    out += `<line x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}" stroke="${PASTEL.line}" stroke-dasharray="3 4"/>`;
    out += `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${PASTEL.inkMuted}">${fmt(val, val >= 10 ? 0 : 2)}</text>`;
  }
  items.forEach((d, i) => {
    const x = padL + i * (bw + gap);
    const y = yTo(d.value);
    const bh = Math.max(2, padT + ch - y);
    const color = d.color || PALETTE[i % PALETTE.length];
    out += `<rect x="${round(x, 1)}" y="${round(y, 1)}" width="${round(bw, 1)}" height="${round(bh, 1)}" rx="6" fill="${color}" fill-opacity="0.82"><title>${esc(d.label)}: ${fmt(d.value)}${esc(unit)}</title></rect>`;
    out += `<text x="${round(x + bw / 2, 1)}" y="${round(Math.max(16, y - 5), 1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${PASTEL.ink}">${fmt(d.value, d.value >= 100 ? 0 : d.value >= 10 ? 1 : 2)}</text>`;
    const lbl = d.label.length > 12 ? d.label.slice(0, 11) + '…' : d.label;
    out += `<text x="${round(x + bw / 2, 1)}" y="${h - 24}" text-anchor="middle" font-size="10.5" fill="${PASTEL.inkMuted}">${esc(lbl)}</text>`;
  });
  if (threshold && Number.isFinite(threshold.value)) {
    const ty = yTo(threshold.value);
    out += `<line x1="${padL}" y1="${ty}" x2="${w - padR}" y2="${ty}" stroke="${PASTEL.danger}" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="${w - padR - 4}" y="${Math.max(16, ty - 5)}" text-anchor="end" font-size="11" font-weight="700" fill="${PASTEL.danger}">${esc(threshold.label)}</text>`;
  }
  out += `<text x="${padL}" y="17" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  return svgWrap(w, h, title, out);
}

export function heatmap({ title = 'Matrix', rowLabels = [], colLabels = [], matrix = [], accent = PASTEL.primary, w = 640, h = 270 }) {
  const padL = 88, padT = 42, padR = 20, padB = 20;
  const rows = matrix.length || 1;
  const cols = matrix[0]?.length || 1;
  const cw = (w - padL - padR) / cols;
  const ch = (h - padT - padB) / rows;
  const flat = matrix.flat().filter(Number.isFinite);
  const maxV = Math.max(...flat, 0.01);
  const minV = Math.min(...flat, 0);
  const span = Math.max(1e-6, maxV - minV);

  let out = `<text x="16" y="21" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  colLabels.forEach((lbl, j) => {
    out += `<text x="${round(padL + (j + 0.5) * cw, 1)}" y="${padT - 8}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${PASTEL.inkMuted}">${esc(String(lbl).slice(0, 9))}</text>`;
  });
  matrix.forEach((row, i) => {
    out += `<text x="${padL - 8}" y="${round(padT + (i + 0.5) * ch + 4, 1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="${PASTEL.inkMuted}">${esc(String(rowLabels[i] ?? '').slice(0, 12))}</text>`;
    row.forEach((v, j) => {
      const norm = clamp((v - minV) / span, 0, 1);
      const fillOp = round(0.12 + norm * 0.72, 2);
      const x = padL + j * cw + 2, y = padT + i * ch + 2;
      out += `<rect x="${round(x, 1)}" y="${round(y, 1)}" width="${round(cw - 4, 1)}" height="${round(ch - 4, 1)}" rx="6" fill="${accent}" fill-opacity="${fillOp}" stroke="${PASTEL.surface}" stroke-width="1.2"><title>${esc(rowLabels[i])} × ${esc(colLabels[j])}: ${fmt(v, 3)}</title></rect>`;
      out += `<text x="${round(x + (cw - 4) / 2, 1)}" y="${round(y + (ch - 4) / 2 + 4, 1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${PASTEL.ink}">${fmt(v, v < 10 ? 2 : 0)}</text>`;
    });
  });
  return svgWrap(w, h, title, out);
}

export function seqDiagram({ title = 'Sequence', actors = [], steps = [], w = 640, h = 270 }) {
  const padX = 58;
  const n = Math.max(2, actors.length);
  const gap = (w - padX * 2) / (n - 1);
  const ax = (i) => padX + i * gap;
  const topY = 58, botY = h - 24;
  const stepH = (botY - topY - 12) / Math.max(1, steps.length);

  let out = `<defs><marker id="seqArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="${PASTEL.primary}"/></marker></defs>`;
  out += `<text x="16" y="20" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  actors.forEach((a, i) => {
    const x = ax(i);
    const fill = SOFT_PALETTE[i % SOFT_PALETTE.length];
    out += `<rect x="${round(x - 50, 1)}" y="30" width="100" height="26" rx="8" fill="${fill}" stroke="${PASTEL.surface}" stroke-width="1.5"/>`;
    out += `<text x="${round(x, 1)}" y="47" text-anchor="middle" font-size="10.5" font-weight="700" fill="${PASTEL.ink}">${esc(String(a).slice(0, 14))}</text>`;
    out += `<line x1="${round(x, 1)}" y1="56" x2="${round(x, 1)}" y2="${botY}" stroke="${PASTEL.line}" stroke-width="1.8" stroke-dasharray="4 4"/>`;
  });
  steps.forEach((st, idx) => {
    const y = topY + 14 + idx * stepH;
    const x1 = ax(st.from);
    const x2 = ax(st.to);
    const color = st.color || PALETTE[idx % PALETTE.length];
    if (st.from === st.to) {
      out += `<path d="M${x1},${y - 4} h22 v10 h-22" fill="none" stroke="${color}" stroke-width="2" marker-end="url(#seqArrow)"/>`;
      out += `<text x="${x1 + 26}" y="${y + 4}" font-size="10.5" font-weight="600" fill="${PASTEL.ink}">${esc(st.label)}</text>`;
    } else {
      const mid = (x1 + x2) / 2;
      out += `<line x1="${round(x1, 1)}" y1="${round(y, 1)}" x2="${round(x2, 1)}" y2="${round(y, 1)}" stroke="${color}" stroke-width="2.2" marker-end="url(#seqArrow)"/>`;
      out += `<rect x="${round(mid - Math.min(92, st.label.length * 3.4 + 8), 1)}" y="${round(y - 14, 1)}" width="${round(Math.min(184, st.label.length * 6.8 + 16), 1)}" height="14" rx="4" fill="${PASTEL.paper}"/>`;
      out += `<text x="${round(mid, 1)}" y="${round(y - 3, 1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${PASTEL.ink}">${esc(st.label)}</text>`;
    }
  });
  return svgWrap(w, h, title, out);
}

export function flowGraph({ title = 'Architecture flow', nodes = [], edges = null, w = 680, h = 132 }) {
  const n = Math.max(1, nodes.length);
  const padX = 20;
  const gap = n > 1 ? Math.min(28, (w - padX * 2) / (n * 4)) : 0;
  const bw = (w - padX * 2 - gap * (n - 1)) / n;
  const by = 40, bh = 68;
  let out = `<defs><marker id="flArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${PASTEL.primary}"/></marker></defs>`;
  out += `<text x="16" y="23" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  nodes.forEach((node, i) => {
    const x = padX + i * (bw + gap);
    const fill = SOFT_PALETTE[i % SOFT_PALETTE.length];
    const stroke = PALETTE[i % PALETTE.length];
    const titleStr = typeof node === 'string' ? node : node.label;
    const subStr = typeof node === 'string' ? `Stage ${i + 1}` : (node.sub || `Stage ${i + 1}`);
    out += `<rect x="${round(x, 1)}" y="${by}" width="${round(bw, 1)}" height="${bh}" rx="12" fill="${fill}" fill-opacity="0.72" stroke="${stroke}" stroke-width="1.8"/>`;
    out += `<text x="${round(x + bw / 2, 1)}" y="${by + 28}" text-anchor="middle" font-size="11.2" font-weight="700" fill="${PASTEL.ink}">${esc(titleStr.slice(0, 18))}</text>`;
    out += `<text x="${round(x + bw / 2, 1)}" y="${by + 48}" text-anchor="middle" font-size="9.5" fill="${PASTEL.inkMuted}">${esc(subStr.slice(0, 22))}</text>`;
    if (i < n - 1 && !edges) {
      out += `<line x1="${round(x + bw + 2, 1)}" y1="${by + bh / 2}" x2="${round(x + bw + gap - 2, 1)}" y2="${by + bh / 2}" stroke="${PASTEL.primary}" stroke-width="2" marker-end="url(#flArr)"/>`;
    }
  });
  return svgWrap(w, h, title, out);
}

export function stateDiagram({ title = 'State Machine', states = [], activeIndex = 0, w = 640, h = 230 }) {
  const n = Math.max(1, states.length);
  const padX = 48;
  const stepX = n > 1 ? (w - padX * 2) / (n - 1) : 0;
  const cy = h / 2 + 6;
  const r = Math.min(34, Math.max(22, 190 / n));
  let out = `<defs><marker id="stArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${PASTEL.primary}"/></marker></defs>`;
  out += `<text x="16" y="21" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  states.forEach((st, i) => {
    const cx = n > 1 ? padX + i * stepX : w / 2;
    const isActive = i === activeIndex;
    const fill = isActive ? PASTEL.mint : SOFT_PALETTE[i % SOFT_PALETTE.length];
    const stroke = isActive ? PASTEL.success : PALETTE[i % PALETTE.length];
    if (i < n - 1) {
      const nx = padX + (i + 1) * stepX;
      out += `<line x1="${round(cx + r + 2, 1)}" y1="${cy}" x2="${round(nx - r - 2, 1)}" y2="${cy}" stroke="${PASTEL.primary}" stroke-width="2" marker-end="url(#stArr)"/>`;
    }
    if (st.edge) {
      out += `<text x="${round(cx + stepX / 2, 1)}" y="${cy - 10}" text-anchor="middle" font-size="9.5" fill="${PASTEL.inkMuted}">${esc(st.edge)}</text>`;
    }
    out += `<circle cx="${round(cx, 1)}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? 3.5 : 2}"/>`;
    out += `<text x="${round(cx, 1)}" y="${cy + 4}" text-anchor="middle" font-size="10.2" font-weight="700" fill="${PASTEL.ink}">${esc(st.name.slice(0, 10))}</text>`;
    if (st.sub) {
      out += `<text x="${round(cx, 1)}" y="${cy + r + 18}" text-anchor="middle" font-size="9.5" fill="${PASTEL.inkMuted}">${esc(st.sub.slice(0, 14))}</text>`;
    }
  });
  return svgWrap(w, h, title, out);
}

export function scatterPlot({ title = 'Scatter', xLabel = 'X', yLabel = 'Y', points = [], curves = [], logX = false, logY = false, w = 640, h = 260 }) {
  const padL = 56, padR = 24, padT = 32, padB = 42;
  const cw = w - padL - padR, ch = h - padT - padB;
  const allPts = [...points, ...curves.flatMap((c) => c.points)];
  const xf = (x) => (logX ? Math.log10(Math.max(1e-4, x)) : x);
  const yf = (y) => (logY ? Math.log10(Math.max(1e-4, y)) : y);
  const xs = allPts.map((p) => xf(p.x));
  const ys = allPts.map((p) => yf(p.y));
  let xMin = Math.min(...xs, 0), xMax = Math.max(...xs, 1);
  let yMin = Math.min(...ys, 0), yMax = Math.max(...ys, 1);
  if (xMax - xMin < 1e-6) xMax = xMin + 1;
  if (yMax - yMin < 1e-6) yMax = yMin + 1;
  const xTo = (x) => padL + ((xf(x) - xMin) / (xMax - xMin)) * cw;
  const yTo = (y) => padT + ch - ((yf(y) - yMin) / (yMax - yMin)) * ch;

  let out = `<text x="16" y="20" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  for (let i = 0; i <= 4; i++) {
    const yy = padT + (ch * i) / 4;
    const rawY = yMax - ((yMax - yMin) * i) / 4;
    const labelY = logY ? Math.pow(10, rawY) : rawY;
    out += `<line x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}" stroke="${PASTEL.line}" stroke-dasharray="3 4"/>`;
    out += `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="${PASTEL.inkMuted}">${fmt(labelY, labelY >= 100 ? 0 : 1)}</text>`;
  }
  for (let i = 0; i <= 4; i++) {
    const xx = padL + (cw * i) / 4;
    const rawX = xMin + ((xMax - xMin) * i) / 4;
    const labelX = logX ? Math.pow(10, rawX) : rawX;
    out += `<text x="${xx}" y="${h - 18}" text-anchor="middle" font-size="10.5" fill="${PASTEL.inkMuted}">${fmt(labelX, labelX >= 100 ? 0 : 1)}</text>`;
  }
  curves.forEach((c, ci) => {
    const d = c.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${round(xTo(p.x), 1)},${round(yTo(p.y), 1)}`).join(' ');
    out += `<path d="${d}" fill="none" stroke="${c.color || PALETTE[ci % PALETTE.length]}" stroke-width="2.6"/>`;
  });
  points.forEach((p, i) => {
    const cx = xTo(p.x), cy = yTo(p.y);
    const col = p.color || PALETTE[i % PALETTE.length];
    out += `<circle cx="${round(cx, 1)}" cy="${round(cy, 1)}" r="${p.r || 6.5}" fill="${col}" fill-opacity="0.88" stroke="${PASTEL.surface}" stroke-width="2"><title>${esc(p.label)}: (${fmt(p.x)}, ${fmt(p.y)})</title></circle>`;
    if (p.label) {
      out += `<text x="${round(cx + 9, 1)}" y="${round(cy + 4, 1)}" font-size="10.2" font-weight="700" fill="${PASTEL.ink}">${esc(p.label)}</text>`;
    }
  });
  out += `<text x="${padL + cw / 2}" y="${h - 3}" text-anchor="middle" font-size="11" fill="${PASTEL.inkMuted}">${esc(xLabel)}</text>`;
  out += `<text x="14" y="${padT + ch / 2}" text-anchor="middle" font-size="11" fill="${PASTEL.inkMuted}" transform="rotate(-90 14 ${padT + ch / 2})">${esc(yLabel)}</text>`;
  return svgWrap(w, h, title, out);
}

export function timelineGantt({ title = 'Timeline', lanes = [], total = 100, unit = 'ms', w = 640, h = 230 }) {
  const padL = 128, padR = 24, padT = 36, padB = 30;
  const cw = w - padL - padR;
  const lh = Math.max(22, (h - padT - padB) / Math.max(1, lanes.length));
  const maxT = Math.max(total, ...lanes.map((l) => l.start + l.len), 1);
  const xTo = (v) => padL + (v / maxT) * cw;

  let out = `<text x="16" y="21" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  for (let i = 0; i <= 4; i++) {
    const val = (maxT * i) / 4;
    const xx = xTo(val);
    out += `<line x1="${xx}" y1="${padT}" x2="${xx}" y2="${h - padB}" stroke="${PASTEL.line}" stroke-dasharray="3 4"/>`;
    out += `<text x="${xx}" y="${h - 10}" text-anchor="middle" font-size="10.5" fill="${PASTEL.inkMuted}">${fmt(val, 0)}${esc(unit)}</text>`;
  }
  lanes.forEach((l, i) => {
    const y = padT + i * lh + 4;
    const bh = Math.max(12, lh - 8);
    const x = xTo(l.start);
    const bw = Math.max(6, (l.len / maxT) * cw);
    const col = l.color || PALETTE[i % PALETTE.length];
    out += `<text x="${padL - 8}" y="${round(y + bh / 2 + 4, 1)}" text-anchor="end" font-size="10.5" font-weight="600" fill="${PASTEL.inkMuted}">${esc(l.label.slice(0, 18))}</text>`;
    out += `<rect x="${round(x, 1)}" y="${round(y, 1)}" width="${round(bw, 1)}" height="${round(bh, 1)}" rx="6" fill="${col}" fill-opacity="0.82"><title>${esc(l.label)}: ${fmt(l.start)}–${fmt(l.start + l.len)}${esc(unit)}</title></rect>`;
    out += `<text x="${round(Math.min(w - 28, x + bw + 5), 1)}" y="${round(y + bh / 2 + 4, 1)}" font-size="10" font-weight="700" fill="${PASTEL.ink}">${fmt(l.len, 0)}${esc(unit)}</text>`;
  });
  return svgWrap(w, h, title, out);
}

export function tokenRibbon({ title = 'Token / Block Map', tokens = [], w = 640, h = 150 }) {
  let out = `<text x="16" y="22" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  let x = 18, y = 40;
  const rowH = 30;
  tokens.slice(0, 48).forEach((t, i) => {
    const lbl = typeof t === 'string' ? t : t.text;
    const tw = Math.max(30, Math.min(130, lbl.length * 8 + 16));
    if (x + tw > w - 18) { x = 18; y += rowH + 6; }
    if (y + rowH > h - 8) return;
    const bg = (typeof t === 'object' && t.color) || SOFT_PALETTE[i % SOFT_PALETTE.length];
    const border = (typeof t === 'object' && t.border) || PALETTE[i % PALETTE.length];
    out += `<rect x="${x}" y="${y}" width="${tw}" height="${rowH}" rx="8" fill="${bg}" stroke="${border}" stroke-width="1.3"><title>${esc(lbl)}</title></rect>`;
    out += `<text x="${x + tw / 2}" y="${y + 19}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${PASTEL.ink}">${esc(lbl.slice(0, 14))}</text>`;
    x += tw + 6;
  });
  return svgWrap(w, h, title, out);
}

export function polarOrBloch({ title = 'Bloch / Polar View', theta = 0, phi = 0, vectors = [], w = 640, h = 250 }) {
  const cx = 190, cy = 132, r = 82;
  const vx = cx + r * Math.sin(theta) * Math.cos(phi);
  const vy = cy - r * Math.cos(theta) + r * 0.25 * Math.sin(theta) * Math.sin(phi);
  let out = `<text x="16" y="21" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PASTEL.sky}" fill-opacity="0.22" stroke="${PASTEL.skyStrong}" stroke-width="2"/>`;
  out += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${round(r * 0.28, 1)}" fill="none" stroke="${PASTEL.primary}" stroke-dasharray="4 4" stroke-width="1.5"/>`;
  out += `<line x1="${cx}" y1="${cy - r - 10}" x2="${cx}" y2="${cy + r + 10}" stroke="${PASTEL.inkMuted}" stroke-width="1.2"/>`;
  out += `<text x="${cx}" y="${cy - r - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="${PASTEL.ink}">|0⟩</text>`;
  out += `<text x="${cx}" y="${cy + r + 22}" text-anchor="middle" font-size="11" font-weight="700" fill="${PASTEL.ink}">|1⟩</text>`;
  out += `<line x1="${cx}" y1="${cy}" x2="${round(vx, 1)}" y2="${round(vy, 1)}" stroke="${PASTEL.blushStrong}" stroke-width="3.2" stroke-linecap="round"/>`;
  out += `<circle cx="${round(vx, 1)}" cy="${round(vy, 1)}" r="6" fill="${PASTEL.blushStrong}" stroke="${PASTEL.surface}" stroke-width="2"/>`;
  // Side bars for amplitudes / vectors
  const bx = 340, bwMax = 240;
  vectors.forEach((v, i) => {
    const by = 62 + i * 38;
    const bw = Math.max(2, clamp(v.value, 0, 1) * bwMax);
    out += `<text x="${bx}" y="${by - 6}" font-size="11" font-weight="700" fill="${PASTEL.ink}">${esc(v.label)}: ${fmt(v.value * 100, 1)}%</text>`;
    out += `<rect x="${bx}" y="${by}" width="${bwMax}" height="16" rx="8" fill="${PASTEL.line}"/>`;
    out += `<rect x="${bx}" y="${by}" width="${round(bw, 1)}" height="16" rx="8" fill="${PALETTE[i % PALETTE.length]}"/>`;
  });
  return svgWrap(w, h, title, out);
}

export function treeDiagram({ title = 'Decision Tree', root = null, w = 640, h = 240 }) {
  const levels = [];
  function walk(node, depth = 0, parentPos = null) {
    if (!node) return;
    (levels[depth] ||= []).push({ node, parentPos });
    if (node.children) node.children.forEach((ch) => walk(ch, depth + 1, node));
  }
  walk(root);
  const maxD = Math.max(1, levels.length);
  const posMap = new Map();
  let out = `<text x="16" y="21" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  levels.forEach((row, d) => {
    const y = 52 + (d / Math.max(1, maxD - 1)) * (h - 86);
    row.forEach((entry, i) => {
      const x = 44 + ((i + 0.5) / row.length) * (w - 88);
      posMap.set(entry.node, { x, y });
    });
  });
  levels.forEach((row, d) => {
    row.forEach((entry) => {
      if (entry.parentPos) {
        const p = posMap.get(entry.parentPos);
        const c = posMap.get(entry.node);
        out += `<line x1="${round(p.x, 1)}" y1="${round(p.y + 14, 1)}" x2="${round(c.x, 1)}" y2="${round(c.y - 14, 1)}" stroke="${PASTEL.line}" stroke-width="2"/>`;
      }
    });
  });
  levels.forEach((row, d) => {
    row.forEach((entry) => {
      const { x, y } = posMap.get(entry.node);
      const bw = Math.min(126, Math.max(66, entry.node.label.length * 7 + 16));
      const fill = entry.node.active ? PASTEL.mint : SOFT_PALETTE[d % SOFT_PALETTE.length];
      const stroke = entry.node.active ? PASTEL.success : PALETTE[d % PALETTE.length];
      out += `<rect x="${round(x - bw / 2, 1)}" y="${round(y - 15, 1)}" width="${bw}" height="30" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${entry.node.active ? 2.4 : 1.5}"/>`;
      out += `<text x="${round(x, 1)}" y="${round(y + 4, 1)}" text-anchor="middle" font-size="10.2" font-weight="700" fill="${PASTEL.ink}">${esc(entry.node.label.slice(0, 16))}</text>`;
    });
  });
  return svgWrap(w, h, title, out);
}

export function gaugeMulti({ title = 'Telemetry Rings', gauges = [], w = 640, h = 190 }) {
  const n = Math.max(1, gauges.length);
  const gap = w / n;
  let out = `<text x="16" y="21" font-size="12" font-weight="700" fill="${PASTEL.ink}">${esc(title)}</text>`;
  gauges.forEach((g, i) => {
    const cx = gap * (i + 0.5);
    const cy = 104;
    const r = 44;
    const circ = 2 * Math.PI * r;
    const frac = clamp(g.frac, 0, 1);
    const dash = circ * frac;
    const col = g.color || PALETTE[i % PALETTE.length];
    out += `<circle cx="${round(cx, 1)}" cy="${cy}" r="${r}" fill="none" stroke="${PASTEL.line}" stroke-width="11"/>`;
    out += `<circle cx="${round(cx, 1)}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${round(dash, 1)} ${round(circ, 1)}" transform="rotate(-90 ${round(cx, 1)} ${cy})"/>`;
    out += `<text x="${round(cx, 1)}" y="${cy + 4}" text-anchor="middle" font-size="13" font-weight="800" fill="${PASTEL.ink}">${esc(g.text)}</text>`;
    out += `<text x="${round(cx, 1)}" y="${cy + 68}" text-anchor="middle" font-size="10.8" font-weight="700" fill="${PASTEL.inkMuted}">${esc(g.label)}</text>`;
  });
  return svgWrap(w, h, title, out);
}

export function defineLab(spec) {
  return spec;
}
