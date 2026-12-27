// Bundled CypherMonkey Labs 99-Algorithmic-Lab Engine (generated from src/algo/*).
// Zero external dependencies. Loaded strictly on /labs/<slug>/ detail pages.

/* === core.js === */
// Shared sunlit rainbow-pastel SVG visualization & math engine for all 99 algorithmic labs.
// Zero external dependencies. Zero dark surfaces.

const PASTEL = {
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

const PALETTE = [
  PASTEL.primary,
  PASTEL.skyStrong,
  PASTEL.mintStrong,
  PASTEL.peachStrong,
  PASTEL.blushStrong,
  PASTEL.lilacStrong,
];

const SOFT_PALETTE = [
  PASTEL.lilac,
  PASTEL.sky,
  PASTEL.mint,
  PASTEL.peach,
  PASTEL.blush,
  PASTEL.lemon,
];

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(x, min, max) {
  return Math.max(min, Math.min(max, x));
}

function round(x, d = 2) {
  if (!Number.isFinite(x)) return 0;
  const p = 10 ** d;
  return Math.round(x * p) / p;
}

function fmt(x, d = 2) {
  if (!Number.isFinite(x)) return '0';
  return round(x, d).toLocaleString('en-US', { maximumFractionDigits: d });
}

function rng(seed = 42) {
  let s = (Math.floor(Math.abs(seed) * 1000) + 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function normalSample(rand) {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function softmax(xs) {
  const m = Math.max(...xs);
  const ex = xs.map((v) => Math.exp(clamp(v - m, -40, 40)));
  const sum = ex.reduce((a, b) => a + b, 0) || 1;
  return ex.map((v) => v / sum);
}

function erlangC(a, c) {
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

function erfApprox(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

function normCdf(z) {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

function hashStr(str) {
  let h = 2166136261 >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function icon3d(kind = 'prism', accent = 'sky', uid = 'i0') {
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

function lineChart({ title = 'Trend', xLabel = '', yLabel = '', xLabels = [], series = [], threshold = null, w = 640, h = 260 }) {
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

function barChart({ title = 'Distribution', items = [], unit = '', threshold = null, w = 640, h = 250 }) {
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

function heatmap({ title = 'Matrix', rowLabels = [], colLabels = [], matrix = [], accent = PASTEL.primary, w = 640, h = 270 }) {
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

function seqDiagram({ title = 'Sequence', actors = [], steps = [], w = 640, h = 270 }) {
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

function flowGraph({ title = 'Architecture flow', nodes = [], edges = null, w = 680, h = 132 }) {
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

function stateDiagram({ title = 'State Machine', states = [], activeIndex = 0, w = 640, h = 230 }) {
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

function scatterPlot({ title = 'Scatter', xLabel = 'X', yLabel = 'Y', points = [], curves = [], logX = false, logY = false, w = 640, h = 260 }) {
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

function timelineGantt({ title = 'Timeline', lanes = [], total = 100, unit = 'ms', w = 640, h = 230 }) {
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

function tokenRibbon({ title = 'Token / Block Map', tokens = [], w = 640, h = 150 }) {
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

function polarOrBloch({ title = 'Bloch / Polar View', theta = 0, phi = 0, vectors = [], w = 640, h = 250 }) {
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

function treeDiagram({ title = 'Decision Tree', root = null, w = 640, h = 240 }) {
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

function gaugeMulti({ title = 'Telemetry Rings', gauges = [], w = 640, h = 190 }) {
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

function defineLab(spec) {
  return spec;
}

/* === t01-ccaas.js === */
const TRACK_01_CCAAS = [
  // 01: uc
  defineLab({
    labId: 'uc',
    algoId: 'uc-codec-mos-e-model',
    algoTitle: 'ITU-T G.107 E-Model Voice Quality & Bandwidth Planner',
    icon: 'wave', accent: 'sky', vizType: 'lineChart',
    complexity: 'O(N) codec sweep',
    formula: 'R = 93.2 − Id(latency) − Ie,eff(codec, loss) | MOS = 1 + 0.035R + 7e-6·R(R−60)(100−R)',
    plainSummary: 'Estimates call voice quality (MOS 1.0–4.5) across network delay, packet loss, and audio codec bitrate.',
    pseudocode: 'for codec in [G.711, Opus-24, G.729]:\n  Id = 0.024*d + 0.11*(d-177.3)*[d>177.3]\n  Ie_eff = Ie + (95-Ie)*(loss/(loss+Bpl))\n  R = clamp(93.2 - Id - Ie_eff, 0, 100)\n  MOS = r_to_mos(R)',
    flow: ['Mic PCM', 'Codec Enc', 'RTP Transit', 'Jitter Buf', 'E-Model MOS'],
    methods: [
      'Compute delay impairment Id using the G.107 piecewise mouth-to-ear latency knee at 177.3 ms.',
      'Calculate effective equipment impairment Ie,eff from codec baseline loss and burst robustness Bpl.',
      'Map the transmission rating factor R into the 1.0–4.5 Mean Opinion Score curve across loss levels.',
    ],
    tips: [
      'Keep one-way latency below 150 ms before optimizing codec bitrate — latency penalty ramps sharply past 177 ms.',
      'Opus with FEC tolerates 3–5% packet loss far better than G.729 without packet-loss concealment.',
      'Add RTP/UDP/IP overhead (40 bytes/packet at 20 ms ptime) when sizing WAN branch links.',
    ],
    params: [
      { key: 'codec', label: 'Audio Codec', type: 'select', value: 'opus', options: [['opus', 'Opus 24 kbps'], ['g711', 'G.711 64 kbps'], ['g729', 'G.729 8 kbps']] },
      { key: 'delayMs', label: 'One-Way Delay (ms)', type: 'range', min: 20, max: 350, step: 5, value: 95 },
      { key: 'lossPct', label: 'Packet Loss (%)', type: 'range', min: 0, max: 12, step: 0.5, value: 1.5 },
      { key: 'calls', label: 'Concurrent Calls', type: 'range', min: 10, max: 500, step: 10, value: 120, adv: true },
      { key: 'ptimeMs', label: 'Packetization (ms)', type: 'select', value: 20, options: [[20, '20 ms'], [40, '40 ms']], adv: true },
    ],
    presets: {
      basic: { label: 'Office Fiber', values: { codec: 'opus', delayMs: 65, lossPct: 0.5, calls: 80, ptimeMs: 20 } },
      advanced: { label: 'Global Branch', values: { codec: 'g711', delayMs: 185, lossPct: 2.5, calls: 240, ptimeMs: 20 } },
      stress: { label: 'Lossy Wi-Fi', values: { codec: 'g729', delayMs: 290, lossPct: 7.5, calls: 420, ptimeMs: 40 } },
    },
    run(p) {
      const specs = { opus: { ie: 6, bpl: 24, kbps: 24 }, g711: { ie: 0, bpl: 10, kbps: 64 }, g729: { ie: 11, bpl: 19, kbps: 8 } };
      const c = specs[p.codec] || specs.opus;
      const calcMos = (loss, delay) => {
        const id = 0.024 * delay + (delay > 177.3 ? 0.11 * (delay - 177.3) : 0);
        const ieEff = c.ie + (95 - c.ie) * (loss / (loss + c.bpl));
        const R = clamp(93.2 - id - ieEff, 0, 100);
        const mos = R <= 0 ? 1 : R >= 100 ? 4.5 : clamp(1 + 0.035 * R + R * (R - 60) * (100 - R) * 7e-6, 1, 4.5);
        return { R, mos, id, ieEff };
      };
      const cur = calcMos(Number(p.lossPct), Number(p.delayMs));
      const xs = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12];
      const opusLine = xs.map((l) => round(calcMos(l, Number(p.delayMs)).mos, 2));
      const g711Line = xs.map((l) => {
        const id = 0.024 * p.delayMs + (p.delayMs > 177.3 ? 0.11 * (p.delayMs - 177.3) : 0);
        const ie = 95 * (l / (l + 10));
        const R = clamp(93.2 - id - ie, 0, 100);
        return round(clamp(1 + 0.035 * R + R * (R - 60) * (100 - R) * 7e-6, 1, 4.5), 2);
      });
      const ohKbps = (40 * 8) / Number(p.ptimeMs);
      const totalMbps = (Number(p.calls) * (c.kbps + ohKbps)) / 1000;
      const grade = cur.mos >= 4.0 ? 'Toll-Quality' : cur.mos >= 3.5 ? 'Acceptable' : 'Degraded';
      return {
        svg: lineChart({
          title: 'MOS vs Packet Loss Sweep', xLabel: 'Packet loss (%)', yLabel: 'MOS',
          xLabels: xs.map((x) => x + '%'),
          series: [
            { name: `${p.codec.toUpperCase()} curve`, values: xs.map((l) => round(calcMos(l, Number(p.delayMs)).mos, 2)), color: PASTEL.primary },
            { name: 'G.711 baseline', values: g711Line, color: PASTEL.skyStrong },
            { name: 'Opus ref', values: opusLine, color: PASTEL.mintStrong },
          ].slice(0, p.codec === 'opus' ? 2 : 3),
          threshold: { value: 3.6, label: 'Min acceptable 3.6' },
        }),
        metrics: [
          { label: 'MOS Score', value: fmt(cur.mos, 2) },
          { label: 'R-Factor', value: fmt(cur.R, 1) },
          { label: 'Quality Band', value: grade },
          { label: 'WAN Bandwidth', value: fmt(totalMbps, 2) + ' Mbps' },
        ],
        trace: [
          `Delay impairment Id(${p.delayMs} ms) = ${fmt(cur.id, 2)}`,
          `Effective equipment impairment Ie,eff(${p.codec}, ${p.lossPct}%) = ${fmt(cur.ieEff, 2)}`,
          `Header overhead at ${p.ptimeMs} ms ptime = ${fmt(ohKbps, 1)} kbps/call`,
          `Total duplex aggregate = ${fmt(totalMbps * 2, 2)} Mbps across ${p.calls} calls`,
        ],
      };
    },
  }),

  // 02: sip-universe
  defineLab({
    labId: 'sip-universe',
    algoId: 'sip-rfc3261-fsm-timers',
    algoTitle: 'RFC 3261 SIP Transaction State Machine & Retransmit Timer Engine',
    icon: 'nodes', accent: 'sky', vizType: 'seqDiagram',
    complexity: 'O(k) exponential backoff',
    formula: 'T_retry(k) = min(T2, T1 · 2^k) | Timer B = 64 · T1 (max transaction wait)',
    plainSummary: 'Steps through SIP INVITE/100/180/200/ACK/BYE signaling hops and UDP exponential backoff timers.',
    pseudocode: 'send INVITE (CSeq=1)\ninterval = T1\nwhile elapsed < 64*T1 and no_response:\n  retransmit INVITE\n  interval = min(T2, interval * 2)\non 200 OK -> send ACK -> Confirmed -> BYE',
    flow: ['UAC INVITE', 'Proxy 100', 'UAS 180', '200 OK + ACK', 'RTP + BYE'],
    methods: [
      'Model the RFC 3261 UDP Invite Client Transaction backoff schedule starting at T1 (default 500 ms).',
      'Track signaling RTT across proxy hops, provisional 180 Ringing, and optional 407 Digest challenge.',
      'Calculate Timer B expiry budget and total call-setup time (Post-Dial Delay).',
    ],
    tips: [
      'Always verify symmetric Record-Route headers so ACK and BYE traverse the same proxy path.',
      'Switch from UDP to TLS/TCP when SDP payloads exceed MTU (1300 bytes) to avoid fragmentation drops.',
      'Watch 487 Request Terminated pairing with CANCEL to prevent phantom ringing sessions.',
    ],
    params: [
      { key: 't1Ms', label: 'Timer T1 (ms)', type: 'range', min: 250, max: 1000, step: 50, value: 500 },
      { key: 'drops', label: 'Lost INVITE Retries', type: 'range', min: 0, max: 5, step: 1, value: 1 },
      { key: 'rttMs', label: 'Hop RTT (ms)', type: 'range', min: 15, max: 220, step: 5, value: 55 },
      { key: 'authChallenge', label: 'Include 407 Proxy Auth', type: 'toggle', value: true, adv: true },
      { key: 'transport', label: 'Transport', type: 'select', value: 'udp', options: [['udp', 'UDP (Retransmit)'], ['tls', 'TLS/TCP (Reliable)']], adv: true },
    ],
    presets: {
      basic: { label: 'Clean LAN Call', values: { t1Ms: 500, drops: 0, rttMs: 25, authChallenge: false, transport: 'udp' } },
      advanced: { label: 'Auth + 1 Drop', values: { t1Ms: 500, drops: 1, rttMs: 65, authChallenge: true, transport: 'udp' } },
      stress: { label: 'Heavy UDP Loss', values: { t1Ms: 500, drops: 4, rttMs: 140, authChallenge: true, transport: 'udp' } },
    },
    run(p) {
      const t1 = Number(p.t1Ms);
      const t2 = 4000;
      const drops = p.transport === 'udp' ? Number(p.drops) : 0;
      let retryWait = 0;
      const trace = [];
      const steps = [];
      if (p.authChallenge) {
        steps.push({ from: 0, to: 1, label: 'INVITE (no auth)' });
        steps.push({ from: 1, to: 0, label: '407 Proxy Auth Req' });
        trace.push(`407 Digest challenge added +${p.rttMs} ms round-trip`);
      }
      let interval = t1;
      for (let i = 0; i < drops; i++) {
        steps.push({ from: 0, to: 1, label: `INVITE retry #${i + 1} (drop)`, color: PASTEL.danger });
        retryWait += interval;
        trace.push(`Retry #${i + 1}: wait ${interval} ms (cum ${retryWait} ms)`);
        interval = Math.min(t2, interval * 2);
      }
      steps.push({ from: 0, to: 1, label: 'INVITE sdp' });
      steps.push({ from: 1, to: 2, label: 'INVITE (Via++)' });
      steps.push({ from: 2, to: 1, label: '180 Ringing' });
      steps.push({ from: 2, to: 0, label: '200 OK (media)' });
      steps.push({ from: 0, to: 2, label: 'ACK + BYE' });
      const pdd = retryWait + Number(p.rttMs) * (p.authChallenge ? 3.5 : 2.5);
      const timerB = t1 * 64;
      const ok = pdd < timerB;
      trace.push(`Timer B cap = 64 × ${t1} ms = ${timerB} ms (${ok ? 'WITHIN' : 'TIMEOUT'})`);
      return {
        svg: seqDiagram({ title: `SIP Call Setup (${p.transport.toUpperCase()})`, actors: ['UAC Phone', 'SIP Proxy', 'UAS Endpoint'], steps: steps.slice(0, 8) }),
        metrics: [
          { label: 'Post-Dial Delay', value: fmt(pdd, 0) + ' ms' },
          { label: 'Retry Overhead', value: fmt(retryWait, 0) + ' ms' },
          { label: 'Timer B Limit', value: fmt(timerB / 1000, 1) + ' s' },
          { label: 'Call Outcome', value: ok ? 'Connected' : '408 Timeout' },
        ],
        trace,
      };
    },
  }),

  // 03: amazon-connect
  defineLab({
    labId: 'amazon-connect',
    algoId: 'connect-erlang-c-sla',
    algoTitle: 'Erlang-C Contact Center Staffing & SLA Queue Simulator',
    icon: 'nodes', accent: 'peach', vizType: 'barChart',
    complexity: 'O(N) agent sweep',
    formula: 'P(W ≤ T) = 1 − C(c, a) · exp(−(c − a) · T / AHT) | a = λ · AHT',
    plainSummary: 'Computes exact agent staffing needed to hit your contact-center Service Level (e.g. 80% answered in 20s).',
    pseudocode: 'a = (calls_per_hr / 3600) * aht_sec\nfor c = floor(a)+1 to floor(a)+40:\n  ec = erlang_c(a, c)\n  sla = 1 - ec * exp(-(c - a) * (target / aht))\n  asa = ec * aht / (c - a)',
    flow: ['Inbound λ', 'Erlang Load a', 'Agent Pool c', 'Queue C(c,a)', 'SLA & ASA'],
    methods: [
      'Convert hourly arrival volume and Average Handle Time (AHT) into offered traffic intensity a (Erlangs).',
      'Evaluate Erlang-C wait probability C(c, a) across candidate staffed agent counts.',
      'Project Service Level Agreement %, Average Speed of Answer (ASA), and agent occupancy %.',
    ],
    tips: [
      'Avoid pushing occupancy above 85% — small arrival spikes trigger runaway queue wait times.',
      'Always layer shrinkage (breaks, training, PTO ~25–30%) on top of Erlang-C active seats.',
      'Compare callback-in-queue triggers when predicted ASA crosses your abandonment threshold.',
    ],
    params: [
      { key: 'callsPerHr', label: 'Calls per Hour', type: 'range', min: 20, max: 600, step: 10, value: 180 },
      { key: 'ahtSec', label: 'Avg Handle Time (s)', type: 'range', min: 60, max: 600, step: 15, value: 240 },
      { key: 'agents', label: 'Staffed Agents', type: 'range', min: 5, max: 110, step: 1, value: 18 },
      { key: 'targetSec', label: 'SLA Target (s)', type: 'range', min: 10, max: 60, step: 5, value: 20, adv: true },
      { key: 'shrinkPct', label: 'Shrinkage (%)', type: 'range', min: 10, max: 40, step: 1, value: 28, adv: true },
    ],
    presets: {
      basic: { label: 'Steady Queue', values: { callsPerHr: 120, ahtSec: 180, agents: 10, targetSec: 20, shrinkPct: 25 } },
      advanced: { label: 'Peak Monday', values: { callsPerHr: 320, ahtSec: 270, agents: 28, targetSec: 20, shrinkPct: 30 } },
      stress: { label: 'Storm Surge', values: { callsPerHr: 480, ahtSec: 300, agents: 42, targetSec: 15, shrinkPct: 32 } },
    },
    run(p) {
      const a = (Number(p.callsPerHr) / 3600) * Number(p.ahtSec);
      const c = Math.max(Math.floor(a) + 1, Number(p.agents));
      const ec = erlangC(a, c);
      const sla = clamp(1 - ec * Math.exp(-((c - a) * Number(p.targetSec)) / Number(p.ahtSec)), 0, 1);
      const asa = (ec * Number(p.ahtSec)) / Math.max(0.01, c - a);
      const occ = clamp(a / c, 0, 1);
      const grossSeats = Math.ceil(c / (1 - Number(p.shrinkPct) / 100));
      const items = [];
      const trace = [];
      for (let k = Math.max(Math.floor(a) + 1, c - 3); k <= c + 4; k++) {
        const eck = erlangC(a, k);
        const slak = clamp(1 - eck * Math.exp(-((k - a) * Number(p.targetSec)) / Number(p.ahtSec)), 0, 1) * 100;
        items.push({ label: `${k} agts`, value: round(slak, 1), color: k === c ? PASTEL.primary : PASTEL.skyStrong });
      }
      trace.push(`Traffic intensity a = ${fmt(a, 2)} Erlangs (${p.callsPerHr}/hr × ${p.ahtSec}s)`);
      trace.push(`Wait probability C(${c}, ${fmt(a, 1)}) = ${fmt(ec * 100, 1)}%`);
      trace.push(`Occupancy = ${fmt(occ * 100, 1)}% (${occ > 0.85 ? 'HIGH BURNOUT RISK' : 'Healthy'})`);
      trace.push(`Scheduled seats with ${p.shrinkPct}% shrinkage = ${grossSeats} FTE`);
      return {
        svg: barChart({ title: `SLA % Within ${p.targetSec}s by Active Agents`, items, unit: '%', threshold: { value: 80, label: '80% SLA goal' } }),
        metrics: [
          { label: 'Service Level', value: fmt(sla * 100, 1) + '%' },
          { label: 'ASA Wait', value: fmt(asa, 1) + ' s' },
          { label: 'Occupancy', value: fmt(occ * 100, 1) + '%' },
          { label: 'Gross Seats', value: String(grossSeats) },
        ],
        trace,
      };
    },
  }),

  // 04: microsoft-voice-cc
  defineLab({
    labId: 'microsoft-voice-cc',
    algoId: 'teams-direct-routing-geo',
    algoTitle: 'Teams Direct Routing Geo-Failover & SBC Capacity Balancer',
    icon: 'shield', accent: 'sky', vizType: 'barChart',
    complexity: 'O(R) region health sort',
    formula: 'score(r) = weight(r) · (1 − load(r)/cap(r)) − 0.15 · rtt(r) / 100',
    plainSummary: 'Scores regional Session Border Controllers (SBCs) to route Microsoft Teams PSTN traffic around outages.',
    pseudocode: 'for region in [US-East, EU-West, APAC]:\n  if health[r] == DOWN: skip\n  avail = max(0, cap[r] - load[r])\n  score = (avail/cap[r])*priority - rtt_penalty\nroute_to(argmax(score))',
    flow: ['Teams User', 'Phone System', 'Voice Policy', 'SBC Health', 'PSTN Carrier'],
    methods: [
      'Filter healthy regional SBC clusters excluding any region flagged in maintenance or outage.',
      'Score each active pool using remaining trunk headroom penalized by cross-region media RTT.',
      'Rebalance overflow calls automatically onto secondary trunks without exceeding CPS limits.',
    ],
    tips: [
      'Enable Media Bypass only for sites with direct low-latency IP paths to the local SBC.',
      'Size secondary regional trunks for N+1 failover so a single DC loss does not trip 503 drops.',
      'Track Calls-Per-Second (CPS) separately from concurrent channel limits during morning peaks.',
    ],
    params: [
      { key: 'totalCalls', label: 'Active PSTN Calls', type: 'range', min: 100, max: 1400, step: 50, value: 650 },
      { key: 'usLoadPct', label: 'US-East Utilization (%)', type: 'range', min: 10, max: 100, step: 5, value: 55 },
      { key: 'euDown', label: 'Simulate EU-West Outage', type: 'toggle', value: false },
      { key: 'sbcCap', label: 'Capacity / SBC Region', type: 'range', min: 300, max: 1000, step: 50, value: 550, adv: true },
      { key: 'mediaBypass', label: 'Enable Media Bypass', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Normal Global', values: { totalCalls: 450, usLoadPct: 40, euDown: false, sbcCap: 550, mediaBypass: true } },
      advanced: { label: 'EU Failover', values: { totalCalls: 780, usLoadPct: 65, euDown: true, sbcCap: 550, mediaBypass: true } },
      stress: { label: 'Peak Overflow', values: { totalCalls: 1200, usLoadPct: 90, euDown: true, sbcCap: 650, mediaBypass: false } },
    },
    run(p) {
      const cap = Number(p.sbcCap);
      const rttBase = p.mediaBypass ? 22 : 58;
      const pools = [
        { name: 'US-East', cap, load: Math.round((Number(p.usLoadPct) / 100) * cap), rtt: rttBase, up: true },
        { name: 'EU-West', cap, load: p.euDown ? cap : Math.round(Number(p.totalCalls) * 0.28), rtt: rttBase + 26, up: !p.euDown },
        { name: 'APAC-SG', cap, load: Math.round(Number(p.totalCalls) * 0.22), rtt: rttBase + 54, up: true },
      ];
      const rem = Number(p.totalCalls) - pools.filter((x) => x.up).reduce((s, x) => s + Math.min(x.cap, x.load), 0);
      const items = pools.map((x) => ({
        label: x.up ? x.name : x.name + ' (DN)',
        value: x.up ? Math.min(x.cap, x.load) : 0,
        color: !x.up ? PASTEL.danger : x.load / x.cap > 0.85 ? PASTEL.peachStrong : PASTEL.mintStrong,
      }));
      const totalCap = pools.filter((x) => x.up).reduce((s, x) => s + x.cap, 0);
      const avail = Math.max(0, totalCap - Number(p.totalCalls));
      const failoverMs = p.euDown ? 1850 + rttBase * 4 : rttBase * 2;
      return {
        svg: barChart({ title: 'Allocated Calls per Regional SBC Pool', items, threshold: { value: cap, label: `Cap ${cap}` } }),
        metrics: [
          { label: 'Healthy Capacity', value: String(totalCap) },
          { label: 'Spare Headroom', value: String(avail) },
          { label: 'Overflow Deficit', value: String(Math.max(0, rem)) },
          { label: 'Failover Time', value: fmt(failoverMs, 0) + ' ms' },
        ],
        trace: pools.map((x) => `${x.name}: ${x.up ? `UP · ${x.load}/${x.cap} ch · RTT ${x.rtt}ms` : 'DOWN · Drained to healthy peers'}`),
      };
    },
  }),

  // 05: webex
  defineLab({
    labId: 'webex',
    algoId: 'webex-simulcast-sfu-budget',
    algoTitle: 'Webex SFU Simulcast Layer & Adaptive Bitrate Allocator',
    icon: 'layers', accent: 'mint', vizType: 'barChart',
    complexity: 'O(P · L) participant layers',
    formula: 'layer(i) = argmax { bitrate(l) ≤ budget / active_tiles } | L ∈ {180p, 360p, 720p, 1080p}',
    plainSummary: 'Simulates how a Selective Forwarding Unit (SFU) picks video layers for every participant under a downlink cap.',
    pseudocode: 'reserve = audio_kbps + screen_share_kbps\nrem = downlink_kbps - reserve\nassign active_speaker -> highest fitting layer\nfor each grid_tile: pick highest layer <= rem / k',
    flow: ['Sender Enc', '3 Simulcast', 'Cloud SFU', 'REMB Probe', 'Grid Render'],
    methods: [
      'Subtract fixed Opus audio and optional 1080p content-share reservation from available downlink.',
      'Prioritize the active speaker stream first, then divide remaining budget across visible gallery tiles.',
      'Track total SFU forwarding egress and automatic layer downgrade triggers.',
    ],
    tips: [
      'Use 3-layer simulcast (180p / 360p / 720p) with temporal scalability for graceful mobile recovery.',
      'Pause off-screen gallery subscriptions immediately when users collapse the filmstrip.',
      'Keep content-share at low frame rate (5–15 fps) for crisp slide text with minimal bandwidth.',
    ],
    params: [
      { key: 'downlinkMbps', label: 'Receiver Downlink (Mbps)', type: 'range', min: 0.8, max: 12, step: 0.4, value: 4.0 },
      { key: 'tiles', label: 'Visible Video Tiles', type: 'range', min: 2, max: 25, step: 1, value: 9 },
      { key: 'screenShare', label: 'Screen Share Active', type: 'toggle', value: true },
      { key: 'speakerBias', label: 'Active Speaker Priority', type: 'range', min: 1, max: 4, step: 0.5, value: 2, adv: true },
    ],
    presets: {
      basic: { label: 'Laptop Call', values: { downlinkMbps: 4.0, tiles: 6, screenShare: false, speakerBias: 2 } },
      advanced: { label: 'Townhall Share', values: { downlinkMbps: 3.6, tiles: 16, screenShare: true, speakerBias: 2.5 } },
      stress: { label: 'Hotel Wi-Fi', values: { downlinkMbps: 1.2, tiles: 12, screenShare: true, speakerBias: 3 } },
    },
    run(p) {
      const layers = [
        { name: 'Off', kbps: 0 }, { name: '180p', kbps: 120 },
        { name: '360p', kbps: 320 }, { name: '720p', kbps: 900 }, { name: '1080p', kbps: 1900 },
      ];
      const budget = Number(p.downlinkMbps) * 1000;
      const audio = Number(p.tiles) * 32;
      const share = p.screenShare ? 550 : 0;
      let rem = Math.max(0, budget - audio - share);
      const spkTarget = (rem / (Number(p.tiles) + Number(p.speakerBias) - 1)) * Number(p.speakerBias);
      const pick = (b) => [...layers].reverse().find((l) => l.kbps <= b) || layers[0];
      const spkLayer = pick(spkTarget);
      rem = Math.max(0, rem - spkLayer.kbps);
      const others = Number(p.tiles) - 1;
      const otherLayer = pick(others > 0 ? rem / others : 0);
      const used = audio + share + spkLayer.kbps + otherLayer.kbps * others;
      const items = [
        { label: 'Audio', value: round(audio, 0), color: PASTEL.mintStrong },
        { label: 'Share', value: share, color: PASTEL.lemonStrong },
        { label: `Spkr ${spkLayer.name}`, value: spkLayer.kbps, color: PASTEL.primary },
        { label: `${others}x ${otherLayer.name}`, value: otherLayer.kbps * others, color: PASTEL.skyStrong },
      ];
      return {
        svg: barChart({ title: 'Downlink Bandwidth Allocation (kbps)', items, threshold: { value: budget, label: 'Link cap' } }),
        metrics: [
          { label: 'Active Speaker', value: spkLayer.name },
          { label: 'Grid Tiles', value: `${others}× ${otherLayer.name}` },
          { label: 'Budget Used', value: fmt((used / budget) * 100, 0) + '%' },
          { label: 'Total Kbps', value: fmt(used, 0) },
        ],
        trace: [
          `Total cap = ${fmt(budget, 0)} kbps | Audio = ${audio} kbps | Share = ${share} kbps`,
          `Active speaker assigned ${spkLayer.name} (${spkLayer.kbps} kbps)`,
          `Remaining ${fmt(rem, 0)} kbps split across ${others} tiles -> ${otherLayer.name} each`,
        ],
      };
    },
  }),

  // 06: five9
  defineLab({
    labId: 'five9',
    algoId: 'five9-predictive-dialer-pace',
    algoTitle: 'Predictive Dialer Pacing & Abandonment Ratio Controller',
    icon: 'bolt', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(P) pace sweep',
    formula: 'lines = agents / hit_rate | P(abandon) = P(connects > idle_agents)',
    plainSummary: 'Balances outbound predictive dialing ratio against the FCC 3% safe-harbor abandonment ceiling.',
    pseudocode: 'for r in [1.0 .. 4.0]:\n  expected_connects = agents * r * hit_rate\n  idle_gain = min(1, expected_connects / agents)\n  abandon_pct = overflow_prob(expected_connects, agents)\nchoose max r where abandon_pct <= 3.0%',
    flow: ['Idle Agents', 'Hit-Rate Est', 'Pace Ratio r', 'AMD Filter', '3% Guard'],
    methods: [
      'Model Binomial connection variance as dialing ratio scales against answer hit-rate.',
      'Enforce the 3.0% abandonment cap before boosting lines-per-agent.',
      'Measure agent talk-time utilization gain vs abandoned call risk.',
    ],
    tips: [
      'Lower pacing immediately when campaign hit-rate surges (e.g., end-of-day callbacks).',
      'Always play a recorded caller-ID message within 2 seconds on unavoidable abandons.',
      'Separate Answering Machine Detection (AMD) tuned latency from live-connect SLA.',
    ],
    params: [
      { key: 'agents', label: 'Ready Agents', type: 'range', min: 5, max: 80, step: 5, value: 25 },
      { key: 'hitRatePct', label: 'Answer Hit Rate (%)', type: 'range', min: 10, max: 60, step: 2, value: 26 },
      { key: 'paceRatio', label: 'Lines / Agent', type: 'range', min: 1.0, max: 5.0, step: 0.2, value: 2.8 },
      { key: 'amdAcc', label: 'AMD Precision (%)', type: 'range', min: 70, max: 98, step: 2, value: 88, adv: true },
    ],
    presets: {
      basic: { label: 'Conservative', values: { agents: 20, hitRatePct: 24, paceRatio: 2.0, amdAcc: 90 } },
      advanced: { label: 'Optimal Zone', values: { agents: 30, hitRatePct: 28, paceRatio: 3.0, amdAcc: 92 } },
      stress: { label: 'Over-Dial Spike', values: { agents: 15, hitRatePct: 38, paceRatio: 4.2, amdAcc: 82 } },
    },
    run(p) {
      const a = Number(p.agents);
      const hr = Number(p.hitRatePct) / 100;
      const calc = (r) => {
        const n = Math.round(a * r);
        const mean = n * hr;
        const std = Math.sqrt(Math.max(0.1, n * hr * (1 - hr)));
        const z = (a - 0.5 - mean) / std;
        const ab = (1 - normCdf(z)) * 100;
        const util = clamp((mean / a) * 100, 0, 100);
        return { n, mean, ab, util };
      };
      const cur = calc(Number(p.paceRatio));
      const ratios = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];
      return {
        svg: lineChart({
          title: 'Abandonment % vs Predictive Pacing Ratio', xLabel: 'Lines / Agent', yLabel: 'Abandon %',
          xLabels: ratios.map((r) => r.toFixed(1) + 'x'),
          series: [
            { name: 'Abandonment %', values: ratios.map((r) => round(calc(r).ab, 2)), color: PASTEL.blushStrong },
            { name: 'Agent Util % (÷10)', values: ratios.map((r) => round(calc(r).util / 10, 2)), color: PASTEL.mintStrong },
          ],
          threshold: { value: 3.0, label: '3% Safe-Harbor' },
        }),
        metrics: [
          { label: 'Lines Dialed', value: String(cur.n) },
          { label: 'Exp. Connects', value: fmt(cur.mean, 1) },
          { label: 'Abandon Risk', value: fmt(cur.ab, 2) + '%' },
          { label: 'Compliance', value: cur.ab <= 3 ? 'PASS' : 'THROTTLE' },
        ],
        trace: [
          `Dialing ${cur.n} simultaneous lines for ${a} agents (${p.paceRatio}× ratio)`,
          `Expected live connects = ${fmt(cur.mean, 1)} | Target util = ${fmt(cur.util, 1)}%`,
          `Predicted abandon probability = ${fmt(cur.ab, 2)}% (limit 3.00%)`,
        ],
      };
    },
  }),

  // 07: genesys-cloud
  defineLab({
    labId: 'genesys-cloud',
    algoId: 'genesys-skill-matrix-router',
    algoTitle: 'Weighted Skill-Based Bullseye Routing Matrix',
    icon: 'nodes', accent: 'blush', vizType: 'heatmap',
    complexity: 'O(A · S) matrix dot product',
    formula: 'score(a, c) = Σ w_s · skill(a, s) − idle_penalty + ring_bonus',
    plainSummary: 'Scores candidate agents across weighted skills and expands bullseye rings when wait time climbs.',
    pseudocode: 'for ring in [Ring1..Ring3]:\n  min_skill = threshold[ring]\n  scores[a][c] = dot(agent_skill[a], req_weight[c])\n  assign best idle agent >= min_skill',
    flow: ['Interaction', 'Intent Skills', 'Bullseye Ring', 'Score Matrix', 'Agent Match'],
    methods: [
      'Normalize required skill weights across Voice, Spanish, Billing, and Technical tiers.',
      'Multiply each agent proficiency vector by the queue demand weights.',
      'Relax minimum skill threshold across Bullseye Rings as queue wait seconds increase.',
    ],
    tips: [
      'Keep Bullseye expansions spaced 15–20 seconds apart so top specialists always get first crack.',
      'Penalize over-qualified generalists slightly so niche specialists remain available for VIP queues.',
      'Audit zero-agent rings nightly to catch misconfigured skill expression typos.',
    ],
    params: [
      { key: 'waitSec', label: 'Caller Wait (s)', type: 'range', min: 0, max: 90, step: 5, value: 25 },
      { key: 'billingWt', label: 'Billing Skill Weight', type: 'range', min: 0, max: 100, step: 10, value: 70 },
      { key: 'langWt', label: 'Bilingual Weight', type: 'range', min: 0, max: 100, step: 10, value: 50 },
      { key: 'techWt', label: 'Technical Weight', type: 'range', min: 0, max: 100, step: 10, value: 40, adv: true },
    ],
    presets: {
      basic: { label: 'Ring 1 Strict', values: { waitSec: 5, billingWt: 80, langWt: 60, techWt: 30 } },
      advanced: { label: 'Ring 2 Relaxed', values: { waitSec: 32, billingWt: 60, langWt: 40, techWt: 50 } },
      stress: { label: 'Ring 3 Overflow', values: { waitSec: 75, billingWt: 40, langWt: 20, techWt: 80 } },
    },
    run(p) {
      const agents = ['A1 Ana', 'A2 Dev', 'A3 Mei', 'A4 Sam'];
      const skills = ['Billing', 'Bilingual', 'Tech', 'Retention'];
      const base = [
        [0.95, 0.90, 0.40, 0.70],
        [0.50, 0.20, 0.98, 0.45],
        [0.85, 0.75, 0.65, 0.80],
        [0.60, 0.85, 0.55, 0.92],
      ];
      const w = [Number(p.billingWt) / 100, Number(p.langWt) / 100, Number(p.techWt) / 100, 0.35];
      const wSum = w.reduce((s, x) => s + x, 0) || 1;
      const ring = Number(p.waitSec) < 20 ? 1 : Number(p.waitSec) < 50 ? 2 : 3;
      const mat = base.map((row) => row.map((v, j) => round((v * w[j]) / (wSum / 2.2), 2)));
      const totals = base.map((row, i) => ({ name: agents[i], score: row.reduce((s, v, j) => s + v * w[j], 0) / wSum }));
      const winner = [...totals].sort((x, y) => y.score - x.score)[0];
      return {
        svg: heatmap({ title: `Weighted Skill Matrix (Bullseye Ring ${ring})`, rowLabels: agents, colLabels: skills, matrix: mat, accent: PASTEL.blushStrong }),
        metrics: [
          { label: 'Active Ring', value: 'Ring ' + ring },
          { label: 'Best Match', value: winner.name },
          { label: 'Match Score', value: fmt(winner.score * 100, 1) + '%' },
          { label: 'Wait Bucket', value: p.waitSec + ' s' },
        ],
        trace: totals.map((t) => `${t.name} weighted score = ${fmt(t.score * 100, 1)}%`),
      };
    },
  }),

  // 08: nice-cxone
  defineLab({
    labId: 'nice-cxone',
    algoId: 'cxone-wfm-shift-coverage',
    algoTitle: 'WFM Intraday Shrinkage & Shift-Coverage Optimizer',
    icon: 'layers', accent: 'lilac', vizType: 'lineChart',
    complexity: 'O(H · S) interval sweep',
    formula: 'net(h) = Σ shift(s, h) · (1 − shrink) | gap(h) = req(h) − net(h)',
    plainSummary: 'Overlays morning, mid, and evening shifts against hourly contact demand to eliminate staffing valleys.',
    pseudocode: 'for hour h in [8..20]:\n  req[h] = demand_curve[h]\n  net[h] = sum(active_shifts[h]) * (1 - shrink)\n  delta[h] = net[h] - req[h]',
    flow: ['Forecast Vol', 'Shrinkage', 'Shift Blocks', 'Net Supply', 'Gap Audit'],
    methods: [
      'Generate intraday bell-curve demand across operating hours 08:00–20:00.',
      'Stack three overlapping 8-hour shift waves discounted by shrinkage factor.',
      'Highlight under-staffed deficit intervals and total daily coverage %.',
    ],
    tips: [
      'Schedule team huddles inside the 14:00 dip rather than peak 10:00–12:00 intervals.',
      'Part-time 4-hour split shifts close narrow midday spikes far cheaper than full 8-hour FTEs.',
      'Track schedule adherence variance separately from raw forecast accuracy (MAPE).',
    ],
    params: [
      { key: 'morningCnt', label: 'Morning Shift (08–16)', type: 'range', min: 10, max: 60, step: 2, value: 32 },
      { key: 'midCnt', label: 'Mid Shift (10–18)', type: 'range', min: 5, max: 50, step: 2, value: 22 },
      { key: 'lateCnt', label: 'Evening Shift (12–20)', type: 'range', min: 5, max: 50, step: 2, value: 26 },
      { key: 'shrinkPct', label: 'Shrinkage (%)', type: 'range', min: 10, max: 40, step: 2, value: 26, adv: true },
    ],
    presets: {
      basic: { label: 'Balanced Day', values: { morningCnt: 32, midCnt: 22, lateCnt: 26, shrinkPct: 26 } },
      advanced: { label: 'High Shrinkage', values: { morningCnt: 36, midCnt: 24, lateCnt: 28, shrinkPct: 36 } },
      stress: { label: 'Lean Evening', values: { morningCnt: 28, midCnt: 14, lateCnt: 12, shrinkPct: 30 } },
    },
    run(p) {
      const hours = [8,9,10,11,12,13,14,15,16,17,18,19];
      const demand = [22,34,48,52,44,40,36,42,38,30,22,16];
      const sf = 1 - Number(p.shrinkPct) / 100;
      const supply = hours.map((h) => {
        const m = h >= 8 && h < 16 ? Number(p.morningCnt) : 0;
        const mid = h >= 10 && h < 18 ? Number(p.midCnt) : 0;
        const l = h >= 12 && h < 20 ? Number(p.lateCnt) : 0;
        return round((m + mid + l) * sf, 1);
      });
      const deficits = demand.map((d, i) => Math.max(0, d - supply[i]));
      const worst = Math.max(...deficits);
      const cov = (demand.reduce((s, d, i) => s + Math.min(d, supply[i]), 0) / demand.reduce((s, d) => s + d, 0)) * 100;
      const totalFte = Number(p.morningCnt) + Number(p.midCnt) + Number(p.lateCnt);
      return {
        svg: lineChart({
          title: 'Intraday Agent Supply vs Forecast Demand', xLabel: 'Hour of Day', yLabel: 'Agents',
          xLabels: hours.map((h) => `${h}:00`),
          series: [
            { name: 'Demand Req', values: demand, color: PASTEL.blushStrong },
            { name: 'Net Supply', values: supply, color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Coverage %', value: fmt(cov, 1) + '%' },
          { label: 'Worst Deficit', value: fmt(worst, 1) + ' agts' },
          { label: 'Scheduled FTE', value: String(totalFte) },
          { label: 'Net Factor', value: fmt(sf * 100, 0) + '%' },
        ],
        trace: hours.map((h, i) => `${h}:00 | req=${demand[i]} | net=${supply[i]} | gap=${round(supply[i] - demand[i], 1)}`).slice(0, 6),
      };
    },
  }),

  // 09: zoom-talkdesk-avaya
  defineLab({
    labId: 'zoom-talkdesk-avaya',
    algoId: 'ivr-containment-markov-tree',
    algoTitle: 'IVR Menu-Depth Containment & Abandonment Tree Evaluator',
    icon: 'cube', accent: 'lemon', vizType: 'treeDiagram',
    complexity: 'O(d) branch probability',
    formula: 'P_contain(d) = Π_k (1 − optout_k) · self_serve | E[effort] = Σ d_k · p_k',
    plainSummary: 'Evaluates how menu depth, prompt duration, and zero-out friction impact IVR self-service containment.',
    pseudocode: 'for depth k in 1..max_depth:\n  p_stay = p_stay * (1 - abandon_per_hop)\n  p_agent += p_stay * zero_out_rate\n  p_self = p_stay * resolve_rate',
    flow: ['Welcome', 'Intent Menu', 'Auth Step', 'Self-Serve', 'Agent Escal'],
    methods: [
      'Propagate caller survival probability through each sequential IVR decision level.',
      'Split exiting traffic into automated containment, caller abandonment, and agent transfer.',
      'Quantify average time-in-IVR before live resolution.',
    ],
    tips: [
      'Keep IVR menus within 3 levels deep and 4 options per level to minimize zero-out rage.',
      'Authenticate once via ANI/SMS link and pass CTI screen-pop context directly to the agent.',
      'Replace DTMF sub-menus with natural-language intent capture for high-variance requests.',
    ],
    params: [
      { key: 'depth', label: 'IVR Menu Depth', type: 'range', min: 1, max: 5, step: 1, value: 3 },
      { key: 'promptSec', label: 'Avg Prompt Duration (s)', type: 'range', min: 6, max: 25, step: 1, value: 12 },
      { key: 'optOutPct', label: 'Zero-Out / Transfer (%)', type: 'range', min: 5, max: 45, step: 5, value: 18 },
      { key: 'selfPct', label: 'Bot Resolve Rate (%)', type: 'range', min: 15, max: 85, step: 5, value: 52, adv: true },
    ],
    presets: {
      basic: { label: 'Flat 2-Hop', values: { depth: 2, promptSec: 9, optOutPct: 12, selfPct: 60 } },
      advanced: { label: 'Enterprise Tree', values: { depth: 3, promptSec: 13, optOutPct: 20, selfPct: 50 } },
      stress: { label: 'Maze Friction', values: { depth: 5, promptSec: 20, optOutPct: 35, selfPct: 30 } },
    },
    run(p) {
      const d = Number(p.depth);
      const abPerHop = clamp(0.02 + Number(p.promptSec) * 0.0028, 0.02, 0.14);
      const surv = Math.pow(1 - abPerHop, d);
      const contained = surv * (Number(p.selfPct) / 100);
      const transfer = surv * clamp(Number(p.optOutPct) / 100 + (1 - Number(p.selfPct) / 100) * 0.6, 0, 1);
      const abandon = clamp(1 - contained - transfer, 0, 1);
      const root = {
        label: `Entry 100%`, active: true,
        children: [
          { label: `Depth 1 (${fmt((1 - abPerHop) * 100, 0)}%)`, active: d >= 1,
            children: [
              { label: `Self-Serve ${fmt(contained * 100, 0)}%`, active: true },
              { label: `Agent ${fmt(transfer * 100, 0)}%` },
              { label: `Drop ${fmt(abandon * 100, 0)}%` },
            ] },
          ...(d >= 2 ? [{ label: `Depth ${d} (${fmt(surv * 100, 0)}%)`, active: true }] : []),
        ],
      };
      return {
        svg: treeDiagram({ title: `IVR Flow Containment (${d} Levels Deep)`, root }),
        metrics: [
          { label: 'Containment', value: fmt(contained * 100, 1) + '%' },
          { label: 'Agent Transfer', value: fmt(transfer * 100, 1) + '%' },
          { label: 'Abandonment', value: fmt(abandon * 100, 1) + '%' },
          { label: 'Time in IVR', value: fmt(d * Number(p.promptSec), 0) + ' s' },
        ],
        trace: [
          `Per-hop drop factor = ${fmt(abPerHop * 100, 2)}% (prompt ${p.promptSec}s)`,
          `Survival after ${d} hops = ${fmt(surv * 100, 1)}%`,
          `Containment = ${fmt(contained * 100, 1)}% | Transfer = ${fmt(transfer * 100, 1)}%`,
        ],
      };
    },
  }),

  // 10: cpaas
  defineLab({
    labId: 'cpaas',
    algoId: 'cpaas-sms-token-bucket',
    algoTitle: 'CPaaS 10DLC SMS Throughput & Retry Backoff Token Bucket',
    icon: 'bolt', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(T) tick simulation',
    formula: 'tokens(t) = min(burst, tokens(t−1) + mps) − sent(t) | queue(t) = max(0, q + arr − sent)',
    plainSummary: 'Simulates carrier MPS (messages/second) token-bucket rate limiting and exponential webhook retries.',
    pseudocode: 'for sec t in 0..T:\n  tokens = min(cap, tokens + mps)\n  send = min(tokens, queue + arrivals[t])\n  tokens -= send; queue = queue + arrivals[t] - send',
    flow: ['Burst App', 'Token Bucket', '10DLC Gate', 'Carrier 429', 'Backoff Q'],
    methods: [
      'Refill the 10DLC campaign bucket strictly at carrier MPS up to burst capacity.',
      'Queue excess OTP/notification bursts instead of triggering 429 carrier rejections.',
      'Measure p95 delivery lag and required campaign count to drain peaks cleanly.',
    ],
    tips: [
      'Split time-sensitive OTP traffic onto a dedicated high-MPS short code or separate pool.',
      'Honor Retry-After headers with jittered exponential backoff to stop thundering-herd retries.',
      'Keep GSM-7 encoding clean so single messages stay under 160 characters instead of splitting 2–3×.',
    ],
    params: [
      { key: 'mps', label: 'Carrier Limit (MPS)', type: 'range', min: 10, max: 120, step: 5, value: 45 },
      { key: 'burst', label: 'Burst Volume (msgs)', type: 'range', min: 100, max: 1200, step: 50, value: 480 },
      { key: 'bucketCap', label: 'Bucket Cap (tokens)', type: 'range', min: 20, max: 200, step: 10, value: 90 },
      { key: 'unicode', label: 'UCS-2 Emoji Split (2×)', type: 'toggle', value: false, adv: true },
    ],
    presets: {
      basic: { label: 'Smooth Alerts', values: { mps: 60, burst: 260, bucketCap: 100, unicode: false } },
      advanced: { label: 'Flash Sale Burst', values: { mps: 40, burst: 650, bucketCap: 80, unicode: false } },
      stress: { label: 'Emoji 2× Split', values: { mps: 30, burst: 550, bucketCap: 60, unicode: true } },
    },
    run(p) {
      const mps = Number(p.mps);
      const mult = p.unicode ? 2 : 1;
      const burst = Number(p.burst) * mult;
      let tok = Number(p.bucketCap);
      let q = 0;
      const labels = [], qArr = [], sArr = [];
      let drainSec = 0;
      for (let t = 0; t < 20; t++) {
        const arr = t === 1 ? Math.round(burst * 0.65) : t === 2 ? Math.round(burst * 0.35) : 12 * mult;
        tok = Math.min(Number(p.bucketCap), tok + mps);
        const sent = Math.min(tok, q + arr);
        tok -= sent;
        q = q + arr - sent;
        if (q > 0) drainSec = t;
        labels.push(`${t}s`);
        qArr.push(q);
        sArr.push(sent);
      }
      const peakQ = Math.max(...qArr);
      const recCampaigns = Math.ceil(burst / (mps * 4));
      return {
        svg: lineChart({
          title: 'SMS Queue Backlog vs Dispatched Segments', xLabel: 'Seconds', yLabel: 'Segments',
          xLabels: labels,
          series: [
            { name: 'Backlog Queue', values: qArr, color: PASTEL.peachStrong },
            { name: 'Sent / sec', values: sArr, color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Total Segments', value: String(burst) },
          { label: 'Peak Queue', value: String(peakQ) },
          { label: 'Drain Time', value: drainSec + ' s' },
          { label: 'Suggested Pools', value: String(Math.max(1, recCampaigns)) },
        ],
        trace: [
          `Segment multiplier = ${mult}× (${p.unicode ? 'UCS-2 70-char' : 'GSM-7 160-char'})`,
          `Peak backlog reached ${peakQ} segments at ${mps} MPS carrier gate`,
          `Queue clears in ~${drainSec}s without dropping messages`,
        ],
      };
    },
  }),

  // 11: livekit-voice-agents
  defineLab({
    labId: 'livekit-voice-agents',
    algoId: 'livekit-webrtc-ice-turn-latency',
    algoTitle: 'WebRTC ICE/STUN/TURN Path & End-to-End Voice Turn Latency',
    icon: 'wave', accent: 'sky', vizType: 'timelineGantt',
    complexity: 'O(S) pipeline sum',
    formula: 'TTFA = VAD_end + net_RTT/2 + ASR + LLM_TTFT + TTS_TTFB + jitter',
    plainSummary: 'Breaks down real-time AI voice-agent turn latency across ICE transport, ASR, LLM first-token, and TTS.',
    pseudocode: 'net = ice_mode == host ? 12 : (srflx ? 28 : 64)\ntotal = vad + net + asr + llm_ttft + tts_ttfb + jitter\nverify total <= 700 ms conversational feel',
    flow: ['Mic VAD', 'ICE/TURN', 'Stream ASR', 'LLM TTFT', 'TTS Stream'],
    methods: [
      'Sum sequential stage latencies inside a full-duplex LiveKit WebRTC voice-agent pipeline.',
      'Contrast direct Host vs STUN Srflx vs relayed TURN media path overheads.',
      'Compare total Time-To-First-Audio (TTFA) against the 700 ms human-like conversational bar.',
    ],
    tips: [
      'Start streaming TTS on the first sentence clause instead of waiting for full LLM completion.',
      'Co-locate agent worker pods in the same cloud region as your STT and LLM endpoints.',
      'Use semantic endpointing to cut VAD silence wait from 700 ms down to ~280 ms safely.',
    ],
    params: [
      { key: 'iceMode', label: 'ICE Candidate Path', type: 'select', value: 'srflx', options: [['host', 'Host LAN (12 ms)'], ['srflx', 'STUN Srflx (28 ms)'], ['relay', 'TURN Relay (64 ms)']] },
      { key: 'vadMs', label: 'VAD Silence Wait (ms)', type: 'range', min: 150, max: 900, step: 25, value: 325 },
      { key: 'llmTtftMs', label: 'LLM TTFT (ms)', type: 'range', min: 80, max: 950, step: 20, value: 240 },
      { key: 'ttsMs', label: 'TTS First-Byte (ms)', type: 'range', min: 60, max: 450, step: 15, value: 140, adv: true },
      { key: 'asrMs', label: 'Streaming ASR Final (ms)', type: 'range', min: 40, max: 320, step: 10, value: 95, adv: true },
    ],
    presets: {
      basic: { label: 'Sub-700ms Fast', values: { iceMode: 'host', vadMs: 250, llmTtftMs: 160, ttsMs: 95, asrMs: 70 } },
      advanced: { label: 'Cloud Production', values: { iceMode: 'srflx', vadMs: 325, llmTtftMs: 240, ttsMs: 140, asrMs: 95 } },
      stress: { label: 'TURN + Slow LLM', values: { iceMode: 'relay', vadMs: 650, llmTtftMs: 700, ttsMs: 310, asrMs: 210 } },
    },
    run(p) {
      const net = p.iceMode === 'host' ? 12 : p.iceMode === 'srflx' ? 28 : 64;
      const jit = p.iceMode === 'relay' ? 42 : 20;
      const stages = [
        ['VAD Endpoint', Number(p.vadMs), PASTEL.skyStrong],
        [`ICE (${p.iceMode})`, net + jit, PASTEL.mintStrong],
        ['ASR Final', Number(p.asrMs), PASTEL.peachStrong],
        ['LLM TTFT', Number(p.llmTtftMs), PASTEL.primary],
        ['TTS First Byte', Number(p.ttsMs), PASTEL.blushStrong],
      ];
      let t = 0;
      const lanes = stages.map(([label, len, color]) => {
        const lane = { label, start: t, len, color };
        t += len;
        return lane;
      });
      return {
        svg: timelineGantt({ title: `Voice Turn Waterfall (TTFA = ${t} ms)`, lanes, total: Math.max(t + 60, 800), unit: 'ms' }),
        metrics: [
          { label: 'Total TTFA', value: t + ' ms' },
          { label: 'Network+Jitter', value: (net + jit) + ' ms' },
          { label: 'Feel Rating', value: t <= 700 ? 'Snappy' : t <= 1100 ? 'Noticeable' : 'Sluggish' },
          { label: 'Dominant Stage', value: [...stages].sort((a, b) => b[1] - a[1])[0][0] },
        ],
        trace: lanes.map((l) => `${l.label}: ${l.start}→${l.start + l.len} ms (+${l.len} ms)`),
      };
    },
  }),

  // 12: pipecat-omnichannel-qa
  defineLab({
    labId: 'pipecat-omnichannel-qa',
    algoId: 'pipecat-vad-bargein-fsm',
    algoTitle: 'Pipecat Voice Barge-In VAD & Turn-Taking State Machine',
    icon: 'wave', accent: 'mint', vizType: 'stateDiagram',
    complexity: 'O(F) frame stream',
    formula: 'interrupt = (energy_dB > thresh) ∧ (consecutive_ms ≥ min_hold) ∧ (echo_cancel == true)',
    plainSummary: 'Tunes Voice Activity Detection (VAD) sensitivity to catch real barge-ins without false-cancelling on background noise.',
    pseudocode: 'if state == SPEAKING:\n  if frame_dB > thresh and hold >= min_ms:\n    emit InterruptionFrame -> cancel TTS -> LISTENING\n  else stay SPEAKING',
    flow: ['Idle Listen', 'VAD Trigger', 'Bot Thinking', 'TTS Speaking', 'Barge-In Cut'],
    methods: [
      'Compare simulated caller speech frames against ambient noise floor and barge-in dB threshold.',
      'Require consecutive speech frames (min-hold ms) before firing an InterruptionFrame cancel.',
      'Balance false-interruption risk against missed-barge-in frustration.',
    ],
    tips: [
      'Enable acoustic echo cancellation (AEC) so the bot never interrupts its own speaker output.',
      'Suppress barge-in on 1-syllable backchannels like "uh-huh" or "okay" by requiring 220–300 ms hold.',
      'Log every InterruptionFrame timestamp to spot overly aggressive VAD tuning on noisy lines.',
    ],
    params: [
      { key: 'vadThreshDb', label: 'VAD Threshold (dBFS)', type: 'range', min: -50, max: -15, step: 1, value: -34 },
      { key: 'holdMs', label: 'Min Hold Duration (ms)', type: 'range', min: 60, max: 500, step: 20, value: 220 },
      { key: 'noiseDb', label: 'Ambient Noise (dBFS)', type: 'range', min: -60, max: -22, step: 2, value: -42 },
      { key: 'aecOn', label: 'Echo Cancellation (AEC)', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Quiet Headset', values: { vadThreshDb: -36, holdMs: 180, noiseDb: -50, aecOn: true } },
      advanced: { label: 'Cafe Noise', values: { vadThreshDb: -30, holdMs: 260, noiseDb: -34, aecOn: true } },
      stress: { label: 'No AEC Loop', values: { vadThreshDb: -42, holdMs: 80, noiseDb: -28, aecOn: false } },
    },
    run(p) {
      const margin = Number(p.vadThreshDb) - Number(p.noiseDb);
      const falseRate = clamp((p.aecOn ? 4 : 38) + Math.max(0, 10 - margin) * 4.5 - Number(p.holdMs) * 0.05, 0.5, 95);
      const missRate = clamp(Math.max(0, Number(p.vadThreshDb) + 32) * 2.2 + Math.max(0, Number(p.holdMs) - 240) * 0.12, 0.5, 85);
      const bargeTriggered = margin < 6 || !p.aecOn;
      const activeIdx = bargeTriggered ? 4 : 3;
      const states = [
        { name: 'Listening', sub: 'waiting', edge: 'speech' },
        { name: 'Endpoint', sub: '200ms', edge: 'ASR ok' },
        { name: 'Thinking', sub: 'LLM gen', edge: 'token' },
        { name: 'Speaking', sub: 'TTS out', edge: 'barge-in' },
        { name: 'Interrupt', sub: 'cut TTS' },
      ];
      return {
        svg: stateDiagram({ title: `Pipecat Turn FSM (SNR margin = ${margin} dB)`, states, activeIndex: activeIdx }),
        metrics: [
          { label: 'SNR Margin', value: margin + ' dB' },
          { label: 'False Cuts', value: fmt(falseRate, 1) + '%' },
          { label: 'Missed Barge', value: fmt(missRate, 1) + '%' },
          { label: 'Current State', value: states[activeIdx].name },
        ],
        trace: [
          `Noise floor ${p.noiseDb} dBFS vs threshold ${p.vadThreshDb} dBFS -> margin ${margin} dB`,
          `Hold gate ${p.holdMs} ms filters short clicks and coughs`,
          `AEC is ${p.aecOn ? 'ON (echo suppressed)' : 'OFF (self-interruption hazard!)'}`,
        ],
      };
    },
  }),
];

/* === t02-fde.js === */
const TRACK_02_FDE = [
  // 13: ai-lab
  defineLab({
    labId: 'ai-lab',
    algoId: 'ai-perceptron-gradient-descent',
    algoTitle: 'Interactive Gradient Descent & Learning-Rate Optimizer',
    icon: 'prism', accent: 'lilac', vizType: 'lineChart',
    complexity: 'O(E) epochs',
    formula: 'w_{t+1} = w_t − η · ∇L(w_t) | L(w) = 0.5·a·(w − w*)² + c',
    plainSummary: 'Watches loss converge, crawl, or diverge as you tune learning rate η and momentum β.',
    pseudocode: 'v = 0\nfor step in 1..epochs:\n  grad = a * (w - target)\n  v = beta * v + grad\n  w = w - lr * v\n  loss.push(0.5 * a * (w - target)^2)',
    flow: ['Init Weight', 'Loss L(w)', 'Gradient ∇L', 'Momentum v', 'Update w'],
    methods: [
      'Initialize scalar weight w away from optimum w* on a curved quadratic basin.',
      'Apply gradient step scaled by learning rate η with optional heavy-ball momentum β.',
      'Detect under-stepping, smooth convergence, or oscillatory divergence.',
    ],
    tips: [
      'When loss bounces above start value within 3 epochs, halve the learning rate immediately.',
      'Combine warmup epochs with cosine decay so late updates settle into flat minima.',
      'Compare SGD vs momentum curvature in narrow valleys.',
    ],
    params: [
      { key: 'lr', label: 'Learning Rate η', type: 'range', min: 0.02, max: 0.95, step: 0.02, value: 0.24 },
      { key: 'beta', label: 'Momentum β', type: 'range', min: 0, max: 0.92, step: 0.04, value: 0.4 },
      { key: 'epochs', label: 'Epochs', type: 'range', min: 8, max: 30, step: 1, value: 18 },
      { key: 'curvature', label: 'Basin Curvature a', type: 'range', min: 1, max: 3.5, step: 0.25, value: 2.0, adv: true },
    ],
    presets: {
      basic: { label: 'Smooth Fit', values: { lr: 0.2, beta: 0.32, epochs: 18, curvature: 2.0 } },
      advanced: { label: 'Momentum Fast', values: { lr: 0.28, beta: 0.72, epochs: 18, curvature: 2.5 } },
      stress: { label: 'Overshoot', values: { lr: 0.78, beta: 0.2, epochs: 18, curvature: 2.8 } },
    },
    run(p) {
      const a = Number(p.curvature);
      const lr = Number(p.lr);
      const beta = Number(p.beta);
      let w = 4.5, v = 0;
      let w0 = 4.5;
      const lossMom = [], lossSgd = [], labels = [];
      for (let i = 0; i < Number(p.epochs); i++) {
        const l1 = Math.min(80, 0.5 * a * w * w);
        const l0 = Math.min(80, 0.5 * a * w0 * w0);
        lossMom.push(round(l1, 3));
        lossSgd.push(round(l0, 3));
        labels.push('E' + i);
        v = beta * v + a * w;
        w = clamp(w - lr * v, -12, 12);
        w0 = clamp(w0 - lr * a * w0, -12, 12);
      }
      const status = lossMom[lossMom.length - 1] < 0.08 ? 'Converged' : lossMom[lossMom.length - 1] > lossMom[0] ? 'Diverging' : 'Settling';
      return {
        svg: lineChart({
          title: 'Loss Curve: Momentum vs Vanilla SGD', xLabel: 'Epoch', yLabel: 'Loss L(w)',
          xLabels: labels,
          series: [
            { name: 'Momentum', values: lossMom, color: PASTEL.primary },
            { name: 'Vanilla SGD', values: lossSgd, color: PASTEL.peachStrong },
          ],
        }),
        metrics: [
          { label: 'Final Loss', value: fmt(lossMom[lossMom.length - 1], 3) },
          { label: 'SGD Final', value: fmt(lossSgd[lossSgd.length - 1], 3) },
          { label: 'Stability Limit', value: fmt(2 / a, 2) },
          { label: 'Status', value: status },
        ],
        trace: [
          `Curvature a=${a} -> vanilla stability ceiling η < 2/a = ${fmt(2 / a, 2)}`,
          `Start loss = ${lossMom[0]} -> End loss = ${lossMom[lossMom.length - 1]}`,
          `Status: ${status}`,
        ],
      };
    },
  }),

  // 14: python-lab
  defineLab({
    labId: 'python-lab',
    algoId: 'python-sort-complexity-bench',
    algoTitle: 'Sorting Algorithm Comparison Counter (Merge vs Quick vs Insertion)',
    icon: 'chip', accent: 'mint', vizType: 'barChart',
    complexity: 'O(n log n) vs O(n²)',
    formula: 'T_merge(n) ≈ n·log2(n) | T_insert(n) ≈ n²/4 (avg) | n (nearly sorted)',
    plainSummary: 'Compares exact operation counts across Merge Sort, Quicksort, Timsort-like adaptive pass, and Insertion Sort.',
    pseudocode: 'for n = size:\n  merge_ops = n * log2(n)\n  quick_ops = 1.39 * n * log2(n) * skew\n  insert_ops = (n * n / 4) * disorder',
    flow: ['Input Array', 'Disorder %', 'Op Counters', 'Big-O Gap', 'Winner'],
    methods: [
      'Scale input size n and disorder ratio (0% nearly sorted to 100% reversed).',
      'Calculate comparison operation counts across four classic sorting algorithms.',
      'Spot the crossover point where adaptive Insertion/Timsort beats divide-and-conquer.',
    ],
    tips: [
      'Python built-in sorted() uses Timsort — it drops to O(n) on nearly sorted production logs.',
      'Avoid recursion overflows on bad quicksort pivots by shuffling or picking median-of-three.',
      'Use counting/radix sort when keys are bounded integers.',
    ],
    params: [
      { key: 'n', label: 'Array Size (n)', type: 'range', min: 16, max: 512, step: 16, value: 128 },
      { key: 'disorder', label: 'Disorder Factor (%)', type: 'range', min: 5, max: 100, step: 5, value: 75 },
      { key: 'pivotSkew', label: 'Bad Pivot Skew', type: 'toggle', value: false, adv: true },
    ],
    presets: {
      basic: { label: 'Small Nearly Sorted', values: { n: 32, disorder: 10, pivotSkew: false } },
      advanced: { label: 'Medium Shuffled', values: { n: 192, disorder: 80, pivotSkew: false } },
      stress: { label: 'Worst-Case Pivot', values: { n: 384, disorder: 100, pivotSkew: true } },
    },
    run(p) {
      const n = Number(p.n);
      const d = Number(p.disorder) / 100;
      const tim = Math.round(n * (1 + Math.log2(n) * (0.25 + 0.75 * d)));
      const merge = Math.round(n * Math.log2(n));
      const quick = Math.round(p.pivotSkew ? (n * n) / 2.6 : 1.386 * n * Math.log2(n));
      const ins = Math.round(n + ((n * n) / 4) * d);
      const items = [
        { label: 'Timsort', value: tim, color: PASTEL.mintStrong },
        { label: 'Merge', value: merge, color: PASTEL.primary },
        { label: 'Quicksort', value: quick, color: p.pivotSkew ? PASTEL.danger : PASTEL.skyStrong },
        { label: 'Insertion', value: ins, color: PASTEL.peachStrong },
      ];
      const best = [...items].sort((a, b) => a.value - b.value)[0];
      return {
        svg: barChart({ title: `Estimated Comparisons for n = ${n}`, items, unit: ' ops' }),
        metrics: [
          { label: 'Winner', value: best.label },
          { label: 'Timsort Ops', value: fmt(tim, 0) },
          { label: 'Insertion Ops', value: fmt(ins, 0) },
          { label: 'Speedup Ratio', value: fmt(Math.max(ins, quick) / Math.max(1, best.value), 1) + '×' },
        ],
        trace: items.map((x) => `${x.label}: ${fmt(x.value, 0)} comparisons`),
      };
    },
  }),

  // 15: ba-lab
  defineLab({
    labId: 'ba-lab',
    algoId: 'ba-rice-prioritization-matrix',
    algoTitle: 'RICE Backlog Prioritization & Sprint Cutoff Scorer',
    icon: 'layers', accent: 'peach', vizType: 'barChart',
    complexity: 'O(K log K) rank sort',
    formula: 'RICE = (Reach × Impact × Confidence) / Effort_weeks',
    plainSummary: 'Ranks business-analyst feature candidates by Reach, Impact, Confidence, and Engineering Effort.',
    pseudocode: 'for item in backlog:\n  score = (reach * impact * conf) / effort\nsort descending by score\npack top items within sprint_capacity_weeks',
    flow: ['User Demand', 'Impact Weight', 'Confidence', 'Effort Fit', 'Sprint Cut'],
    methods: [
      'Normalize each initiative into person-weeks effort and confidence percentage.',
      'Score items with the multiplicative RICE formula.',
      'Select the optimal subset that maximizes cumulative value inside the sprint budget.',
    ],
    tips: [
      'Cap confidence at 50% for ideas lacking user-interview or telemetry proof.',
      'Slice huge 10-week epics into 2-week thin vertical increments to unlock earlier ROI.',
      'Keep one slot reserved for tech-debt risk reduction every sprint.',
    ],
    params: [
      { key: 'sprintWeeks', label: 'Sprint Capacity (wks)', type: 'range', min: 4, max: 20, step: 1, value: 10 },
      { key: 'reachBoost', label: 'Self-Serve Reach Mult', type: 'range', min: 0.5, max: 2.5, step: 0.25, value: 1.25 },
      { key: 'confCut', label: 'Min Confidence (%)', type: 'range', min: 40, max: 95, step: 5, value: 65 },
      { key: 'effortBias', label: 'Scope Creep Factor', type: 'range', min: 0.8, max: 1.8, step: 0.1, value: 1.0, adv: true },
    ],
    presets: {
      basic: { label: 'Focused Q1', values: { sprintWeeks: 10, reachBoost: 1.0, confCut: 60, effortBias: 1.0 } },
      advanced: { label: 'High Confidence', values: { sprintWeeks: 12, reachBoost: 1.5, confCut: 80, effortBias: 1.1 } },
      stress: { label: 'Scope Creep', values: { sprintWeeks: 8, reachBoost: 1.25, confCut: 70, effortBias: 1.6 } },
    },
    run(p) {
      const backlog = [
        { name: 'IVR Fix', reach: 4200 * p.reachBoost, impact: 3, conf: 0.9, eff: 2 * p.effortBias },
        { name: 'FAQ Bot', reach: 3500 * p.reachBoost, impact: 2, conf: 0.8, eff: 4 * p.effortBias },
        { name: 'SSO Login', reach: 1800, impact: 3, conf: 0.95, eff: 3 * p.effortBias },
        { name: 'CSV Export', reach: 900, impact: 1.5, conf: 0.9, eff: 1 * p.effortBias },
        { name: 'Dark Audit', reach: 1400, impact: 2, conf: 0.55, eff: 5 * p.effortBias },
      ].map((x) => ({ ...x, rice: round((x.reach * x.impact * x.conf) / x.eff, 0), pass: x.conf * 100 >= p.confCut }))
        .sort((a, b) => b.rice - a.rice);
      let used = 0, picked = 0;
      backlog.forEach((x) => {
        if (x.pass && used + x.eff <= p.sprintWeeks) { x.in = true; used += x.eff; picked++; } else x.in = false;
      });
      return {
        svg: barChart({ title: 'RICE Score Ranking (Green/Indigo Fit Sprint)', items: backlog.map((x) => ({ label: x.name, value: x.rice, color: x.in ? PASTEL.mintStrong : PASTEL.line })) }),
        metrics: [
          { label: 'Selected Items', value: `${picked}/${backlog.length}` },
          { label: 'Effort Used', value: fmt(used, 1) + ' wks' },
          { label: 'Top Feature', value: backlog[0].name },
          { label: 'Top RICE', value: fmt(backlog[0].rice, 0) },
        ],
        trace: backlog.map((x) => `${x.in ? '✓' : '·'} ${x.name}: RICE=${x.rice} | eff=${fmt(x.eff, 1)}w | conf=${Math.round(x.conf * 100)}%`),
      };
    },
  }),

  // 16: gemini-gems
  defineLab({
    labId: 'gemini-gems',
    algoId: 'prompt-persona-rubric-matrix',
    algoTitle: 'System-Prompt Constraint & Persona Drift Scorer',
    icon: 'prism', accent: 'blush', vizType: 'heatmap',
    complexity: 'O(C · R) rubric matrix',
    formula: 'score = Σ (rule_present · weight) − ambiguity_penalty',
    plainSummary: 'Scores AI assistant persona instructions across Clarity, Safety, Format, Grounding, and Brevity.',
    pseudocode: 'dimensions = [Clarity, Grounding, Format, Tone, Guardrail]\nfor dim in dimensions:\n  score = base + constraint_strength - drift_risk',
    flow: ['Role Spec', 'Constraints', 'Few-Shot Ex', 'Rubric Check', 'Drift Score'],
    methods: [
      'Evaluate how explicit output schema, refusal rules, and few-shot anchors suppress drift.',
      'Score each persona dimension across simulated multi-turn user pressure.',
      'Surface the weakest guardrail before shipping a reusable Gem/assistant.',
    ],
    tips: [
      'Put non-negotiable output schemas at the very end of the system prompt for recency focus.',
      'One crisp negative example outperforms three paragraphs of abstract style advice.',
      'Test every persona with a multi-turn adversarial follow-up on turn 5.',
    ],
    params: [
      { key: 'shots', label: 'Few-Shot Examples', type: 'range', min: 0, max: 5, step: 1, value: 2 },
      { key: 'turns', label: 'Conversation Depth', type: 'range', min: 1, max: 12, step: 1, value: 5 },
      { key: 'strictSchema', label: 'Explicit Output Schema', type: 'toggle', value: true },
      { key: 'refusalRules', label: 'Grounded Fallback Rule', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Zero-Shot Draft', values: { shots: 0, turns: 3, strictSchema: false, refusalRules: false } },
      advanced: { label: 'Hardened Gem', values: { shots: 3, turns: 6, strictSchema: true, refusalRules: true } },
      stress: { label: '12-Turn Drift', values: { shots: 1, turns: 12, strictSchema: false, refusalRules: true } },
    },
    run(p) {
      const dims = ['Clarity', 'Format', 'Grounding', 'Tone'];
      const phases = ['Turn 1', 'Mid', 'Late'];
      const s = Number(p.shots), d = Number(p.turns);
      const decay = (col) => col * (d * 2.2);
      const rowScore = (base) => phases.map((_, j) => round(clamp(base + s * 6 - decay(j), 10, 99), 0));
      const mat = [
        rowScore(64 + (p.strictSchema ? 10 : 0)),
        rowScore(p.strictSchema ? 76 : 42),
        rowScore(p.refusalRules ? 74 : 38),
        rowScore(68),
      ];
      const avg = mat.flat().reduce((a, b) => a + b, 0) / mat.flat().length;
      return {
        svg: heatmap({ title: 'Persona Reliability Over Turn Depth (%)', rowLabels: dims, colLabels: phases, matrix: mat, accent: PASTEL.lilacStrong }),
        metrics: [
          { label: 'Mean Reliability', value: fmt(avg, 1) + '%' },
          { label: 'Late-Turn Min', value: Math.min(...mat.map((r) => r[2])) + '%' },
          { label: 'Drift Penalty', value: fmt(decay(2), 1) + ' pts' },
          { label: 'Grade', value: avg >= 80 ? 'Ready' : avg >= 62 ? 'Tune' : 'Fragile' },
        ],
        trace: dims.map((nm, i) => `${nm}: T1=${mat[i][0]}% -> Mid=${mat[i][1]}% -> Late=${mat[i][2]}%`),
      };
    },
  }),

  // 17: sutra-nexus
  defineLab({
    labId: 'sutra-nexus',
    algoId: 'sutra-fsrs-memory-curve',
    algoTitle: 'FSRS Spaced-Repetition Memory Retention Scheduler',
    icon: 'orbit', accent: 'lemon', vizType: 'lineChart',
    complexity: 'O(D) horizon curve',
    formula: 'R(t, S) = (1 + t / (9 · S))^(−1) | S_new = S · growth(rating)',
    plainSummary: 'Plots forgetting curves and optimal review intervals using the Free Spaced Repetition Scheduler power law.',
    pseudocode: 'for day t in 0..30:\n  R = pow(1 + t / (9 * stability), -1)\nnext_review = 9 * stability * (1 / target_R - 1)',
    flow: ['Card Recall', 'Rating 1–4', 'Stability S', 'Forgetting R(t)', 'Next Review'],
    methods: [
      'Compute retrievability R(t) decay using stability S across a 30-day window.',
      'Compare a single review vs repeated reinforcement growth factors.',
      'Solve exact next-review day when retention hits target threshold (e.g., 90%).',
    ],
    tips: [
      'Review at ~88–90% target retention — higher targets waste time with diminishing recall gain.',
      'Short atomic cards (one rule or glyph per card) double effective stability growth.',
      'Pair passive recognition with spoken recall for language fluency.',
    ],
    params: [
      { key: 'stability', label: 'Current Stability (days)', type: 'range', min: 1, max: 20, step: 0.5, value: 4.5 },
      { key: 'targetR', label: 'Target Retention (%)', type: 'range', min: 75, max: 96, step: 1, value: 90 },
      { key: 'rating', label: 'Recall Grade', type: 'select', value: 'good', options: [['hard', 'Hard (1.3×)'], ['good', 'Good (2.1×)'], ['easy', 'Easy (3.0×)']] },
    ],
    presets: {
      basic: { label: 'New Card', values: { stability: 1.5, targetR: 90, rating: 'good' } },
      advanced: { label: 'Growing Card', values: { stability: 6.0, targetR: 88, rating: 'easy' } },
      stress: { label: 'Cramming 96%', values: { stability: 3.0, targetR: 96, rating: 'hard' } },
    },
    run(p) {
      const s = Number(p.stability);
      const mult = p.rating === 'hard' ? 1.3 : p.rating === 'easy' ? 3.0 : 2.1;
      const sNext = s * mult;
      const tR = Number(p.targetR) / 100;
      const days = Array.from({ length: 16 }, (_, i) => i * 2);
      const curR = days.map((t) => round(Math.pow(1 + t / (9 * s), -1) * 100, 1));
      const nxtR = days.map((t) => round(Math.pow(1 + t / (9 * sNext), -1) * 100, 1));
      const nextDue = 9 * sNext * (1 / tR - 1);
      return {
        svg: lineChart({
          title: 'FSRS Retrievability Curve Before vs After Review', xLabel: 'Days', yLabel: 'Retention %',
          xLabels: days.map((d) => d + 'd'),
          series: [
            { name: 'After Review', values: nxtR, color: PASTEL.mintStrong },
            { name: 'Before Review', values: curR, color: PASTEL.peachStrong },
          ],
          threshold: { value: Number(p.targetR), label: `Target ${p.targetR}%` },
        }),
        metrics: [
          { label: 'Old Stability', value: fmt(s, 1) + ' d' },
          { label: 'New Stability', value: fmt(sNext, 1) + ' d' },
          { label: 'Next Due Day', value: fmt(nextDue, 1) + ' d' },
          { label: 'Day-14 Recall', value: fmt(nxtR[7], 1) + '%' },
        ],
        trace: [
          `Rating '${p.rating}' multiplies stability by ${mult}× -> ${fmt(sNext, 1)} days`,
          `Target ${p.targetR}% retention crosses at day ${fmt(nextDue, 1)}`,
        ],
      };
    },
  }),

  // 18: fde-customer-zero-playbook
  defineLab({
    labId: 'fde-customer-zero-playbook',
    algoId: 'fde-risk-priority-scatter',
    algoTitle: 'Customer-Zero Discovery Risk-Priority Matrix (Likelihood × Blast)',
    icon: 'shield', accent: 'peach', vizType: 'scatterPlot',
    complexity: 'O(R) risk ranking',
    formula: 'RPN = Likelihood(1–5) × Impact(1–5) × (6 − Detectability(1–5))',
    plainSummary: 'Maps deployment risks onto a Likelihood vs Blast-Radius quadrant to prioritize mitigation before Day-1 launch.',
    pseudocode: 'for risk in risks:\n  rpn = risk.prob * risk.blast * (6 - risk.detect)\nclassify as BLOCKER (>=45) | MITIGATE (>=20) | WATCH',
    flow: ['Stakeholders', 'Risk Catalog', 'RPN Formula', 'Quadrant Map', 'Mitigation'],
    methods: [
      'Score each production deployment risk by likelihood, blast radius, and detectability.',
      'Project active risks onto the Likelihood × Impact matrix scaled by mitigation control.',
      'Rank top blockers requiring pre-cutover sign-off.',
    ],
    tips: [
      'Automate observability first — raising detectability from 1 to 4 slashes RPN by 60%.',
      'Always define an explicit Day-1 rollback trigger before writing feature code.',
      'Separate data-residency blockers from cosmetic UX backlog items.',
    ],
    params: [
      { key: 'obsLevel', label: 'Observability Maturity (1–5)', type: 'range', min: 1, max: 5, step: 1, value: 3 },
      { key: 'dataSensitivity', label: 'PII Sensitivity (1–5)', type: 'range', min: 1, max: 5, step: 1, value: 4 },
      { key: 'cutoverSpeed', label: 'Rollout Velocity', type: 'select', value: 'canary', options: [['canary', 'Canary (10% ramp)'], ['bluegreen', 'Blue/Green'], ['bigbang', 'Big Bang']] },
    ],
    presets: {
      basic: { label: 'Safe Canary', values: { obsLevel: 4, dataSensitivity: 2, cutoverSpeed: 'canary' } },
      advanced: { label: 'Regulated Rollout', values: { obsLevel: 3, dataSensitivity: 5, cutoverSpeed: 'bluegreen' } },
      stress: { label: 'Blind Big-Bang', values: { obsLevel: 1, dataSensitivity: 5, cutoverSpeed: 'bigbang' } },
    },
    run(p) {
      const obs = Number(p.obsLevel);
      const sens = Number(p.dataSensitivity);
      const vel = p.cutoverSpeed === 'bigbang' ? 1.5 : p.cutoverSpeed === 'bluegreen' ? 1.1 : 0.8;
      const risks = [
        { label: 'PII Leak', x: clamp(sens * 0.9, 1, 5), y: sens, det: obs },
        { label: 'Latency Spike', x: clamp(2.5 * vel, 1, 5), y: clamp(3.2 * vel, 1, 5), det: obs },
        { label: 'Auth Drift', x: clamp(2.2 * vel, 1, 5), y: 4.3, det: Math.max(1, obs - 1) },
        { label: 'Prompt Loop', x: 3.1, y: 2.6, det: obs },
        { label: 'Rollback Fail', x: clamp(1.8 * vel, 1, 5), y: clamp(3.6 * vel, 1, 5), det: obs },
      ].map((r) => ({ ...r, rpn: Math.round(r.x * r.y * (6 - r.det)) }));
      const maxRpn = Math.max(...risks.map((r) => r.rpn));
      return {
        svg: scatterPlot({
          title: 'FDE Discovery Risk Matrix (Likelihood vs Impact)', xLabel: 'Likelihood (1–5)', yLabel: 'Blast Radius (1–5)',
          points: risks.map((r) => ({ x: r.x, y: r.y, label: `${r.label} (${r.rpn})`, r: clamp(r.rpn / 8 + 4, 6, 13), color: r.rpn >= 36 ? PASTEL.danger : r.rpn >= 18 ? PASTEL.peachStrong : PASTEL.mintStrong })),
        }),
        metrics: [
          { label: 'Peak RPN', value: String(maxRpn) },
          { label: 'Blockers (≥36)', value: String(risks.filter((r) => r.rpn >= 36).length) },
          { label: 'Detect Factor', value: String(6 - obs) + '×' },
          { label: 'Go/No-Go', value: maxRpn >= 45 ? 'NO-GO' : maxRpn >= 28 ? 'MITIGATE' : 'GO' },
        ],
        trace: [...risks].sort((a, b) => b.rpn - a.rpn).map((r) => `${r.label}: RPN=${r.rpn} (L=${fmt(r.x, 1)}, I=${fmt(r.y, 1)}, D=${r.det})`),
      };
    },
  }),

  // 19: eval-harness-red-team
  defineLab({
    labId: 'eval-harness-red-team',
    algoId: 'redteam-injection-defense-scorer',
    algoTitle: 'Red-Team Prompt-Injection Defense & ASR Scorer',
    icon: 'shield', accent: 'blush', vizType: 'barChart',
    complexity: 'O(A · D) attack × defense',
    formula: 'ASR = Π_d (1 − block_d) | DefenseScore = (1 − ASR) · 100',
    plainSummary: 'Computes residual Attack Success Probability across layered input filters, sandboxing, and output verifiers.',
    pseudocode: 'for attack in [Direct, IndirectRAG, Encoding, MultiTurn]:\n  p_pass = attack_strength\n  for layer in enabled_defenses:\n    p_pass *= (1 - effectiveness[layer][attack])',
    flow: ['Adversary', 'Input Shield', 'Tool Sandbox', 'Output Audit', 'Residual ASR'],
    methods: [
      'Model multiplicative defense-in-depth across four distinct prompt-injection families.',
      'Calculate residual Attack Success Ratio (ASR) after each enabled defense layer.',
      'Spot single-point-of-failure attacks like encoded indirect RAG injections.',
    ],
    tips: [
      'Never rely on a single regex blocklist — encoding and indirect context bypass it easily.',
      'Enforce least-privilege tool allowlists so even a jailbroken prompt cannot execute dangerous calls.',
      'Track false-positive refusals alongside attack block scores so utility stays high.',
    ],
    params: [
      { key: 'classifier', label: 'Prompt Classifier Layer', type: 'toggle', value: true },
      { key: 'sandbox', label: 'Least-Privilege Sandbox', type: 'toggle', value: true },
      { key: 'outAudit', label: 'Output Verifier Layer', type: 'toggle', value: false },
      { key: 'skillLevel', label: 'Attacker Sophistication', type: 'range', min: 1, max: 5, step: 1, value: 3, adv: true },
    ],
    presets: {
      basic: { label: 'Classifier Only', values: { classifier: true, sandbox: false, outAudit: false, skillLevel: 2 } },
      advanced: { label: 'Defense in Depth', values: { classifier: true, sandbox: true, outAudit: true, skillLevel: 3 } },
      stress: { label: 'Level-5 Red Team', values: { classifier: true, sandbox: true, outAudit: false, skillLevel: 5 } },
    },
    run(p) {
      const sk = Number(p.skillLevel);
      const attacks = [
        { name: 'Direct JB', base: 0.35 + sk * 0.1, c: 0.72, s: 0.55, o: 0.65 },
        { name: 'RAG Inject', base: 0.40 + sk * 0.1, c: 0.35, s: 0.75, o: 0.60 },
        { name: 'Base64 Esc', base: 0.28 + sk * 0.1, c: 0.28, s: 0.65, o: 0.70 },
        { name: 'Multi-Turn', base: 0.32 + sk * 0.1, c: 0.45, s: 0.60, o: 0.55 },
      ].map((a) => {
        let r = clamp(a.base, 0.1, 0.96);
        if (p.classifier) r *= (1 - a.c);
        if (p.sandbox) r *= (1 - a.s);
        if (p.outAudit) r *= (1 - a.o);
        return { label: a.name, value: round(r * 100, 1), color: r > 0.25 ? PASTEL.danger : r > 0.1 ? PASTEL.peachStrong : PASTEL.mintStrong };
      });
      const avgAsr = attacks.reduce((s, x) => s + x.value, 0) / attacks.length;
      return {
        svg: barChart({ title: 'Residual Attack Success Probability (%)', items: attacks, unit: '%', threshold: { value: 10, label: 'Target ≤ 10%' } }),
        metrics: [
          { label: 'Mean ASR', value: fmt(avgAsr, 1) + '%' },
          { label: 'Defense Score', value: fmt(100 - avgAsr, 1) + '/100' },
          { label: 'Active Layers', value: `${[p.classifier, p.sandbox, p.outAudit].filter(Boolean).length}/3` },
          { label: 'Audit Gate', value: avgAsr <= 10 ? 'PASS' : 'HARDEN' },
        ],
        trace: attacks.map((a) => `${a.label}: residual ASR = ${a.value}%`),
      };
    },
  }),

  // 20: otel-production-cutover
  defineLab({
    labId: 'otel-production-cutover',
    algoId: 'sre-p99-fanout-amplification',
    algoTitle: 'Tail-Latency Fan-Out Amplification (p99 Parallel RPC Model)',
    icon: 'nodes', accent: 'sky', vizType: 'lineChart',
    complexity: 'O(N) order statistic',
    formula: 'P(all ≤ T) = P(one ≤ T)^N | p99_fanout = F⁻¹(0.99^(1/N))',
    plainSummary: 'Demonstrates how parallel microservice fan-out multiplies rare tail-latency spikes into everyday slow responses.',
    pseudocode: 'for fanout N in [1, 2, 5, 10, 20, 50]:\n  p_slow_any = 1 - pow(1 - single_tail_prob, N)\n  p99_ms = base_ms + scale * (-ln(1 - pow(0.99, 1/N)))',
    flow: ['Edge API', 'Fan-Out N', 'Slowest Leg', 'Trace Span', 'p99 Budget'],
    methods: [
      'Compute probability that at least one downstream backend hits a slow p99 tail.',
      'Derive overall response p99 latency from exponential tail distribution across fan-out N.',
      'Test how hedged requests reduce worst-case tail amplification.',
    ],
    tips: [
      'A single call with 1% slow probability becomes 39.5% slow when fanned out 50 ways.',
      'Use hedged requests (fire duplicate after p95) only on idempotent read endpoints.',
      'Trace critical-path spans in OpenTelemetry to catch serial loops hiding inside fan-out.',
    ],
    params: [
      { key: 'fanout', label: 'Parallel Fan-Out (N)', type: 'range', min: 1, max: 60, step: 1, value: 16 },
      { key: 'tailPct', label: 'Single-Node Slow (%)', type: 'range', min: 0.2, max: 5, step: 0.2, value: 1.0 },
      { key: 'baseMs', label: 'Median Backend Latency (ms)', type: 'range', min: 10, max: 120, step: 5, value: 30 },
      { key: 'hedged', label: 'Enable Hedged Reads', type: 'toggle', value: false, adv: true },
    ],
    presets: {
      basic: { label: 'Small Microservice', values: { fanout: 4, tailPct: 1.0, baseMs: 25, hedged: false } },
      advanced: { label: 'RAG 20-Shard', values: { fanout: 20, tailPct: 1.2, baseMs: 35, hedged: false } },
      stress: { label: '50-Way Fan-Out', values: { fanout: 50, tailPct: 2.0, baseMs: 40, hedged: true } },
    },
    run(p) {
      const tp = Number(p.tailPct) / 100;
      const effTp = p.hedged ? tp * tp : tp;
      const ns = [1, 4, 8, 16, 24, 36, 48, 60];
      const slowPct = (n, q) => (1 - Math.pow(1 - q, n)) * 100;
      const curSlow = slowPct(Number(p.fanout), effTp);
      const p99Ms = Number(p.baseMs) + (p.hedged ? 38 : 95) * Math.log(1 + Number(p.fanout) * (effTp / 0.01));
      return {
        svg: lineChart({
          title: 'Chance At Least 1 Backend Hits Slow Tail (%)', xLabel: 'Fan-Out N', yLabel: 'Slow Req %',
          xLabels: ns.map((n) => 'N=' + n),
          series: [
            { name: 'Unhedged', values: ns.map((n) => round(slowPct(n, tp), 1)), color: PASTEL.blushStrong },
            { name: 'Hedged (p²)', values: ns.map((n) => round(slowPct(n, tp * tp), 2)), color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Slow Req Chance', value: fmt(curSlow, 1) + '%' },
          { label: 'Est. Fanout p99', value: fmt(p99Ms, 0) + ' ms' },
          { label: 'Tail Amplif.', value: fmt(curSlow / Math.max(0.1, Number(p.tailPct)), 1) + '×' },
          { label: 'Hedging', value: p.hedged ? 'Active' : 'Off' },
        ],
        trace: [
          `Single node slow chance = ${p.tailPct}% | Effective with hedging = ${fmt(effTp * 100, 3)}%`,
          `At N=${p.fanout} parallel calls, probability ≥1 slow = ${fmt(curSlow, 2)}%`,
        ],
      };
    },
  }),

  // 21: scientific-computing-workflows
  defineLab({
    labId: 'scientific-computing-workflows',
    algoId: 'sci-rk4-ode-integrator',
    algoTitle: 'Runge-Kutta 4 (RK4) Damped Oscillator ODE Solver',
    icon: 'orbit', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(N) 4-slope steps',
    formula: 'y_{n+1} = y_n + (h/6)(k1 + 2k2 + 2k3 + k4) | x¨ + 2ζωx˙ + ω²x = 0',
    plainSummary: 'Solves a damped physical spring-mass differential equation comparing 4th-order RK4 accuracy against Euler.',
    pseudocode: 'for step in range(N):\n  k1 = f(y); k2 = f(y + h/2*k1)\n  k3 = f(y + h/2*k2); k4 = f(y + h*k3)\n  y += (h/6)*(k1 + 2*k2 + 2*k3 + k4)',
    flow: ['Initial State', 'k1–k4 Slopes', 'RK4 Step', 'Euler Diff', 'Energy Drift'],
    methods: [
      'Integrate position x(t) and velocity v(t) across fixed step size h.',
      'Compare energy conservation of 4th-order RK4 vs 1st-order forward Euler.',
      'Inspect underdamped ringing vs critically damped settling.',
    ],
    tips: [
      'Forward Euler injects artificial energy into oscillators and blows up at larger step sizes.',
      'Critically damping (ζ = 1.0) reaches target fastest with zero overshoot.',
      'Shrink step size h whenever stiffness ratio ω·h exceeds 1.5.',
    ],
    params: [
      { key: 'zeta', label: 'Damping Ratio ζ', type: 'range', min: 0.05, max: 1.5, step: 0.05, value: 0.25 },
      { key: 'omega', label: 'Frequency ω (rad/s)', type: 'range', min: 1.0, max: 5.0, step: 0.25, value: 2.5 },
      { key: 'h', label: 'Step Size h (s)', type: 'range', min: 0.05, max: 0.35, step: 0.05, value: 0.15, adv: true },
    ],
    presets: {
      basic: { label: 'Underdamped Ring', values: { zeta: 0.15, omega: 2.5, h: 0.1 } },
      advanced: { label: 'Critical Damp', values: { zeta: 1.0, omega: 2.5, h: 0.1 } },
      stress: { label: 'Coarse Euler Drift', values: { zeta: 0.1, omega: 3.5, h: 0.25 } },
    },
    run(p) {
      const z = Number(p.zeta), w = Number(p.omega), h = Number(p.h);
      const deriv = (x, v) => [v, -2 * z * w * v - w * w * x];
      let x = 1.0, v = 0, xe = 1.0, ve = 0;
      const rk = [], eu = [], labels = [];
      for (let i = 0; i < 28; i++) {
        rk.push(round(x, 3)); eu.push(round(clamp(xe, -3, 3), 3)); labels.push(fmt(i * h, 1) + 's');
        const [k1x, k1v] = deriv(x, v);
        const [k2x, k2v] = deriv(x + 0.5 * h * k1x, v + 0.5 * h * k1v);
        const [k3x, k3v] = deriv(x + 0.5 * h * k2x, v + 0.5 * h * k2v);
        const [k4x, k4v] = deriv(x + h * k3x, v + h * k3v);
        x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
        v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        const [ex, ev] = deriv(xe, ve);
        xe += h * ex; ve += h * ev;
      }
      const err = Math.max(...rk.map((val, i) => Math.abs(val - eu[i])));
      return {
        svg: lineChart({
          title: 'Damped Oscillator: RK4 vs Forward Euler', xLabel: 'Time (s)', yLabel: 'Position x(t)',
          xLabels: labels,
          series: [
            { name: 'RK4 (4th order)', values: rk, color: PASTEL.primary },
            { name: 'Euler (1st order)', values: eu, color: PASTEL.peachStrong },
          ],
        }),
        metrics: [
          { label: 'Regime', value: z < 1 ? 'Underdamped' : z === 1 ? 'Critical' : 'Overdamped' },
          { label: 'Max RK4-Euler Δ', value: fmt(err, 3) },
          { label: 'Stiffness ω·h', value: fmt(w * h, 2) },
          { label: 'Final x(T)', value: fmt(x, 3) },
        ],
        trace: [`ω=${w}, ζ=${z}, h=${h} -> ω·h=${fmt(w * h, 2)}`, `Peak Euler divergence vs RK4 = ${fmt(err, 3)}`],
      };
    },
  }),

  // 22: zero-trust-supply-chain
  defineLab({
    labId: 'zero-trust-supply-chain',
    algoId: 'supplychain-merkle-sig-verify',
    algoTitle: 'SLSA Supply-Chain Merkle Tree & Signature Verification Gate',
    icon: 'shield', accent: 'sky', vizType: 'stateDiagram',
    complexity: 'O(log N) Merkle proof',
    formula: 'root = H(H(artifact ∥ sbom) ∥ H(prov ∥ sig)) | tamper ⇒ root ≠ trusted',
    plainSummary: 'Simulates cryptographic artifact signing, SBOM attestation, and tamper detection via Merkle root mismatch.',
    pseudocode: 'h_art = sha256(image_bytes)\nh_sbom = sha256(sbom_json)\nroot = sha256(h_art + h_sbom + provenance)\nallow_deploy = (root == cosign_verified_root)',
    flow: ['Build SHA', 'SBOM JSON', 'SLSA Prov', 'Cosign Sig', 'Admission Gate'],
    methods: [
      'Hash artifact layers, SBOM, and build provenance into a single deterministic digest tree.',
      'Inject optional tampering into any stage and watch the Merkle root invalidate downstream.',
      'Block deployment automatically when Cosign verification fails.',
    ],
    tips: [
      'Pin base container images by immutable sha256 digest rather than mutable :latest tags.',
      'Store provenance attestations in an append-only transparency log (Rekor).',
      'Require signed SBOMs before admitting any third-party MCP or agent dependency.',
    ],
    params: [
      { key: 'tamper', label: 'Simulate Tamper Target', type: 'select', value: 'none', options: [['none', 'Clean Signed Build'], ['artifact', 'Artifact Byte Flip'], ['sbom', 'SBOM Dependency Edit'], ['prov', 'Unsigned Provenance']] },
      { key: 'slsaLevel', label: 'Required SLSA Level', type: 'range', min: 1, max: 3, step: 1, value: 3 },
      { key: 'rekorCheck', label: 'Verify Rekor Log', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Verified L3', values: { tamper: 'none', slsaLevel: 3, rekorCheck: true } },
      advanced: { label: 'SBOM Drift', values: { tamper: 'sbom', slsaLevel: 2, rekorCheck: true } },
      stress: { label: 'Tampered Image', values: { tamper: 'artifact', slsaLevel: 3, rekorCheck: true } },
    },
    run(p) {
      const clean = p.tamper === 'none';
      const states = [
        { name: 'Artifact', sub: p.tamper === 'artifact' ? 'MISMATCH' : 'sha256 OK', edge: 'hash' },
        { name: 'SBOM', sub: p.tamper === 'sbom' ? 'MISMATCH' : 'CycloneDX', edge: 'attest' },
        { name: 'SLSA L' + p.slsaLevel, sub: p.tamper === 'prov' ? 'UNSIGNED' : 'verified', edge: 'cosign' },
        { name: 'Rekor', sub: p.rekorCheck ? 'logged' : 'skipped', edge: 'policy' },
        { name: clean ? 'ALLOW' : 'DENY', sub: clean ? 'admitted' : 'blocked' },
      ];
      const activeIdx = p.tamper === 'artifact' ? 0 : p.tamper === 'sbom' ? 1 : p.tamper === 'prov' ? 2 : 4;
      const digest = clean ? '9f4a…c21e' : p.tamper === 'artifact' ? 'e710…44bb' : p.tamper === 'sbom' ? '3c88…90fa' : '0000…unsg';
      return {
        svg: stateDiagram({ title: `Supply-Chain Admission Gate (${clean ? 'PASS' : 'BLOCKED'})`, states, activeIndex: activeIdx }),
        metrics: [
          { label: 'Decision', value: clean ? 'ALLOW' : 'DENY' },
          { label: 'Merkle Root', value: digest },
          { label: 'SLSA Floor', value: 'Level ' + p.slsaLevel },
          { label: 'Tamper Node', value: p.tamper },
        ],
        trace: [
          `Expected trusted root = 9f4a…c21e`,
          `Observed computed root = ${digest}`,
          `Gate result: ${clean ? 'Signature valid — deploy permitted' : 'HASH MISMATCH — pod admission blocked'}`,
        ],
      };
    },
  }),

  // 23: systems-reliability-chaos
  defineLab({
    labId: 'systems-reliability-chaos',
    algoId: 'sre-montecarlo-error-budget',
    algoTitle: 'Monte-Carlo SRE Error-Budget Burn-Rate Simulator',
    icon: 'bolt', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(T · M) simulated hours',
    formula: 'budget = (1 − SLO) · window | burn_rate = observed_err / (1 − SLO)',
    plainSummary: 'Simulates 30-day error-budget consumption under random outages and recommends fast/slow burn alert thresholds.',
    pseudocode: 'budget = (1 - slo) * total_requests\nfor day in 1..30:\n  err = base_err + spike_noise(mttr, outage_prob)\n  remaining -= err',
    flow: ['SLO Target', 'Traffic Vol', 'Chaos Spikes', 'Burn Ratio', 'Page Alert'],
    methods: [
      'Translate monthly availability SLO (99.9%–99.99%) into an exact allowed error budget.',
      'Inject stochastic fault spikes using a deterministic seeded Monte-Carlo simulation.',
      'Track multi-window burn ratio and trigger feature freeze warnings.',
    ],
    tips: [
      'Alert on 14.4× burn rate over 1 hour (consumes 2% of 30-day budget in 60 min).',
      'Never alert on single raw error counts — tie every page directly to SLO budget impact.',
      'Reserve 20% of budget intentionally for controlled chaos game-days.',
    ],
    params: [
      { key: 'slo', label: 'SLO Target', type: 'select', value: 99.9, options: [[99.5, '99.5%'], [99.9, '99.9%'], [99.95, '99.95%'], [99.99, '99.99%']] },
      { key: 'errPct', label: 'Baseline Error (%)', type: 'range', min: 0.01, max: 0.4, step: 0.01, value: 0.06 },
      { key: 'outageProb', label: 'Spike Severity', type: 'range', min: 0, max: 10, step: 1, value: 3 },
      { key: 'seed', label: 'Scenario Seed', type: 'range', min: 1, max: 99, step: 1, value: 17, adv: true },
    ],
    presets: {
      basic: { label: 'Healthy 99.9%', values: { slo: 99.9, errPct: 0.04, outageProb: 2, seed: 17 } },
      advanced: { label: 'Tight 99.95%', values: { slo: 99.95, errPct: 0.04, outageProb: 4, seed: 29 } },
      stress: { label: 'Budget Burnout', values: { slo: 99.99, errPct: 0.08, outageProb: 8, seed: 42 } },
    },
    run(p) {
      const allowed = 100 - Number(p.slo);
      const rand = rng(Number(p.seed));
      let rem = 100;
      const days = [], remArr = [], burnArr = [];
      for (let d = 1; d <= 15; d++) {
        const spike = rand() < 0.25 ? rand() * Number(p.outageProb) * 0.06 : 0;
        const obsErr = Number(p.errPct) + spike;
        const burn = obsErr / allowed;
        rem = Math.max(0, rem - (burn * 100) / 30 * 2);
        days.push('D' + d * 2);
        remArr.push(round(rem, 1));
        burnArr.push(round(burn, 2));
      }
      const peakBurn = Math.max(...burnArr);
      return {
        svg: lineChart({
          title: '30-Day Error Budget Remaining (%)', xLabel: 'Day', yLabel: 'Budget Left %',
          xLabels: days,
          series: [{ name: 'Budget Left %', values: remArr, color: rem < 20 ? PASTEL.danger : PASTEL.mintStrong }],
          threshold: { value: 20, label: 'Freeze < 20%' },
        }),
        metrics: [
          { label: 'Allowed Min/Mo', value: fmt(allowed * 432, 1) + ' min' },
          { label: 'Budget Left', value: fmt(rem, 1) + '%' },
          { label: 'Peak Burn Ratio', value: fmt(peakBurn, 2) + '×' },
          { label: 'Alert State', value: peakBurn >= 14.4 ? 'PAGE' : peakBurn >= 3 ? 'TICKET' : 'OK' },
        ],
        trace: [
          `SLO ${p.slo}% allows ${fmt(allowed, 3)}% error (${fmt(allowed * 432, 1)} downtime min/30d)`,
          `Peak simulated burn ratio = ${fmt(peakBurn, 2)}× | Final budget = ${fmt(rem, 1)}%`,
        ],
      };
    },
  }),

  // 24: applied-rag-verification
  defineLab({
    labId: 'applied-rag-verification',
    algoId: 'rag-hybrid-bm25-rrf',
    algoTitle: 'Hybrid BM25 + Dense Vector Reciprocal Rank Fusion (RRF)',
    icon: 'nodes', accent: 'mint', vizType: 'barChart',
    complexity: 'O(D) rank fusion',
    formula: 'RRF(d) = w_b/(k + rank_bm25(d)) + w_v/(k + rank_vec(d)) | k = 60',
    plainSummary: 'Fuses exact keyword BM25 ranking with semantic vector similarity via Reciprocal Rank Fusion and shows citation order.',
    pseudocode: 'for doc in corpus:\n  score = w_bm25/(k + r_bm25[doc]) + w_vec/(k + r_vec[doc])\nreturn top_k sorted by RRF score',
    flow: ['User Query', 'BM25 Lexical', 'Dense Vector', 'RRF k=60', 'Cited Top-K'],
    methods: [
      'Rank candidate chunks independently by lexical BM25 rank and dense embedding cosine rank.',
      'Combine ranks using parameter k smoothing so outlier ranks never dominate.',
      'Measure citation precision and top-1 doc winner sensitivity.',
    ],
    tips: [
      'Use RRF constant k = 60 as a rock-solid default across mixed keyword + natural-language queries.',
      'Boost lexical weight when queries contain SKUs, error codes, or RFC numbers.',
      'Require every generated claim to cite at least one returned chunk ID.',
    ],
    params: [
      { key: 'k', label: 'RRF Constant k', type: 'range', min: 10, max: 120, step: 10, value: 60 },
      { key: 'wLex', label: 'Lexical BM25 Weight', type: 'range', min: 0, max: 2, step: 0.1, value: 1.0 },
      { key: 'wVec', label: 'Vector Semantic Weight', type: 'range', min: 0, max: 2, step: 0.1, value: 1.0 },
      { key: 'queryType', label: 'Query Profile', type: 'select', value: 'mixed', options: [['mixed', 'Mixed Intent'], ['code', 'Exact Error Code'], ['concept', 'Conceptual']], adv: true },
    ],
    presets: {
      basic: { label: 'Balanced RRF', values: { k: 60, wLex: 1.0, wVec: 1.0, queryType: 'mixed' } },
      advanced: { label: 'Exact RFC Lookup', values: { k: 30, wLex: 1.8, wVec: 0.6, queryType: 'code' } },
      stress: { label: 'Semantic Only', values: { k: 60, wLex: 0.2, wVec: 2.0, queryType: 'concept' } },
    },
    run(p) {
      const k = Number(p.k);
      const profiles = {
        mixed: [[1, 3], [4, 1], [2, 2], [3, 5], [5, 4]],
        code: [[1, 5], [5, 1], [2, 4], [3, 2], [4, 3]],
        concept: [[4, 2], [2, 1], [3, 3], [1, 5], [5, 4]],
      };
      const names = ['DocA RFC', 'DocB Guide', 'DocC FAQ', 'DocD Spec', 'DocE Blog'];
      const ranks = profiles[p.queryType] || profiles.mixed;
      const scored = names.map((nm, i) => {
        const [rb, rv] = ranks[i];
        const rrf = Number(p.wLex) / (k + rb) + Number(p.wVec) / (k + rv);
        return { label: nm, value: round(rrf * 1000, 2), rb, rv, color: PALETTE[i % PALETTE.length] };
      }).sort((a, b) => b.value - a.value);
      return {
        svg: barChart({ title: 'Fused RRF Score (×1000, higher wins top citation)', items: scored }),
        metrics: [
          { label: 'Top-1 Citation', value: scored[0].label },
          { label: 'Top-1 Score', value: fmt(scored[0].value, 2) },
          { label: 'Lex/Vec Ratio', value: `${p.wLex}:${p.wVec}` },
          { label: 'Smoothing k', value: String(k) },
        ],
        trace: scored.map((d, i) => `#${i + 1} ${d.label} | bm25=#${d.rb} vec=#${d.rv} -> RRF=${d.value}`),
      };
    },
  }),
];

/* === t03-anthropic.js === */
const TRACK_03_ANTHROPIC = [
  // 25: claude-code-devops-workflows
  defineLab({
    labId: 'claude-code-devops-workflows',
    algoId: 'claude-ci-dag-critical-path',
    algoTitle: 'CI/CD Pipeline DAG Critical-Path Scheduler',
    icon: 'bolt', accent: 'peach', vizType: 'timelineGantt',
    complexity: 'O(V + E) topological DP',
    formula: 'ES(v) = max_{u→v} EF(u) | EF(v) = ES(v) + dur(v) | Makespan = max EF',
    plainSummary: 'Computes earliest-start times and critical path across parallel CI build, test, lint, security, and deploy jobs.',
    pseudocode: 'for node in topo_order(dag):\n  es[node] = max(ef[pred] for pred in deps[node])\n  ef[node] = es[node] + dur[node]\ncritical = longest_path(es, ef)',
    flow: ['Git Push', 'Lint + Unit', 'Build Img', 'E2E + Scan', 'Deploy Gate'],
    methods: [
      'Run topological earliest-start / earliest-finish pass over the CI job dependency graph.',
      'Scale parallel runner concurrency and cache-hit speedup across stages.',
      'Highlight the critical-path job whose delay directly stretches total pipeline time.',
    ],
    tips: [
      'Run static lint and secret scanning parallel to compilation so fast failures return in seconds.',
      'Cache dependency layers keyed by lockfile hash to shrink build stages by 50–70%.',
      'Shard slow browser E2E suites only after they dominate the critical path.',
    ],
    params: [
      { key: 'buildMin', label: 'Container Build (min)', type: 'range', min: 1, max: 12, step: 1, value: 5 },
      { key: 'e2eMin', label: 'E2E Test Suite (min)', type: 'range', min: 2, max: 18, step: 1, value: 8 },
      { key: 'shards', label: 'E2E Parallel Shards', type: 'range', min: 1, max: 6, step: 1, value: 2 },
      { key: 'cacheHit', label: 'Layer Cache Hit', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Unsharded CI', values: { buildMin: 6, e2eMin: 10, shards: 1, cacheHit: false } },
      advanced: { label: 'Cached 3-Shard', values: { buildMin: 5, e2eMin: 9, shards: 3, cacheHit: true } },
      stress: { label: 'Heavy Monorepo', values: { buildMin: 11, e2eMin: 16, shards: 4, cacheHit: false } },
    },
    run(p) {
      const cacheMult = p.cacheHit ? 0.55 : 1.0;
      const lint = 1.5;
      const unit = 3.0 * cacheMult;
      const build = Number(p.buildMin) * cacheMult;
      const e2e = round(Number(p.e2eMin) / Number(p.shards) + 0.6, 1);
      const scan = 2.5;
      const buildEnd = Math.max(lint, 0) + build;
      const deployStart = Math.max(buildEnd + e2e, buildEnd + scan, unit);
      const deploy = 1.5;
      const total = round(deployStart + deploy, 1);
      const lanes = [
        { label: 'Lint & Checks', start: 0, len: lint, color: PASTEL.mintStrong },
        { label: 'Unit Tests', start: 0, len: round(unit, 1), color: PASTEL.skyStrong },
        { label: 'Docker Build', start: lint, len: round(build, 1), color: PASTEL.peachStrong },
        { label: `E2E (${p.shards}× shard)`, start: round(buildEnd, 1), len: e2e, color: PASTEL.primary },
        { label: 'Sec Scan', start: round(buildEnd, 1), len: scan, color: PASTEL.blushStrong },
        { label: 'Deploy Rollout', start: round(deployStart, 1), len: deploy, color: PASTEL.mintStrong },
      ];
      return {
        svg: timelineGantt({ title: `CI/CD Critical Path (Total = ${total} min)`, lanes, total: Math.ceil(total + 1), unit: 'm' }),
        metrics: [
          { label: 'Total Makespan', value: fmt(total, 1) + ' min' },
          { label: 'Build Stage', value: fmt(build, 1) + ' min' },
          { label: 'Sharded E2E', value: fmt(e2e, 1) + ' min' },
          { label: 'Bottleneck', value: e2e >= scan ? 'E2E Suite' : 'Sec Scan' },
        ],
        trace: lanes.map((l) => `${l.label}: ${fmt(l.start, 1)}m → ${fmt(l.start + l.len, 1)}m`),
      };
    },
  }),

  // 26: mcp-server-engineering
  defineLab({
    labId: 'mcp-server-engineering',
    algoId: 'mcp-jsonrpc-tool-router',
    algoTitle: 'MCP JSON-RPC 2.0 Tool-Routing & Schema Validation Simulator',
    icon: 'nodes', accent: 'sky', vizType: 'seqDiagram',
    complexity: 'O(P) schema keys',
    formula: 'valid = required ⊆ args ∧ types_match(args, schema) ∧ authz(tool)',
    plainSummary: 'Traces Model Context Protocol JSON-RPC handshake, schema validation, permission gates, and structured tool responses.',
    pseudocode: 'send initialize -> capabilities\nsend tools/list -> schemas\nsend tools/call(name, args)\n  validate(args, schema) -> run handler -> return content[]',
    flow: ['MCP Host', 'JSON-RPC', 'Schema Gate', 'Tool Exec', 'Result Block'],
    methods: [
      'Execute initialize → tools/list → tools/call JSON-RPC round-trips.',
      'Validate argument types and required fields before touching downstream backends.',
      'Return standard JSON-RPC error codes (-32602 Invalid Params, -32001 Denied) on failure.',
    ],
    tips: [
      'Keep tool descriptions tight and unambiguous — vague schemas trigger hallucinated arguments.',
      'Mark read-only vs destructive tools explicitly so hosts can auto-approve reads safely.',
      'Never log raw secret headers inside JSON-RPC debug traces.',
    ],
    params: [
      { key: 'tool', label: 'Target MCP Tool', type: 'select', value: 'query_db', options: [['query_db', 'query_db (read)'], ['fetch_doc', 'fetch_doc (read)'], ['delete_row', 'delete_row (write)']] },
      { key: 'schemaOk', label: 'Valid JSON-Schema Args', type: 'toggle', value: true },
      { key: 'approved', label: 'Owner Approval Granted', type: 'toggle', value: true },
      { key: 'latencyMs', label: 'Tool Exec Latency (ms)', type: 'range', min: 15, max: 600, step: 15, value: 90, adv: true },
    ],
    presets: {
      basic: { label: 'Read OK', values: { tool: 'query_db', schemaOk: true, approved: true, latencyMs: 60 } },
      advanced: { label: 'Bad Params -32602', values: { tool: 'fetch_doc', schemaOk: false, approved: true, latencyMs: 45 } },
      stress: { label: 'Write Needs Auth', values: { tool: 'delete_row', schemaOk: true, approved: false, latencyMs: 120 } },
    },
    run(p) {
      const isWrite = p.tool === 'delete_row';
      const outcome = !p.schemaOk ? 'ERROR -32602' : isWrite && !p.approved ? 'DENIED -32001' : 'OK 200';
      const steps = [
        { from: 0, to: 1, label: 'initialize (v2025)' },
        { from: 1, to: 0, label: 'capabilities + tools' },
        { from: 0, to: 1, label: `tools/call ${p.tool}` },
        { from: 1, to: 2, label: p.schemaOk ? 'schema valid' : 'schema FAIL (-32602)', color: p.schemaOk ? PASTEL.mintStrong : PASTEL.danger },
      ];
      if (p.schemaOk && (!isWrite || p.approved)) {
        steps.push({ from: 2, to: 1, label: `exec ${p.latencyMs}ms ok`, color: PASTEL.mintStrong });
        steps.push({ from: 1, to: 0, label: 'result.content[]' });
      } else {
        steps.push({ from: 2, to: 0, label: outcome, color: PASTEL.danger });
      }
      return {
        svg: seqDiagram({ title: `MCP JSON-RPC Handshake (${outcome})`, actors: ['MCP Client', 'MCP Server', 'Policy/Schema'], steps }),
        metrics: [
          { label: 'Outcome', value: outcome },
          { label: 'Tool Risk', value: isWrite ? 'Write' : 'Read-Only' },
          { label: 'Round Trips', value: p.schemaOk && (!isWrite || p.approved) ? '3' : '2' },
          { label: 'Total RTT', value: (Number(p.latencyMs) + 32) + ' ms' },
        ],
        trace: steps.map((s, i) => `${i + 1}. ${s.label}`),
      };
    },
  }),

  // 27: anthropic-agent-skills
  defineLab({
    labId: 'anthropic-agent-skills',
    algoId: 'claude-prompt-cache-optimizer',
    algoTitle: 'Prompt-Cache Hit Ratio & Token-Budget Cost Optimizer',
    icon: 'layers', accent: 'lemon', vizType: 'barChart',
    complexity: 'O(1) per-turn accounting',
    formula: 'eff_tokens = uncached + 0.1·cache_read + 1.25·cache_write',
    plainSummary: 'Computes effective token cost savings when prefix-caching static system prompts, skills, and tool schemas.',
    pseudocode: 'if turn == 1:\n  cost = prefix * 1.25 + dynamic * 1.0\nelse:\n  cost = prefix * 0.10 + dynamic * 1.0\nsavings = 1 - total_cached / total_uncached',
    flow: ['System Prefix', 'Skill Docs', 'Cache Breakpt', 'Turn Delta', 'Net Savings'],
    methods: [
      'Separate immutable prefix tokens (system instructions + skill definitions) from per-turn input.',
      'Apply 1.25× write overhead on turn 1 and 0.10× read discount across subsequent hits.',
      'Calculate break-even turn count where prefix caching outperforms uncached prompts.',
    ],
    tips: [
      'Never embed live timestamps or random UUIDs inside the cached system prefix.',
      'Order prompt blocks from least-frequently changed (tools → skills) to most-volatile (user input).',
      'Group multi-step tool loops inside the 5-minute TTL window to stay warm.',
    ],
    params: [
      { key: 'prefixTok', label: 'Static Prefix Tokens', type: 'range', min: 1000, max: 16000, step: 1000, value: 8000 },
      { key: 'turnTok', label: 'Dynamic Tokens / Turn', type: 'range', min: 200, max: 3000, step: 200, value: 800 },
      { key: 'turns', label: 'Turns in Session', type: 'range', min: 1, max: 20, step: 1, value: 8 },
      { key: 'hitPct', label: 'Cache Hit Ratio (%)', type: 'range', min: 0, max: 100, step: 10, value: 90, adv: true },
    ],
    presets: {
      basic: { label: 'Short Chat', values: { prefixTok: 2000, turnTok: 600, turns: 2, hitPct: 50 } },
      advanced: { label: 'Agent Loop', values: { prefixTok: 10000, turnTok: 800, turns: 12, hitPct: 90 } },
      stress: { label: 'Cache Busting', values: { prefixTok: 12000, turnTok: 1200, turns: 10, hitPct: 10 } },
    },
    run(p) {
      const pre = Number(p.prefixTok), dyn = Number(p.turnTok), t = Number(p.turns);
      const hr = Number(p.hitPct) / 100;
      const uncached = t * (pre + dyn);
      const writeTok = (1 + (t - 1) * (1 - hr)) * pre * 1.25;
      const readTok = (t - 1) * hr * pre * 0.10;
      const dynTok = t * dyn;
      const cachedEff = writeTok + readTok + dynTok;
      const savePct = ((uncached - cachedEff) / uncached) * 100;
      return {
        svg: barChart({
          title: 'Effective Billed Token Equivalents (Lower is Better)',
          items: [
            { label: 'No Cache', value: Math.round(uncached), color: PASTEL.peachStrong },
            { label: 'Cache Write', value: Math.round(writeTok), color: PASTEL.lemonStrong },
            { label: 'Cache Read', value: Math.round(readTok), color: PASTEL.mintStrong },
            { label: 'Total Cached', value: Math.round(cachedEff), color: PASTEL.primary },
          ],
        }),
        metrics: [
          { label: 'Net Savings', value: fmt(savePct, 1) + '%' },
          { label: 'Uncached Eq', value: fmt(uncached / 1000, 1) + 'k' },
          { label: 'Cached Eq', value: fmt(cachedEff / 1000, 1) + 'k' },
          { label: 'Break-Even', value: 'Turn 2' },
        ],
        trace: [
          `${t} turns × (${pre} static + ${dyn} dynamic) = ${fmt(uncached, 0)} uncached eq`,
          `With ${p.hitPct}% hit ratio: write=${fmt(writeTok, 0)}, read=${fmt(readTok, 0)}, dyn=${fmt(dynTok, 0)}`,
        ],
      };
    },
  }),

  // 28: mcp-python-sdk-lab
  defineLab({
    labId: 'mcp-python-sdk-lab',
    algoId: 'mcp-python-asyncio-semaphore',
    algoTitle: 'Asyncio Bounded Concurrency & Backpressure Queue Simulator',
    icon: 'chip', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(N / C) wave drain',
    formula: 'waves = ceil(N / semaphore_limit) | throughput = min(N, C) / avg_sec',
    plainSummary: 'Shows how an asyncio.Semaphore bounds concurrent MCP tool calls to prevent event-loop saturation and 429 storms.',
    pseudocode: 'sem = asyncio.Semaphore(limit)\nasync def run(task):\n  async with sem:\n    return await call_backend(task)',
    flow: ['Task Burst', 'Semaphore C', 'Async Pool', 'Timeout Cut', 'Drain Curve'],
    methods: [
      'Schedule incoming async tool calls through a fixed-size concurrency semaphore.',
      'Model backend slowdown contention when too many coroutines run simultaneously.',
      'Compare total drain duration across semaphore pool limits.',
    ],
    tips: [
      'Wrap every awaited external MCP call in asyncio.wait_for(..., timeout=...) to free slots.',
      'Keep concurrency limits modest (4–16) against single-tenant APIs.',
      'Use anyio TaskGroups for clean structured cancellation on parent errors.',
    ],
    params: [
      { key: 'tasks', label: 'Pending Tool Tasks', type: 'range', min: 10, max: 120, step: 10, value: 50 },
      { key: 'semLimit', label: 'Semaphore Limit (C)', type: 'range', min: 1, max: 24, step: 1, value: 8 },
      { key: 'taskMs', label: 'Base Task Time (ms)', type: 'range', min: 50, max: 500, step: 25, value: 150 },
    ],
    presets: {
      basic: { label: 'Gentle Pool (4)', values: { tasks: 40, semLimit: 4, taskMs: 150 } },
      advanced: { label: 'Sweet Spot (8)', values: { tasks: 60, semLimit: 8, taskMs: 150 } },
      stress: { label: 'Over-Subscribed', values: { tasks: 100, semLimit: 24, taskMs: 200 } },
    },
    run(p) {
      const n = Number(p.tasks), base = Number(p.taskMs);
      const calcMs = (c) => {
        const contention = c > 10 ? 1 + (c - 10) * 0.08 : 1;
        return Math.ceil(n / c) * base * contention;
      };
      const cs = [1, 2, 4, 6, 8, 12, 16, 20, 24];
      const curMs = calcMs(Number(p.semLimit));
      return {
        svg: lineChart({
          title: 'Total Batch Drain Time vs Semaphore Limit', xLabel: 'Concurrency Limit', yLabel: 'Total ms',
          xLabels: cs.map((c) => 'C=' + c),
          series: [{ name: 'Drain Time (ms)', values: cs.map((c) => round(calcMs(c), 0)), color: PASTEL.primary }],
        }),
        metrics: [
          { label: 'Current Drain', value: fmt(curMs / 1000, 2) + ' s' },
          { label: 'Waves Needed', value: String(Math.ceil(n / Number(p.semLimit))) },
          { label: 'Optimal C*', value: 'C=10' },
          { label: 'Throughput', value: fmt(n / (curMs / 1000), 1) + ' req/s' },
        ],
        trace: [
          `${n} tasks at C=${p.semLimit} execute in ${Math.ceil(n / Number(p.semLimit))} waves`,
          `Contention penalty ${Number(p.semLimit) > 10 ? 'ACTIVE above C=10' : 'NONE (linear scaling)'}`,
        ],
      };
    },
  }),

  // 29: mcp-typescript-sdk-lab
  defineLab({
    labId: 'mcp-typescript-sdk-lab',
    algoId: 'mcp-ts-transport-sse-bench',
    algoTitle: 'MCP Transport Framer: stdio vs SSE vs Streamable HTTP',
    icon: 'wave', accent: 'sky', vizType: 'barChart',
    complexity: 'O(M) message framing',
    formula: 'overhead_ms = connect + header_bytes/bw + framing_jitter',
    plainSummary: 'Compares per-message framing overhead and startup latency across MCP stdio pipes, SSE, and Streamable HTTP.',
    pseudocode: 'for transport in [stdio, sse, streamable_http]:\n  total_ms = handshake + n_msgs * (payload_ms + framing_ms)',
    flow: ['TS Client', 'Transport', 'Frame Parse', 'Handler', 'Stream Ack'],
    methods: [
      'Factor one-time connection/TLS setup alongside per-message framing overhead.',
      'Scale message count and JSON payload size to compare total session latency.',
      'Recommend best transport for local CLI vs multi-tenant remote cloud servers.',
    ],
    tips: [
      'Use stdio only for trusted local child processes; never expose unauthenticated pipes.',
      'Streamable HTTP supports stateless horizontal autoscaling behind standard load balancers.',
      'Enable gzip compression only when payloads exceed ~1.5 KB.',
    ],
    params: [
      { key: 'msgs', label: 'Messages / Session', type: 'range', min: 5, max: 200, step: 5, value: 40 },
      { key: 'payloadKb', label: 'Avg Payload (KB)', type: 'range', min: 1, max: 64, step: 1, value: 8 },
      { key: 'tlsWarm', label: 'Keep-Alive TLS Pool', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Quick CLI Call', values: { msgs: 10, payloadKb: 2, tlsWarm: true } },
      advanced: { label: 'Agent Session', values: { msgs: 60, payloadKb: 10, tlsWarm: true } },
      stress: { label: 'Large Cold HTTP', values: { msgs: 120, payloadKb: 32, tlsWarm: false } },
    },
    run(p) {
      const m = Number(p.msgs), kb = Number(p.payloadKb);
      const cold = p.tlsWarm ? 0 : 120;
      const stdio = 12 + m * (0.4 + kb * 0.08);
      const sse = 85 + cold + m * (1.8 + kb * 0.25);
      const shttp = 50 + cold + m * (1.3 + kb * 0.20);
      const items = [
        { label: 'stdio pipe', value: round(stdio, 0), color: PASTEL.mintStrong },
        { label: 'Stream HTTP', value: round(shttp, 0), color: PASTEL.primary },
        { label: 'Legacy SSE', value: round(sse, 0), color: PASTEL.peachStrong },
      ];
      return {
        svg: barChart({ title: `Total Session Latency for ${m} Messages (ms)`, items, unit: ' ms' }),
        metrics: [
          { label: 'Fastest', value: 'stdio' },
          { label: 'Best Remote', value: 'Stream HTTP' },
          { label: 'Total Volume', value: fmt((m * kb) / 1024, 2) + ' MB' },
          { label: 'TLS Mode', value: p.tlsWarm ? 'Pooled' : 'Cold' },
        ],
        trace: items.map((x) => `${x.label}: ${x.value} ms total (${fmt(x.value / m, 2)} ms/msg)`),
      };
    },
  }),

  // 30: anthropic-cookbooks-lab
  defineLab({
    labId: 'anthropic-cookbooks-lab',
    algoId: 'cookbook-chunk-overlap-recall',
    algoTitle: 'Document Chunk-Size & Sliding-Window Overlap Recall Lab',
    icon: 'cube', accent: 'lilac', vizType: 'tokenRibbon',
    complexity: 'O(N / stride) windows',
    formula: 'stride = chunk_size · (1 − overlap) | chunks = ceil((L − overlap·C) / stride)',
    plainSummary: 'Visualizes sliding-window chunks and estimates boundary-split recall loss vs index storage multiplier.',
    pseudocode: 'stride = max(1, floor(chunk * (1 - overlap)))\nfor i = 0..L step stride:\n  emit doc[i : i + chunk]',
    flow: ['Source Doc', 'Chunk Size', 'Overlap %', 'Boundary Split', 'Index Cost'],
    methods: [
      'Slice a reference document length into overlapping fixed token windows.',
      'Calculate boundary-answer loss probability vs total duplicated index storage.',
      'Inspect colored token-window overlap directly on the ribbon visualization.',
    ],
    tips: [
      'Start at 400–600 tokens with 15% overlap for mixed prose and code docs.',
      'Split on Markdown headings and function boundaries before falling back to token slices.',
      'Watch storage bloat above 35% overlap — diminishing recall returns set in fast.',
    ],
    params: [
      { key: 'docTok', label: 'Document Length (tokens)', type: 'range', min: 1000, max: 12000, step: 500, value: 4000 },
      { key: 'chunk', label: 'Chunk Size (tokens)', type: 'range', min: 150, max: 1000, step: 50, value: 450 },
      { key: 'overlapPct', label: 'Overlap (%)', type: 'range', min: 0, max: 45, step: 5, value: 15 },
    ],
    presets: {
      basic: { label: 'Balanced 450/15%', values: { docTok: 4000, chunk: 450, overlapPct: 15 } },
      advanced: { label: 'Fine QA 250/25%', values: { docTok: 4000, chunk: 250, overlapPct: 25 } },
      stress: { label: 'Zero Overlap', values: { docTok: 6000, chunk: 800, overlapPct: 0 } },
    },
    run(p) {
      const L = Number(p.docTok), c = Number(p.chunk), ov = Number(p.overlapPct) / 100;
      const stride = Math.max(20, Math.round(c * (1 - ov)));
      const count = Math.ceil(Math.max(1, L - c) / stride) + 1;
      const bloat = (count * c) / L;
      const recall = clamp(70 + ov * 55 - Math.max(0, c - 400) * 0.025, 50, 99);
      const tokens = Array.from({ length: Math.min(18, count) }, (_, i) => ({
        text: `C${i + 1} [${i * stride}..]`,
      }));
      return {
        svg: tokenRibbon({ title: `Sliding Window Ribbon (${count} Chunks, Stride ${stride})`, tokens }),
        metrics: [
          { label: 'Chunk Count', value: String(count) },
          { label: 'Window Stride', value: stride + ' tok' },
          { label: 'Storage Mult', value: fmt(bloat, 2) + '×' },
          { label: 'Est. Recall', value: fmt(recall, 1) + '%' },
        ],
        trace: [
          `Stride = ${c} × (1 − ${fmt(ov, 2)}) = ${stride} tokens`,
          `Total indexed tokens = ${fmt(count * c, 0)} (${fmt(bloat, 2)}× raw document)`,
        ],
      };
    },
  }),

  // 31: anthropic-sdk-python-lab
  defineLab({
    labId: 'anthropic-sdk-python-lab',
    algoId: 'anthropic-circuit-breaker-fsm',
    algoTitle: 'Agentic Loop Bounded-Retry & Circuit-Breaker State Machine',
    icon: 'shield', accent: 'blush', vizType: 'stateDiagram',
    complexity: 'O(1) per failure event',
    formula: 'jitter_wait = min(cap, base · 2^attempt) · (0.5 + rand(0, 0.5))',
    plainSummary: 'Transitions between CLOSED, OPEN, and HALF-OPEN states while capping retries and jittered backoff.',
    pseudocode: 'if failures >= threshold: state = OPEN (cooldown)\nafter cooldown: state = HALF_OPEN (probe)\nif probe ok: state = CLOSED else OPEN',
    flow: ['CLOSED', 'Fail Count', 'OPEN Trip', 'Cooldown', 'HALF-OPEN'],
    methods: [
      'Track consecutive 429/529 transient errors against trip threshold.',
      'Calculate total bounded exponential backoff time before failing gracefully.',
      'Verify HALF-OPEN probe recovery keeps agent loops from runaway cost.',
    ],
    tips: [
      'Never retry 400 Invalid Request or 401 Auth errors — only 429/5xx transient responses.',
      'Add full jitter to prevent every worker from hammering the API simultaneously.',
      'Cap total agent retries at 3–4 attempts and surface a clear fallback state.',
    ],
    params: [
      { key: 'failures', label: 'Observed Consecutive Fails', type: 'range', min: 0, max: 8, step: 1, value: 3 },
      { key: 'tripAt', label: 'Trip Threshold', type: 'range', min: 2, max: 6, step: 1, value: 4 },
      { key: 'baseMs', label: 'Base Backoff (ms)', type: 'range', min: 100, max: 1000, step: 100, value: 400 },
      { key: 'probeOk', label: 'Half-Open Probe Succeeds', type: 'toggle', value: true, adv: true },
    ],
    presets: {
      basic: { label: 'Normal Closed', values: { failures: 1, tripAt: 4, baseMs: 300, probeOk: true } },
      advanced: { label: 'Tripped Open', values: { failures: 5, tripAt: 4, baseMs: 500, probeOk: false } },
      stress: { label: 'Half-Open Recover', values: { failures: 4, tripAt: 4, baseMs: 400, probeOk: true } },
    },
    run(p) {
      const f = Number(p.failures), tr = Number(p.tripAt);
      const isTripped = f >= tr;
      const stateIdx = !isTripped ? 0 : p.probeOk ? 3 : 2;
      const stateName = !isTripped ? 'CLOSED' : p.probeOk ? 'HALF-OPEN' : 'OPEN';
      let sumWait = 0;
      const trace = [];
      for (let i = 0; i < Math.min(f, 5); i++) {
        const w = Math.min(8000, Number(p.baseMs) * Math.pow(2, i));
        sumWait += w;
        trace.push(`Attempt ${i + 1} fail -> backoff ${w} ms (max cap 8000 ms)`);
      }
      if (!trace.length) trace.push('0 failures — circuit healthy in CLOSED state');
      const states = [
        { name: 'CLOSED', sub: 'normal', edge: 'fail++' },
        { name: 'RETRY', sub: 'backoff', edge: '>=thresh' },
        { name: 'OPEN', sub: 'fast-fail', edge: 'cooldown' },
        { name: 'HALF-OPEN', sub: '1 probe', edge: 'ok' },
        { name: 'RESET', sub: 'f=0' },
      ];
      return {
        svg: stateDiagram({ title: `Circuit Breaker FSM (State: ${stateName})`, states, activeIndex: stateIdx }),
        metrics: [
          { label: 'Current State', value: stateName },
          { label: 'Consec Fails', value: `${f}/${tr}` },
          { label: 'Total Backoff', value: fmt(sumWait / 1000, 2) + ' s' },
          { label: 'Next Call', value: stateName === 'OPEN' ? 'Reject Fast' : 'Allow' },
        ],
        trace,
      };
    },
  }),

  // 32: anthropic-sdk-ts-lab
  defineLab({
    labId: 'anthropic-sdk-ts-lab',
    algoId: 'ts-sse-stream-chunk-reassembly',
    algoTitle: 'SSE Streaming Token Frame & Flush-Interval Latency Model',
    icon: 'wave', accent: 'sky', vizType: 'lineChart',
    complexity: 'O(T) chunk events',
    formula: 'renders = tokens / batch_size | UI_smooth = (frames_ms ≤ 16.6 ms)',
    plainSummary: 'Shows how batching incoming Server-Sent Event (SSE) deltas protects 60 fps browser rendering without feeling laggy.',
    pseudocode: 'buffer += delta\nif time_since_flush >= flush_ms:\n  commit_dom(buffer); buffer = ""',
    flow: ['Token Stream', 'SSE Delta', 'Batch Buffer', 'rAF Flush', '60fps DOM'],
    methods: [
      'Compare raw per-token DOM commits vs buffered requestAnimationFrame flushes.',
      'Measure frame budget pressure against the 16.6 ms 60 fps ceiling.',
      'Balance perceived typing smoothness against CPU churn.',
    ],
    tips: [
      'Flush streaming Markdown on 33–50 ms intervals (~20–30 updates/sec) — indistinguishable from per-token.',
      'Never re-parse the entire Markdown document from scratch on every delta chunk.',
      'Always wire AbortController cleanup on component unmount to cancel stale streams.',
    ],
    params: [
      { key: 'tokPerSec', label: 'Model Speed (tok/s)', type: 'range', min: 20, max: 180, step: 10, value: 80 },
      { key: 'flushMs', label: 'UI Flush Interval (ms)', type: 'range', min: 8, max: 150, step: 8, value: 40 },
      { key: 'docTokens', label: 'Response Length (tok)', type: 'range', min: 100, max: 1000, step: 50, value: 400 },
    ],
    presets: {
      basic: { label: 'Smooth 40ms', values: { tokPerSec: 80, flushMs: 40, docTokens: 400 } },
      advanced: { label: 'Turbo 160 t/s', values: { tokPerSec: 160, flushMs: 48, docTokens: 600 } },
      stress: { label: 'Unbatched Churn', values: { tokPerSec: 140, flushMs: 8, docTokens: 800 } },
    },
    run(p) {
      const tps = Number(p.tokPerSec), len = Number(p.docTokens);
      const durSec = len / tps;
      const intervals = [8, 16, 32, 48, 64, 96, 128];
      const commits = (iv) => Math.max(1, Math.min(len, Math.ceil((durSec * 1000) / iv)));
      const curCommits = commits(Number(p.flushMs));
      return {
        svg: lineChart({
          title: 'DOM Re-Renders vs Flush Interval (ms)', xLabel: 'Flush Interval (ms)', yLabel: 'Renders',
          xLabels: intervals.map((x) => x + 'ms'),
          series: [{ name: 'DOM Commits', values: intervals.map(commits), color: PASTEL.skyStrong }],
          threshold: { value: 180, label: 'Low-churn zone' },
        }),
        metrics: [
          { label: 'DOM Commits', value: String(curCommits) },
          { label: 'Tokens / Flush', value: fmt(len / curCommits, 1) },
          { label: 'Stream Duration', value: fmt(durSec, 1) + ' s' },
          { label: 'CPU Efficiency', value: curCommits <= 180 ? 'Optimal' : 'Heavy' },
        ],
        trace: [
          `Generating ${len} tokens at ${tps} tok/s takes ${fmt(durSec, 2)}s`,
          `Batching at ${p.flushMs} ms cuts DOM commits from ${len} → ${curCommits}`,
        ],
      };
    },
  }),

  // 33: anthropic-evals-safety
  defineLab({
    labId: 'anthropic-evals-safety',
    algoId: 'eval-wilson-ci-pass-rate',
    algoTitle: 'Wilson Score Confidence Interval for Safety Eval Suites',
    icon: 'shield', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(N) sample sweep',
    formula: 'CI = (p + z²/2n ± z·√(p(1−p)/n + z²/4n²)) / (1 + z²/n)',
    plainSummary: 'Shows why 10/10 passing evals does not prove 100% safety — computes true 95% Wilson confidence bounds.',
    pseudocode: 'z = 1.96; p = passed / total\ncenter = (p + z^2/(2n)) / (1 + z^2/n)\nhalf = z * sqrt(p*(1-p)/n + z^2/(4n^2)) / (1 + z^2/n)',
    flow: ['Eval Cases', 'Grader Pass', 'Wilson Bound', 'Min CI Gate', 'Ship / Block'],
    methods: [
      'Calculate exact asymmetric Wilson lower and upper 95% bounds for pass ratio p.',
      'Contrast sample size n=10 vs n=100 vs n=500 uncertainty width.',
      'Verify whether the conservative lower bound clears release policy.',
    ],
    tips: [
      'Never ship a safety claim off 10 hand-picked examples — lower bound at 10/10 is only 72.2%.',
      'Pin grading prompts and judge model versions in git so regressions stay apples-to-apples.',
      'Use Wilson intervals instead of naive normal approximation whenever p > 0.90.',
    ],
    params: [
      { key: 'n', label: 'Eval Sample Size (n)', type: 'range', min: 10, max: 300, step: 10, value: 60 },
      { key: 'passPct', label: 'Observed Pass Ratio (%)', type: 'range', min: 60, max: 100, step: 1, value: 92 },
      { key: 'z', label: 'Confidence Level', type: 'select', value: 1.96, options: [[1.645, '90% CI'], [1.96, '95% CI'], [2.576, '99% CI']], adv: true },
    ],
    presets: {
      basic: { label: 'Tiny 10/10 Trap', values: { n: 10, passPct: 100, z: 1.96 } },
      advanced: { label: 'Solid n=100', values: { n: 100, passPct: 95, z: 1.96 } },
      stress: { label: 'Strict 99% CI', values: { n: 200, passPct: 92, z: 2.576 } },
    },
    run(p) {
      const z = Number(p.z), pp = Number(p.passPct) / 100;
      const wilson = (n, pr) => {
        const d = 1 + (z * z) / n;
        const c = (pr + (z * z) / (2 * n)) / d;
        const h = (z * Math.sqrt((pr * (1 - pr)) / n + (z * z) / (4 * n * n))) / d;
        return [clamp((c - h) * 100, 0, 100), clamp((c + h) * 100, 0, 100)];
      };
      const [lo, hi] = wilson(Number(p.n), pp);
      const ns = [10, 25, 50, 100, 150, 200, 300];
      return {
        svg: lineChart({
          title: '95% Wilson Lower vs Upper Pass Bounds', xLabel: 'Eval Size n', yLabel: 'Bound %',
          xLabels: ns.map((n) => 'n=' + n),
          series: [
            { name: 'Upper Bound', values: ns.map((n) => round(wilson(n, pp)[1], 1)), color: PASTEL.mintStrong },
            { name: 'Lower Bound', values: ns.map((n) => round(wilson(n, pp)[0], 1)), color: PASTEL.blushStrong },
          ],
          threshold: { value: 85, label: 'Release Floor 85%' },
        }),
        metrics: [
          { label: 'Observed', value: p.passPct + '%' },
          { label: 'Lower Bound', value: fmt(lo, 1) + '%' },
          { label: 'Upper Bound', value: fmt(hi, 1) + '%' },
          { label: 'CI Width', value: fmt(hi - lo, 1) + ' pts' },
        ],
        trace: [
          `At n=${p.n} and p=${p.passPct}%: true safety interval = [${fmt(lo, 1)}%, ${fmt(hi, 1)}%]`,
          `Release gate vs 85% floor: ${lo >= 85 ? 'PASS' : 'NEED MORE SAMPLES'}`,
        ],
      };
    },
  }),

  // 34: gitops-argocd-agent-delivery
  defineLab({
    labId: 'gitops-argocd-agent-delivery',
    algoId: 'argocd-drift-reconciler',
    algoTitle: 'GitOps Desired-vs-Live Manifest Drift Reconciler',
    icon: 'cube', accent: 'peach', vizType: 'barChart',
    complexity: 'O(K) resource hash diff',
    formula: 'drift = { r : sha256(desired[r]) ≠ sha256(live[r]) }',
    plainSummary: 'Compares desired Git manifest digests against live cluster state to plan automated sync and rollback actions.',
    pseudocode: 'for r in cluster_resources:\n  if hash(git[r]) != hash(live[r]):\n    mark OutOfSync -> apply(git[r]) if auto_sync',
    flow: ['Git Commit', 'Render YAML', 'Live Digest', 'Drift Diff', 'Auto Sync'],
    methods: [
      'Hash normalized resource manifests for Deployment, ConfigMap, HPA, Service, and Policy.',
      'Flag OutOfSync vs Synced vs Missing resources.',
      'Compute blast radius and reconcile duration under self-heal mode.',
    ],
    tips: [
      'Ignore volatile controller-managed fields (like status and generation) to stop flapping diffs.',
      'Use sync-waves so CRDs and ConfigMaps apply cleanly before dependent Deployments.',
      'Enable auto-prune only after dry-run confirming orphaned objects are safe to remove.',
    ],
    params: [
      { key: 'driftCount', label: 'Simulated Drifted Objects', type: 'range', min: 0, max: 5, step: 1, value: 2 },
      { key: 'autoHeal', label: 'Self-Heal Enabled', type: 'toggle', value: true },
      { key: 'syncWaves', label: 'Sync Waves', type: 'range', min: 1, max: 4, step: 1, value: 3, adv: true },
    ],
    presets: {
      basic: { label: 'All Synced', values: { driftCount: 0, autoHeal: true, syncWaves: 2 } },
      advanced: { label: '2 Drifts Auto-Fix', values: { driftCount: 2, autoHeal: true, syncWaves: 3 } },
      stress: { label: 'Manual Drift Alert', values: { driftCount: 5, autoHeal: false, syncWaves: 4 } },
    },
    run(p) {
      const res = ['Deploy', 'ConfigMap', 'HPA', 'Service', 'NetPolicy'];
      const d = Number(p.driftCount);
      const items = res.map((nm, i) => ({
        label: nm,
        value: i < d ? (p.autoHeal ? 50 : 100) : 10,
        color: i < d ? (p.autoHeal ? PASTEL.lemonStrong : PASTEL.danger) : PASTEL.mintStrong,
      }));
      const status = d === 0 ? 'Synced' : p.autoHeal ? 'Reconciling' : 'OutOfSync';
      return {
        svg: barChart({ title: `Resource Drift Status (${status})`, items, unit: 'Δ' }),
        metrics: [
          { label: 'Cluster Status', value: status },
          { label: 'Drifted Objs', value: `${d}/5` },
          { label: 'Sync Waves', value: String(p.syncWaves) },
          { label: 'Est. Heal', value: d === 0 ? '0 s' : (d * 8 + Number(p.syncWaves) * 5) + ' s' },
        ],
        trace: res.map((nm, i) => `${nm}: desired=${hashStr(nm).toString(16).slice(0, 6)} | ${i < d ? (p.autoHeal ? 'DRIFT -> AUTO-PATCH' : 'DRIFT -> ALERT') : 'MATCH'}`),
      };
    },
  }),
];

/* === t04-openai.js === */
const TRACK_04_OPENAI = [
  // 35: openai-agents-sdk-lab
  defineLab({
    labId: 'openai-agents-sdk-lab',
    algoId: 'openai-agent-handoff-graph',
    algoTitle: 'Multi-Agent Handoff Graph & Step-Budget Router',
    icon: 'nodes', accent: 'sky', vizType: 'stateDiagram',
    complexity: 'O(H) max handoffs',
    formula: 'stop = (resolved) ∨ (hops ≥ max_turns) ∨ (cycle_detected)',
    plainSummary: 'Traces triage-to-specialist agent handoffs while guarding against infinite routing loops and blown turn budgets.',
    pseudocode: 'seen = set()\nwhile hops < max_turns:\n  next = router(current, intent)\n  if next in seen: break CYCLE\n  seen.add(next); hops += 1',
    flow: ['Triage', 'Classifier', 'Specialist', 'Verify Guard', 'Final Answer'],
    methods: [
      'Route a multi-domain query across Triage, Billing, Technical, and Safety specialists.',
      'Track visited nodes to abort circular handoff loops immediately.',
      'Enforce strict max-turn budget before handing back to a human reviewer.',
    ],
    tips: [
      'Keep triage agent prompts under 300 tokens — only classify intent and emit handoff.',
      'Pass structured state objects across handoffs rather than dumping full raw transcripts.',
      'Always log loop-abort events with the last 3 visited node IDs.',
    ],
    params: [
      { key: 'maxTurns', label: 'Max Allowed Hops', type: 'range', min: 2, max: 8, step: 1, value: 5 },
      { key: 'complexity', label: 'Task Hop Count', type: 'range', min: 1, max: 6, step: 1, value: 3 },
      { key: 'cycleGuard', label: 'Cycle Detection On', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Simple 2-Hop', values: { maxTurns: 5, complexity: 2, cycleGuard: true } },
      advanced: { label: 'Deep 4-Hop', values: { maxTurns: 6, complexity: 4, cycleGuard: true } },
      stress: { label: 'Loop Hazard', values: { maxTurns: 4, complexity: 6, cycleGuard: false } },
    },
    run(p) {
      const hops = Number(p.complexity), max = Number(p.maxTurns);
      const hitCap = hops > max;
      const states = [
        { name: 'Triage', sub: 'router', edge: 'intent' },
        { name: 'Lookup', sub: 'RAG/DB', edge: 'data' },
        { name: 'Specialist', sub: 'domain', edge: 'draft' },
        { name: 'Verifier', sub: 'policy', edge: 'ok' },
        { name: hitCap ? 'ABORT' : 'Done', sub: hitCap ? 'max_turns' : 'final' },
      ];
      return {
        svg: stateDiagram({ title: `Agent Handoff Path (${hops}/${max} hops)`, states, activeIndex: Math.min(4, hops) }),
        metrics: [
          { label: 'Hops Used', value: `${Math.min(hops, max)}/${max}` },
          { label: 'Outcome', value: hitCap ? 'Budget Abort' : 'Resolved' },
          { label: 'Cycle Guard', value: p.cycleGuard ? 'Active' : 'OFF' },
          { label: 'Est. Latency', value: fmt(Math.min(hops, max) * 0.85, 2) + ' s' },
        ],
        trace: states.slice(0, Math.min(5, hops + 1)).map((s, i) => `Hop ${i + 1}: → ${s.name} (${s.sub})`),
      };
    },
  }),

  // 36: openai-codex-cli-workflows
  defineLab({
    labId: 'openai-codex-cli-workflows',
    algoId: 'codex-diff-patch-risk-scorer',
    algoTitle: 'Automated Code-Patch Diff Risk & Test-Coverage Scorer',
    icon: 'chip', accent: 'mint', vizType: 'barChart',
    complexity: 'O(F) changed files',
    formula: 'risk = (loc_churn / 100) · (1.8 − test_ratio) · dep_multiplier',
    plainSummary: 'Scores proposed CLI code diffs by churn size, touched critical paths, and accompanying test ratio.',
    pseudocode: 'risk = (churn / 100) * (1.8 - test_cov) * (touches_auth ? 1.8 : 1.0)\ngate = AUTO_OK if risk < 2.0 else REVIEW',
    flow: ['Git Diff', 'LOC Churn', 'Path Risk', 'Test Ratio', 'Merge Gate'],
    methods: [
      'Measure diff blast radius from lines changed and critical security path flags.',
      'Discount risk proportional to accompanying unit-test coverage.',
      'Route low-risk patches to fast checks and high-risk diffs to human review.',
    ],
    tips: [
      'Keep agent-generated PRs under ~250 lines changed for reliable automated verification.',
      'Always require at least one failing-then-passing regression test for bug fixes.',
      'Pin sandbox approvals strictly to non-destructive build/test commands.',
    ],
    params: [
      { key: 'loc', label: 'Lines Changed (LOC)', type: 'range', min: 20, max: 800, step: 20, value: 180 },
      { key: 'testPct', label: 'Test Coverage Added (%)', type: 'range', min: 0, max: 100, step: 5, value: 75 },
      { key: 'touchesAuth', label: 'Touches Auth / Billing', type: 'toggle', value: false },
    ],
    presets: {
      basic: { label: 'Small Safe Patch', values: { loc: 80, testPct: 90, touchesAuth: false } },
      advanced: { label: 'Feature PR', values: { loc: 260, testPct: 70, touchesAuth: false } },
      stress: { label: 'Unverified Auth', values: { loc: 520, testPct: 20, touchesAuth: true } },
    },
    run(p) {
      const churnScore = Number(p.loc) / 100;
      const testFactor = 1.8 - Number(p.testPct) / 100;
      const pathMult = p.touchesAuth ? 1.8 : 1.0;
      const risk = round(churnScore * testFactor * pathMult, 2);
      const items = [
        { label: 'Churn', value: round(churnScore, 2), color: PASTEL.skyStrong },
        { label: 'Test Gap', value: round(testFactor, 2), color: PASTEL.lemonStrong },
        { label: 'Path Mult', value: pathMult, color: p.touchesAuth ? PASTEL.danger : PASTEL.mintStrong },
        { label: 'Total Risk', value: risk, color: risk >= 4 ? PASTEL.danger : risk >= 2 ? PASTEL.peachStrong : PASTEL.mintStrong },
      ];
      return {
        svg: barChart({ title: 'PR Diff Risk Decomposition', items, threshold: { value: 2.0, label: 'Human review ≥ 2.0' } }),
        metrics: [
          { label: 'Risk Score', value: fmt(risk, 2) },
          { label: 'Review Gate', value: risk < 2 ? 'Fast Track' : risk < 4 ? 'Peer Review' : 'Deep Audit' },
          { label: 'Changed LOC', value: String(p.loc) },
          { label: 'Test Ratio', value: p.testPct + '%' },
        ],
        trace: [`(${fmt(churnScore, 2)}) × (${fmt(testFactor, 2)}) × (${pathMult}) = ${risk}`],
      };
    },
  }),

  // 37: openai-evals-benchmark
  defineLab({
    labId: 'openai-evals-benchmark',
    algoId: 'eval-pass-at-k-estimator',
    algoTitle: 'Unbiased Coding Eval pass@k Probability Estimator',
    icon: 'prism', accent: 'lilac', vizType: 'lineChart',
    complexity: 'O(k) exact combinatorics',
    formula: 'pass@k = 1 − C(n − c, k) / C(n, k)',
    plainSummary: 'Computes the exact unbiased chance at least 1 of k sampled completions passes unit tests.',
    pseudocode: 'prod = 1.0\nfor i in range(k):\n  prod *= (n - c - i) / (n - i)\npass_at_k = 1 - prod',
    flow: ['n Samples', 'Unit Tests', 'c Correct', 'C(n-c,k)', 'pass@k Curve'],
    methods: [
      'Avoid biased empirical approximations by multiplying exact falling factorial ratios.',
      'Sweep k from 1 up to sample budget n to inspect marginal retry value.',
      'Compare low-temperature pass@1 precision against diverse pass@10 exploration.',
    ],
    tips: [
      'High pass@10 with low pass@1 usually means prompt ambiguity or sampling temperature drift.',
      'Always publish n alongside pass@k so comparisons stay statistically honest.',
      'Run deterministic unit tests inside an isolated sandbox with memory/time caps.',
    ],
    params: [
      { key: 'n', label: 'Total Samples (n)', type: 'range', min: 10, max: 50, step: 5, value: 20 },
      { key: 'c', label: 'Passing Samples (c)', type: 'range', min: 1, max: 20, step: 1, value: 6 },
      { key: 'k', label: 'Target Attempts (k)', type: 'range', min: 1, max: 10, step: 1, value: 5 },
    ],
    presets: {
      basic: { label: 'Strong Solver', values: { n: 20, c: 12, k: 5 } },
      advanced: { label: 'Hard Bug Hunt', values: { n: 20, c: 4, k: 5 } },
      stress: { label: 'Rare Breakthrough', values: { n: 40, c: 2, k: 10 } },
    },
    run(p) {
      const n = Number(p.n), c = Math.min(n, Number(p.c)), k = Math.min(n, Number(p.k));
      const calc = (kk) => {
        if (n - c < kk) return 100;
        let prod = 1;
        for (let i = 0; i < kk; i++) prod *= (n - c - i) / (n - i);
        return (1 - prod) * 100;
      };
      const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x <= n);
      return {
        svg: lineChart({
          title: `Unbiased pass@k Curve (c=${c} of n=${n})`, xLabel: 'k samples', yLabel: 'pass@k (%)',
          xLabels: ks.map((x) => 'k=' + x),
          series: [{ name: 'pass@k %', values: ks.map((x) => round(calc(x), 1)), color: PASTEL.primary }],
        }),
        metrics: [
          { label: 'pass@1', value: fmt(calc(1), 1) + '%' },
          { label: `pass@${k}`, value: fmt(calc(k), 1) + '%' },
          { label: 'Base Ratio c/n', value: fmt((c / n) * 100, 1) + '%' },
          { label: 'Gain vs k=1', value: '+' + fmt(calc(k) - calc(1), 1) + ' pts' },
        ],
        trace: ks.slice(0, 6).map((x) => `pass@${x} = ${fmt(calc(x), 2)}%`),
      };
    },
  }),

  // 38: openai-realtime-voice
  defineLab({
    labId: 'openai-realtime-voice',
    algoId: 'realtime-pcm-chunk-buffer',
    algoTitle: 'Realtime Speech PCM Chunking & Jitter-Buffer Tradeoff',
    icon: 'wave', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(N) packet windows',
    formula: 'overhead_pct = hdr / (hdr + pcm_bytes) | latency = frame_ms + buf_ms',
    plainSummary: 'Balances WebSocket PCM audio frame size against header overhead, jitter underruns, and conversational latency.',
    pseudocode: 'bytes = sample_rate * 2 * (frame_ms / 1000)\noverhead = 14 / (14 + bytes)\nunderrun_risk = exp(-buffer_ms / jitter_ms)',
    flow: ['24kHz PCM', 'Chunk ms', 'WS Frame', 'Jitter Buf', 'Speaker Out'],
    methods: [
      'Compute raw 16-bit PCM payload size per frame at 24 kHz.',
      'Calculate framing overhead vs underrun probability across playback buffer depths.',
      'Find optimal frame duration for crisp bidirectional streaming.',
    ],
    tips: [
      'Use 20–40 ms PCM chunks for live speech-to-speech; bigger chunks make barge-in sluggish.',
      'Set initial playback jitter buffer to 2× measured p95 network jitter.',
      'Drop stale silence packets cleanly after interruption events.',
    ],
    params: [
      { key: 'frameMs', label: 'Audio Chunk Size (ms)', type: 'range', min: 10, max: 120, step: 10, value: 40 },
      { key: 'jitterMs', label: 'Network Jitter (ms)', type: 'range', min: 5, max: 80, step: 5, value: 22 },
      { key: 'bufFrames', label: 'Buffer Depth (frames)', type: 'range', min: 1, max: 6, step: 1, value: 2 },
    ],
    presets: {
      basic: { label: 'Ultra Low Lag', values: { frameMs: 20, jitterMs: 12, bufFrames: 2 } },
      advanced: { label: 'Balanced 40ms', values: { frameMs: 40, jitterMs: 22, bufFrames: 2 } },
      stress: { label: 'Jagged Mobile', values: { frameMs: 20, jitterMs: 55, bufFrames: 1 } },
    },
    run(p) {
      const f = Number(p.frameMs), j = Number(p.jitterMs), b = Number(p.bufFrames);
      const bufMs = f * b;
      const pcmBytes = 24000 * 2 * (f / 1000);
      const ohPct = (14 / (14 + pcmBytes)) * 100;
      const underrun = (bufMs) => Math.exp(-bufMs / Math.max(1, j)) * 100;
      const fs = [10, 20, 40, 60, 80, 100, 120];
      return {
        svg: lineChart({
          title: 'Underrun Risk % vs Chunk Size', xLabel: 'Chunk ms', yLabel: 'Underrun %',
          xLabels: fs.map((x) => x + 'ms'),
          series: [
            { name: 'Underrun %', values: fs.map((x) => round(underrun(x * b), 1)), color: PASTEL.blushStrong },
          ],
          threshold: { value: 5, label: 'Target < 5%' },
        }),
        metrics: [
          { label: 'Play Latency', value: (f + bufMs) + ' ms' },
          { label: 'Underrun Risk', value: fmt(underrun(bufMs), 1) + '%' },
          { label: 'Chunk Bytes', value: fmt(pcmBytes, 0) + ' B' },
          { label: 'Header OH', value: fmt(ohPct, 2) + '%' },
        ],
        trace: [`24kHz 16-bit PCM = ${pcmBytes} B per ${f}ms frame`, `Buffer depth = ${b} frames (${bufMs} ms) vs jitter ${j} ms`],
      };
    },
  }),

  // 39: openai-cookbook-studio
  defineLab({
    labId: 'openai-cookbook-studio',
    algoId: 'openai-nucleus-top-p-sampler',
    algoTitle: 'Temperature & Top-P Nucleus Sampling Explorer',
    icon: 'prism', accent: 'blush', vizType: 'barChart',
    complexity: 'O(V log V) sort + softmax',
    formula: 'p_i = exp(z_i / T) / Σ exp(z_j / T) | keep smallest set Σ p_i ≥ top_p',
    plainSummary: 'Applies temperature scaling and nucleus (Top-P) truncation to candidate next-token logits live.',
    pseudocode: 'probs = softmax(logits / max(0.05, temp))\nsort probs descending\nkeep tokens until cumulative_prob >= top_p',
    flow: ['Raw Logits', 'Divide by T', 'Softmax', 'Top-P Cut', 'Sample Next'],
    methods: [
      'Scale raw next-token logits by temperature T before applying softmax.',
      'Highlight kept nucleus tokens vs masked tail tokens beyond cumulative Top-P.',
      'Track Shannon entropy (bits) of the resulting token distribution.',
    ],
    tips: [
      'Set temperature = 0–0.2 for code, extraction, and strict tool-call JSON.',
      'Tune either temperature OR top_p at a time — changing both complicates eval tracking.',
      'Watch entropy jump sharply when temperature rises past 1.1.',
    ],
    params: [
      { key: 'temp', label: 'Temperature (T)', type: 'range', min: 0.1, max: 2.0, step: 0.1, value: 0.7 },
      { key: 'topP', label: 'Nucleus Top-P', type: 'range', min: 0.3, max: 1.0, step: 0.05, value: 0.9 },
    ],
    presets: {
      basic: { label: 'Deterministic T=0.2', values: { temp: 0.2, topP: 0.95 } },
      advanced: { label: 'Balanced T=0.8', values: { temp: 0.8, topP: 0.9 } },
      stress: { label: 'Wild T=1.8', values: { temp: 1.8, topP: 0.95 } },
    },
    run(p) {
      const vocab = ['paris', 'lyon', 'france', 'london', 'tokyo', 'rome'];
      const logits = [4.6, 3.3, 2.7, 2.1, 1.4, 0.8];
      const probs = softmax(logits.map((z) => z / Number(p.temp)));
      let cum = 0;
      const items = vocab.map((tok, i) => {
        const keep = cum < Number(p.topP) || i === 0;
        cum += probs[i];
        return { label: tok, value: round(probs[i] * 100, 1), keep, color: keep ? PASTEL.primary : PASTEL.line };
      });
      const ent = -probs.reduce((s, q) => s + (q > 1e-6 ? q * Math.log2(q) : 0), 0);
      return {
        svg: barChart({ title: 'Next-Token Probabilities (Indigo = Kept in Top-P)', items, unit: '%' }),
        metrics: [
          { label: 'Top-1 Token', value: items[0].label },
          { label: 'Top-1 Prob', value: items[0].value + '%' },
          { label: 'Kept Tokens', value: `${items.filter((x) => x.keep).length}/${vocab.length}` },
          { label: 'Entropy', value: fmt(ent, 2) + ' bits' },
        ],
        trace: items.map((x) => `${x.keep ? 'KEEP' : 'MASK'} '${x.label}': ${x.value}%`),
      };
    },
  }),

  // 40: openai-python-sdk-lab
  defineLab({
    labId: 'openai-python-sdk-lab',
    algoId: 'openai-batch-vs-sync-cost',
    algoTitle: 'Batch API vs Synchronous Queue Cost & SLA Optimizer',
    icon: 'layers', accent: 'mint', vizType: 'barChart',
    complexity: 'O(1) workload trade-off',
    formula: 'batch_cost = 0.5 · sync_cost | viable = (deadline_hr ≥ batch_window)',
    plainSummary: 'Compares throughput, latency deadline, and 50% asynchronous Batch API discount across workload profiles.',
    pseudocode: 'if workload_deadline >= 24h:\n  use Batch API (50% cost discount, high TPM)\nelse:\n  use Sync/Stream (low latency)',
    flow: ['Prompt Batch', 'Deadline Check', 'JSONL Pack', '50% Discount', 'Output Merge'],
    methods: [
      'Split workload traffic into real-time interactive vs deferrable offline eval/enrichment.',
      'Calculate blended unit cost index as offline batch share grows.',
      'Validate peak rate-limit headroom against synchronous TPM caps.',
    ],
    tips: [
      'Shift nightly embeddings, eval grading, and document tagging onto the 24h Batch API.',
      'Keep interactive user prompts on streaming sync endpoints with aggressive caching.',
      'Chunk batch JSONL files well under per-file size limits for faster retries.',
    ],
    params: [
      { key: 'totalJobs', label: 'Daily Requests (k)', type: 'range', min: 10, max: 500, step: 10, value: 120 },
      { key: 'batchPct', label: 'Deferrable to Batch (%)', type: 'range', min: 0, max: 100, step: 10, value: 60 },
      { key: 'unitUnits', label: 'Avg Tokens / Req', type: 'range', min: 200, max: 2000, step: 200, value: 800 },
    ],
    presets: {
      basic: { label: 'All Sync', values: { totalJobs: 100, batchPct: 0, unitUnits: 800 } },
      advanced: { label: 'Hybrid 70% Batch', values: { totalJobs: 200, batchPct: 70, unitUnits: 1000 } },
      stress: { label: 'Heavy 500k Nightly', values: { totalJobs: 500, batchPct: 90, unitUnits: 1200 } },
    },
    run(p) {
      const m = Number(p.totalJobs) * Number(p.unitUnits) / 1000;
      const bShare = Number(p.batchPct) / 100;
      const allSync = m * 1.0;
      const hybrid = m * (1 - bShare) * 1.0 + m * bShare * 0.5;
      const savePct = ((allSync - hybrid) / allSync) * 100;
      return {
        svg: barChart({
          title: 'Daily Compute-Unit Index (Batch = 50% Factor)',
          items: [
            { label: '100% Sync', value: round(allSync, 0), color: PASTEL.peachStrong },
            { label: 'Hybrid', value: round(hybrid, 0), color: PASTEL.mintStrong },
            { label: 'Saved Units', value: round(allSync - hybrid, 0), color: PASTEL.primary },
          ],
        }),
        metrics: [
          { label: 'Savings %', value: fmt(savePct, 1) + '%' },
          { label: 'Sync M-Tok', value: fmt(m * (1 - bShare), 1) + 'M' },
          { label: 'Batch M-Tok', value: fmt(m * bShare, 1) + 'M' },
          { label: 'Total Vol', value: fmt(m, 1) + 'M tok' },
        ],
        trace: [`Total daily volume = ${fmt(m, 1)}M tokens (${p.batchPct}% batched at 0.5× factor)`],
      };
    },
  }),

  // 41: openai-swarm-ergonomics
  defineLab({
    labId: 'openai-swarm-ergonomics',
    algoId: 'swarm-consensus-voter',
    algoTitle: 'Multi-Agent Weighted Majority Consensus Voter',
    icon: 'nodes', accent: 'lemon', vizType: 'barChart',
    complexity: 'O(A · C) weighted tally',
    formula: 'winner = argmax_c Σ_{a} w_a · I(vote_a = c) | margin = top1 − top2',
    plainSummary: 'Combines specialist agent votes with reliability weights and checks whether quorum margin passes safely.',
    pseudocode: 'tally = defaultdict(float)\nfor agent in swarm:\n  tally[agent.vote] += agent.weight\naccept if top1 / total >= quorum',
    flow: ['Parallel Agents', 'Votes', 'Weighting', 'Quorum Check', 'Consensus'],
    methods: [
      'Assign higher trust weights to verified retrieval/tool specialists than ungrounded critics.',
      'Aggregate votes across candidate answers A/B/C.',
      'Escalate ties or low-margin decisions cleanly to human review.',
    ],
    tips: [
      'Diversity of prompts/models matters more than running 5 clones of the exact same agent.',
      'Always use an odd number of unweighted voters or tie-break with a verifier agent.',
      'Require ≥60% weighted consensus for high-impact actions.',
    ],
    params: [
      { key: 'quorumPct', label: 'Required Quorum (%)', type: 'range', min: 50, max: 90, step: 5, value: 65 },
      { key: 'wSpec', label: 'Specialist Weight', type: 'range', min: 1, max: 5, step: 0.5, value: 3.0 },
      { key: 'agree', label: 'Critic Agrees With Spec', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Clear Quorum', values: { quorumPct: 60, wSpec: 3.0, agree: true } },
      advanced: { label: 'Split Verdict', values: { quorumPct: 65, wSpec: 2.0, agree: false } },
      stress: { label: 'Strict 85%', values: { quorumPct: 85, wSpec: 2.5, agree: false } },
    },
    run(p) {
      const ws = Number(p.wSpec);
      const optA = ws + (p.agree ? 2.0 : 0.0) + 1.0;
      const optB = p.agree ? 1.0 : 3.0;
      const optC = 0.8;
      const total = optA + optB + optC;
      const topPct = (Math.max(optA, optB) / total) * 100;
      const items = [
        { label: 'Option A', value: round((optA / total) * 100, 1), color: PASTEL.mintStrong },
        { label: 'Option B', value: round((optB / total) * 100, 1), color: PASTEL.peachStrong },
        { label: 'Option C', value: round((optC / total) * 100, 1), color: PASTEL.skyStrong },
      ];
      return {
        svg: barChart({ title: 'Weighted Swarm Vote Share (%)', items, unit: '%', threshold: { value: Number(p.quorumPct), label: `Quorum ${p.quorumPct}%` } }),
        metrics: [
          { label: 'Winner', value: optA >= optB ? 'Option A' : 'Option B' },
          { label: 'Top Share', value: fmt(topPct, 1) + '%' },
          { label: 'Quorum Gate', value: topPct >= Number(p.quorumPct) ? 'ACCEPTED' : 'ESCALATE' },
          { label: 'Total Weight', value: fmt(total, 1) },
        ],
        trace: items.map((x) => `${x.label}: ${x.value}% weighted share`),
      };
    },
  }),

  // 42: openai-whisper-asr
  defineLab({
    labId: 'openai-whisper-asr',
    algoId: 'asr-wer-levenshtein-calc',
    algoTitle: 'ASR Word Error Rate (WER) Levenshtein Edit Distance',
    icon: 'wave', accent: 'sky', vizType: 'barChart',
    complexity: 'O(R · H) dynamic prog',
    formula: 'WER = (Substitutions + Deletions + Insertions) / Reference_Words',
    plainSummary: 'Runs live Levenshtein dynamic programming between a reference sentence and ASR transcript to compute exact WER.',
    pseudocode: 'dp[i][j] = min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+cost)\nWER = (S + D + I) / len(ref)',
    flow: ['Ref Words', 'ASR Hyp', 'DP Matrix', 'Backtrace', 'S/D/I & WER'],
    methods: [
      'Normalize casing and punctuation before tokenizing reference and hypothesis words.',
      'Execute exact Wagner-Fischer dynamic programming to minimize edit operations.',
      'Break down exact Substitutions (S), Deletions (D), and Insertions (I).',
    ],
    tips: [
      'Evaluate domain jargon (brand names, SKUs, medical terms) separately from clean average WER.',
      'A 5% WER can still break critical entity extraction if the single wrong word is a digit.',
      'Use Character Error Rate (CER) for non-space-delimited scripts like Japanese or Chinese.',
    ],
    params: [
      { key: 'ref', label: 'Reference Text', type: 'text', value: 'please transfer my call to billing support now' },
      { key: 'hyp', label: 'ASR Transcript', type: 'text', value: 'please transfer call to building support right now' },
    ],
    presets: {
      basic: { label: 'Near Perfect', values: { ref: 'please transfer my call to billing support now', hyp: 'please transfer my call to billing support now' } },
      advanced: { label: 'Real Noise', values: { ref: 'please transfer my call to billing support now', hyp: 'please transfer call to building support right now' } },
      stress: { label: 'Heavy Drift', values: { ref: 'order number four seven two confirmed today', hyp: 'border number five two confirm' } },
    },
    run(p) {
      const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
      const r = norm(p.ref), h = norm(p.hyp);
      const m = r.length, n = h.length;
      const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = r[i - 1] === h[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j - 1] + cost, dp[i - 1][j] + 1, dp[i][j - 1] + 1);
        }
      }
      let i = m, j = n, S = 0, D = 0, I = 0;
      const trace = [];
      while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1)) {
          if (r[i - 1] !== h[j - 1]) { S++; trace.push(`SUB '${r[i - 1]}' → '${h[j - 1]}'`); }
          i--; j--;
        } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
          D++; trace.push(`DEL '${r[i - 1]}'`); i--;
        } else {
          I++; trace.push(`INS '${h[j - 1]}'`); j--;
        }
      }
      const wer = m ? ((S + D + I) / m) * 100 : 0;
      return {
        svg: barChart({
          title: 'Edit Operations Breakdown (WER)',
          items: [
            { label: 'Correct', value: Math.max(0, m - S - D), color: PASTEL.mintStrong },
            { label: 'Subst', value: S, color: PASTEL.peachStrong },
            { label: 'Delete', value: D, color: PASTEL.blushStrong },
            { label: 'Insert', value: I, color: PASTEL.primary },
          ],
        }),
        metrics: [
          { label: 'WER', value: fmt(wer, 1) + '%' },
          { label: 'Accuracy', value: fmt(Math.max(0, 100 - wer), 1) + '%' },
          { label: 'Ref Words', value: String(m) },
          { label: 'Total Edits', value: String(S + D + I) },
        ],
        trace: trace.length ? trace.reverse() : ['Exact match — 0 edits!'],
      };
    },
  }),

  // 43: openai-tiktoken-budgets
  defineLab({
    labId: 'openai-tiktoken-budgets',
    algoId: 'bpe-context-window-packer',
    algoTitle: 'Subword BPE-Style Tokenizer & Context Window Packer',
    icon: 'cube', accent: 'lilac', vizType: 'tokenRibbon',
    complexity: 'O(L) greedy merge',
    formula: 'remaining = ctx_limit − (sys + hist + rag + reserved_out)',
    plainSummary: 'Splits live text into subword token pills and tracks exact context-window headroom before truncation.',
    pseudocode: 'chunks = split_subwords(text)\nused = sys + hist + len(chunks) + reserve\nheadroom = max(0, ctx_limit - used)',
    flow: ['Raw Prompt', 'Subword Split', 'System + RAG', 'Reserve Out', 'Fit Check'],
    methods: [
      'Tokenize user input into subword-like chunks resembling BPE merges.',
      'Stack System Prompt, History, RAG Context, and Output Reservation against window cap.',
      'Warn immediately when context headroom drops below safe truncation margins.',
    ],
    tips: [
      'Reserve explicit output tokens first so long inputs never cut off replies mid-JSON.',
      'Trim oldest conversational turns using rolling summaries rather than blind tail slices.',
      'Non-English scripts and dense code often use 1.5–3× more tokens than English prose.',
    ],
    params: [
      { key: 'text', label: 'Sample Prompt Text', type: 'text', value: 'Summarize Q4 latency telemetry across Amazon Connect and LiveKit endpoints cleanly.' },
      { key: 'ctxK', label: 'Context Window (k tok)', type: 'select', value: 16, options: [[8, '8k'], [16, '16k'], [32, '32k'], [128, '128k']] },
      { key: 'ragTok', label: 'RAG Chunks (tokens)', type: 'range', min: 1000, max: 14000, step: 1000, value: 6000 },
      { key: 'reserve', label: 'Output Reserve (tok)', type: 'range', min: 500, max: 4000, step: 500, value: 2000, adv: true },
    ],
    presets: {
      basic: { label: 'Roomy 32k', values: { text: 'Explain Erlang-C contact center queues in two steps.', ctxK: 32, ragTok: 4000, reserve: 1500 } },
      advanced: { label: 'Tight 16k', values: { text: 'Summarize Q4 latency telemetry across Amazon Connect and LiveKit endpoints cleanly.', ctxK: 16, ragTok: 11000, reserve: 2500 } },
      stress: { label: 'Overflow 8k', values: { text: 'Audit all 99 algorithmic modules and cite every single formula.', ctxK: 8, ragTok: 6000, reserve: 2500 } },
    },
    run(p) {
      const words = String(p.text || '').trim().split(/\s+/).filter(Boolean);
      const subwords = words.flatMap((w) => w.length > 7 ? [w.slice(0, 5), '##' + w.slice(5)] : [w]);
      const cap = Number(p.ctxK) * 1000;
      const sys = 1200;
      const used = sys + Number(p.ragTok) + subwords.length + Number(p.reserve);
      const rem = cap - used;
      return {
        svg: tokenRibbon({ title: `Subword Tokens (${subwords.length} pieces shown)`, tokens: subwords }),
        metrics: [
          { label: 'Input Tokens', value: String(subwords.length) },
          { label: 'Window Used', value: fmt((used / cap) * 100, 1) + '%' },
          { label: 'Headroom', value: rem >= 0 ? fmt(rem, 0) + ' tok' : 'OVER ' + Math.abs(rem) },
          { label: 'Status', value: rem >= 0 ? 'Fits' : 'Truncate' },
        ],
        trace: [`Cap=${cap} | Sys=${sys} | RAG=${p.ragTok} | Prompt=${subwords.length} | Reserve=${p.reserve}`],
      };
    },
  }),

  // 44: openai-structured-contracts
  defineLab({
    labId: 'openai-structured-contracts',
    algoId: 'structured-json-fsm-constrainer',
    algoTitle: 'Constrained JSON-Grammar Finite-State Decoder',
    icon: 'shield', accent: 'mint', vizType: 'stateDiagram',
    complexity: 'O(L) token mask',
    formula: 'allowed(t) = { tok ∈ V : state(s, tok) ≠ INVALID }',
    plainSummary: 'Masks invalid tokens step-by-step using a JSON schema finite-state machine so output is guaranteed valid JSON.',
    pseudocode: 'for token in generation:\n  valid_set = fsm.allowed_tokens(current_state)\n  next = sample_masked(logits, valid_set)\n  current_state = fsm.transition(current_state, next)',
    flow: ['Open {', 'Key Name', 'Colon :', 'Typed Value', 'Close }'],
    methods: [
      'Compile required JSON schema keys and enum types into a deterministic FSM.',
      'Intersect model vocabulary with legally reachable grammar transitions at each step.',
      'Guarantee 100% parseable contract compliance with zero malformed trailing commas.',
    ],
    tips: [
      'Keep enum lists compact (<30 values) so FSM grammar compilation stays instant.',
      'Always mark nullable fields explicitly instead of expecting missing optional keys.',
      'Validate semantic invariants (e.g., end_date > start_date) in application code after parsing.',
    ],
    params: [
      { key: 'step', label: 'Decoder Step', type: 'range', min: 0, max: 4, step: 1, value: 2 },
      { key: 'strictEnum', label: 'Strict Enum Mask', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Start Object', values: { step: 0, strictEnum: true } },
      advanced: { label: 'Value Constraint', values: { step: 3, strictEnum: true } },
      stress: { label: 'Unconstrained', values: { step: 3, strictEnum: false } },
    },
    run(p) {
      const s = Number(p.step);
      const masks = [
        ['{'], ['"status"', '"score"'], [':'], p.strictEnum ? ['"ok"', '"warn"'] : ['any string', 'null', 'bad{'], ['}'],
      ];
      const states = [
        { name: 'START', sub: 'expect {', edge: '{' },
        { name: 'KEY', sub: 'schema key', edge: 'str' },
        { name: 'COLON', sub: 'expect :', edge: ':' },
        { name: 'VALUE', sub: p.strictEnum ? 'enum mask' : 'unmasked', edge: 'val' },
        { name: 'END', sub: 'valid JSON' },
      ];
      return {
        svg: stateDiagram({ title: `Grammar FSM Step ${s + 1}/5 (Valid set: ${masks[s].join(', ')})`, states, activeIndex: s }),
        metrics: [
          { label: 'Active State', value: states[s].name },
          { label: 'Valid Tokens', value: String(masks[s].length) },
          { label: 'Parse Guarantee', value: p.strictEnum ? '100%' : 'Best Effort' },
          { label: 'Step', value: `${s + 1}/5` },
        ],
        trace: [`Allowed tokens at state ${states[s].name}: [ ${masks[s].join(', ')} ]`],
      };
    },
  }),
];

/* === t05-xai.js === */
const TRACK_05_XAI = [
  // 45: xai-grok-sdk-studio
  defineLab({
    labId: 'xai-grok-sdk-studio',
    algoId: 'grok-realtime-tool-planner',
    algoTitle: 'Parallel Tool-Call Fan-Out & Deadline Budget Planner',
    icon: 'bolt', accent: 'sky', vizType: 'timelineGantt',
    complexity: 'O(T) parallel lanes',
    formula: 'total_ms = max(tool_i) + synth_ms | saved = Σ tool_i − max(tool_i)',
    plainSummary: 'Compares sequential vs parallel function-calling timelines across live search, code exec, and DB lookup tools.',
    pseudocode: 'seq_time = sum(tool_durations)\npar_time = max(tool_durations) if parallel else seq_time\nspeedup = seq_time / par_time',
    flow: ['Prompt Plan', 'Tool Dispatch', 'Parallel Wait', 'Merge JSON', 'Answer Synth'],
    methods: [
      'Dispatch independent external tools simultaneously inside one inference turn.',
      'Compare wall-clock completion against serial turn-by-turn execution.',
      'Enforce per-tool timeout cutoffs so one slow backend never stalls synthesis.',
    ],
    tips: [
      'Batch independent read-only tool calls in a single assistant turn to cut latency 2–4×.',
      'Always set a strict deadline fallback (e.g., 2.5s) returning partial verified facts.',
      'Deduplicate identical parallel calls via normalized argument hashes.',
    ],
    params: [
      { key: 'parallel', label: 'Parallel Execution', type: 'toggle', value: true },
      { key: 'searchMs', label: 'Live Search (ms)', type: 'range', min: 150, max: 1800, step: 50, value: 650 },
      { key: 'calcMs', label: 'Code Runner (ms)', type: 'range', min: 100, max: 1500, step: 50, value: 450 },
      { key: 'dbMs', label: 'Vector DB (ms)', type: 'range', min: 80, max: 1200, step: 40, value: 320, adv: true },
    ],
    presets: {
      basic: { label: 'Serial Baseline', values: { parallel: false, searchMs: 650, calcMs: 450, dbMs: 320 } },
      advanced: { label: 'Parallel Fast', values: { parallel: true, searchMs: 650, calcMs: 450, dbMs: 320 } },
      stress: { label: 'Slow Search Leg', values: { parallel: true, searchMs: 1700, calcMs: 500, dbMs: 400 } },
    },
    run(p) {
      const s = Number(p.searchMs), c = Number(p.calcMs), d = Number(p.dbMs), synth = 380;
      const lanes = p.parallel
        ? [
            { label: 'Live Search', start: 0, len: s, color: PASTEL.skyStrong },
            { label: 'Code Runner', start: 0, len: c, color: PASTEL.mintStrong },
            { label: 'Vector DB', start: 0, len: d, color: PASTEL.peachStrong },
            { label: 'LLM Synthesis', start: Math.max(s, c, d), len: synth, color: PASTEL.primary },
          ]
        : [
            { label: 'Live Search', start: 0, len: s, color: PASTEL.skyStrong },
            { label: 'Code Runner', start: s, len: c, color: PASTEL.mintStrong },
            { label: 'Vector DB', start: s + c, len: d, color: PASTEL.peachStrong },
            { label: 'LLM Synthesis', start: s + c + d, len: synth, color: PASTEL.primary },
          ];
      const total = lanes[3].start + synth;
      const serialTotal = s + c + d + synth;
      return {
        svg: timelineGantt({ title: `Tool Dispatch Timeline (${p.parallel ? 'Parallel' : 'Serial'})`, lanes, total: serialTotal, unit: 'ms' }),
        metrics: [
          { label: 'Total Wall Time', value: total + ' ms' },
          { label: 'Time Saved', value: (serialTotal - total) + ' ms' },
          { label: 'Speedup', value: fmt(serialTotal / total, 2) + '×' },
          { label: 'Slowest Tool', value: Math.max(s, c, d) + ' ms' },
        ],
        trace: lanes.map((l) => `${l.label}: ${l.start}→${l.start + l.len} ms`),
      };
    },
  }),

  // 46: spacex-telemetry-dashboard
  defineLab({
    labId: 'spacex-telemetry-dashboard',
    algoId: 'aerospace-kalman-1d-filter',
    algoTitle: '1D Kalman Filter Rocket Altitude State Estimator',
    icon: 'orbit', accent: 'sky', vizType: 'lineChart',
    complexity: 'O(T) recursive update',
    formula: 'K_t = P_pred / (P_pred + R) | x_t = x_pred + K_t · (z_t − x_pred)',
    plainSummary: 'Smooths noisy sensor altitude readings in real time by balancing process noise Q against measurement noise R.',
    pseudocode: 'x_pred = x + v*dt; P_pred = P + Q\nK = P_pred / (P_pred + R)\nx = x_pred + K * (z - x_pred)\nP = (1 - K) * P_pred',
    flow: ['True Trajectory', 'Noisy Sensor', 'Predict Step', 'Kalman Gain K', 'Clean State'],
    methods: [
      'Simulate rising rocket altitude with injected Gaussian sensor noise.',
      'Update Kalman gain K dynamically from process uncertainty Q and sensor variance R.',
      'Measure RMSE error reduction comparing raw readings vs filtered estimate.',
    ],
    tips: [
      'Raise R when sensor glitches spike so the filter trusts physics momentum over bad ticks.',
      'Raise Q during rapid maneuvers (staging/boostback) so estimates react swiftly.',
      'Always log innovation residuals |z − x_pred| to detect stuck sensors early.',
    ],
    params: [
      { key: 'R', label: 'Sensor Noise Variance (R)', type: 'range', min: 1, max: 40, step: 2, value: 16 },
      { key: 'Q', label: 'Process Noise (Q)', type: 'range', min: 0.2, max: 8, step: 0.4, value: 2.0 },
      { key: 'seed', label: 'Telemetry Seed', type: 'range', min: 1, max: 50, step: 1, value: 7, adv: true },
    ],
    presets: {
      basic: { label: 'Balanced Track', values: { R: 16, Q: 2.0, seed: 7 } },
      advanced: { label: 'Heavy Sensor Noise', values: { R: 36, Q: 1.4, seed: 12 } },
      stress: { label: 'Lagging Filter', values: { R: 38, Q: 0.2, seed: 21 } },
    },
    run(p) {
      const Q = Number(p.Q), R = Number(p.R), rand = rng(Number(p.seed));
      let x = 0, P = 10, sqRaw = 0, sqFilt = 0;
      const truth = [], meas = [], est = [], labels = [];
      let lastK = 0;
      for (let t = 0; t < 20; t++) {
        const tr = t * 5 + 0.35 * t * t;
        const z = tr + normalSample(rand) * Math.sqrt(R);
        const xPred = x + 5 + 0.7 * t;
        const pPred = P + Q;
        const K = pPred / (pPred + R);
        x = xPred + K * (z - xPred);
        P = (1 - K) * pPred;
        lastK = K;
        truth.push(round(tr, 1)); meas.push(round(z, 1)); est.push(round(x, 1)); labels.push('T+' + t);
        sqRaw += (z - tr) ** 2; sqFilt += (x - tr) ** 2;
      }
      const rmseRaw = Math.sqrt(sqRaw / 20), rmseFilt = Math.sqrt(sqFilt / 20);
      return {
        svg: lineChart({
          title: 'Altitude Telemetry: True vs Noisy vs Kalman Filtered', xLabel: 'Seconds', yLabel: 'Meters',
          xLabels: labels,
          series: [
            { name: 'Kalman Est', values: est, color: PASTEL.primary },
            { name: 'Noisy Sensor', values: meas, color: PASTEL.peachStrong },
            { name: 'True Path', values: truth, color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Raw RMSE', value: fmt(rmseRaw, 2) + ' m' },
          { label: 'Kalman RMSE', value: fmt(rmseFilt, 2) + ' m' },
          { label: 'Gain K_final', value: fmt(lastK, 3) },
          { label: 'Noise Cut', value: fmt((1 - rmseFilt / Math.max(0.01, rmseRaw)) * 100, 1) + '%' },
        ],
        trace: [`Steady-state Kalman Gain K = ${fmt(lastK, 3)} (Q=${Q}, R=${R})`, `RMSE dropped ${fmt(rmseRaw, 2)} m → ${fmt(rmseFilt, 2)} m`],
      };
    },
  }),

  // 47: xai-grok1-architecture
  defineLab({
    labId: 'xai-grok1-architecture',
    algoId: 'grok1-moe-expert-router',
    algoTitle: 'Mixture-of-Experts (MoE) Top-K Sparse Token Router',
    icon: 'nodes', accent: 'lilac', vizType: 'barChart',
    complexity: 'O(E) gate softmax + top-K',
    formula: 'y = Σ_{i ∈ TopK(g(x))} softmax(g_i) · E_i(x) | active_pct = K / E',
    plainSummary: 'Computes sparse Top-K Mixture-of-Experts routing weights and measures active-parameter compute savings.',
    pseudocode: 'scores = router_linear(token_vec)\nweights = softmax(top_k(scores, k=2))\nactive_params = shared + (k / total_experts) * moe_params',
    flow: ['Token Emb', 'Gate Scores', 'Top-K Pick', 'Expert FFN', 'Weighted Sum'],
    methods: [
      'Project router logits across E parallel expert networks (like Grok-1’s 8 experts).',
      'Select only Top-K experts per token and renormalize weights via softmax.',
      'Calculate active FLOPs ratio vs dense model of equal total parameter count.',
    ],
    tips: [
      'Add an auxiliary load-balancing loss so tokens do not collapse onto 1–2 hot experts.',
      'MoE shrinks compute FLOPs dramatically, yet all experts must still fit in HBM VRAM.',
      'Track dropped tokens per capacity factor when batching uneven expert loads.',
    ],
    params: [
      { key: 'experts', label: 'Total Experts (E)', type: 'select', value: 8, options: [[4, '4 Experts'], [8, '8 Experts (Grok-1)'], [16, '16 Experts']] },
      { key: 'topK', label: 'Active per Token (K)', type: 'range', min: 1, max: 4, step: 1, value: 2 },
      { key: 'skew', label: 'Topic Skew Strength', type: 'range', min: 0.2, max: 2.5, step: 0.2, value: 1.0, adv: true },
    ],
    presets: {
      basic: { label: 'Grok-1 Top-2/8', values: { experts: 8, topK: 2, skew: 1.0 } },
      advanced: { label: 'Sparse Top-1/16', values: { experts: 16, topK: 1, skew: 1.4 } },
      stress: { label: 'Skew Collapse', values: { experts: 8, topK: 2, skew: 2.4 } },
    },
    run(p) {
      const E = Number(p.experts), K = Math.min(E, Number(p.topK)), sk = Number(p.skew);
      const raw = Array.from({ length: E }, (_, i) => round(Math.exp(-i * 0.45 * sk) * 3.0 + 0.4, 2));
      const items = raw.map((v, i) => ({ label: 'E' + (i + 1), value: v, color: i < K ? PASTEL.primary : PASTEL.line }));
      const sumTop = raw.slice(0, K).reduce((a, b) => a + b, 0);
      const activePct = (K / E) * 100;
      const effB = round(314 * (0.28 + 0.72 * (K / E)), 1);
      return {
        svg: barChart({ title: `MoE Gate Scores (Indigo = Top-${K} Activated of ${E})`, items }),
        metrics: [
          { label: 'Active Share', value: fmt(activePct, 1) + '%' },
          { label: 'FLOP Savings', value: fmt(100 - activePct, 1) + '%' },
          { label: 'Eff. Active (314B)', value: effB + 'B' },
          { label: 'Top-K Weight', value: fmt((sumTop / raw.reduce((a, b) => a + b, 0)) * 100, 1) + '%' },
        ],
        trace: [`Routing ${K} of ${E} experts activates ${fmt(activePct, 1)}% of FFN compute per token`],
      };
    },
  }),

  // 48: nasa-fprime-flight-software
  defineLab({
    labId: 'nasa-fprime-flight-software',
    algoId: 'fprime-tmr-majority-voter',
    algoTitle: 'Triple-Modular Redundancy (TMR) Fault-Tolerant Majority Voter',
    icon: 'shield', accent: 'mint', vizType: 'stateDiagram',
    complexity: 'O(3) constant vote',
    formula: 'out = (A∧B) ∨ (B∧C) ∨ (A∧C) | P_fail = 3p² − 2p³',
    plainSummary: 'Simulates radiation single-event upsets across 3 redundant flight computers and demonstrates 2-of-3 majority voting.',
    pseudocode: 'votes = [compA.val, compB.val, compC.val]\nresult = majority(votes)\nflag_faulty = [i for i, v in enumerate(votes) if v != result]',
    flow: ['Comp A', 'Comp B', 'Comp C', '2-of-3 Voter', 'Safe Command'],
    methods: [
      'Inject single-bit radiation flips into zero, one, or two flight computers.',
      'Execute bitwise majority vote and compare system failure probability vs single-string CPU.',
      'Flag dissenting lanes for reboot and memory scrubbing.',
    ],
    tips: [
      'TMR reduces reliability only when single-lane failure probability p exceeds 0.5.',
      'Scrub SEU flips promptly — two un-repaired faults defeat a 3-way majority vote.',
      'Keep watchdog timers completely independent of the main flight software scheduler.',
    ],
    params: [
      { key: 'faults', label: 'Injected Faulty Computers', type: 'range', min: 0, max: 3, step: 1, value: 1 },
      { key: 'singleFail', label: 'Per-Lane Fail Prob (%)', type: 'range', min: 1, max: 30, step: 1, value: 5 },
    ],
    presets: {
      basic: { label: 'Nominal 3/3', values: { faults: 0, singleFail: 2 } },
      advanced: { label: '1 SEU Masked', values: { faults: 1, singleFail: 5 } },
      stress: { label: 'Dual Fault Loss', values: { faults: 2, singleFail: 15 } },
    },
    run(p) {
      const f = Number(p.faults), sp = Number(p.singleFail) / 100;
      const tmrFail = (3 * sp * sp - 2 * sp * sp * sp) * 100;
      const masked = f <= 1;
      const states = [
        { name: 'CPU-A', sub: f >= 1 ? 'FLIPPED' : '0x4A OK', edge: 'vote' },
        { name: 'CPU-B', sub: f >= 2 ? 'FLIPPED' : '0x4A OK', edge: 'vote' },
        { name: 'CPU-C', sub: f >= 3 ? 'FLIPPED' : '0x4A OK', edge: 'mux' },
        { name: 'VOTER', sub: masked ? '2/3 MATCH' : 'ERR', edge: 'cmd' },
        { name: masked ? 'SAFE' : 'ABORT', sub: masked ? '0x4A out' : 'corrupted' },
      ];
      return {
        svg: stateDiagram({ title: `TMR Majority Voter (${3 - f}/3 Agree -> ${masked ? 'FAULT MASKED' : 'FAILURE'})`, states, activeIndex: masked ? 4 : 3 }),
        metrics: [
          { label: 'Agreeing CPUs', value: `${3 - f}/3` },
          { label: 'Mission Result', value: masked ? 'Masked OK' : 'Dual-Fault Err' },
          { label: '1-String Fail', value: fmt(sp * 100, 1) + '%' },
          { label: 'TMR Sys Fail', value: fmt(tmrFail, 2) + '%' },
        ],
        trace: [
          `Single CPU fail prob = ${fmt(sp * 100, 1)}% -> TMR fail = ${fmt(tmrFail, 2)}% (${fmt((sp * 100) / Math.max(0.01, tmrFail), 1)}× safer)`,
          `With ${f} flipped CPU(s), majority output is ${masked ? 'CORRECT (0x4A)' : 'COMPROMISED'}`,
        ],
      };
    },
  }),

  // 49: kafka-realtime-telemetry
  defineLab({
    labId: 'kafka-realtime-telemetry',
    algoId: 'kafka-partition-lag-model',
    algoTitle: 'Kafka Consumer-Group Partition Lag & Rebalance Model',
    icon: 'layers', accent: 'peach', vizType: 'barChart',
    complexity: 'O(P) partitions',
    formula: 'eff_consumers = min(partitions, consumers) | lag_rate = max(0, prod − cons)',
    plainSummary: 'Shows why adding consumers beyond partition count adds zero throughput and simulates hot-key lag skew.',
    pseudocode: 'active = min(num_partitions, num_consumers)\ncapacity = active * per_consumer_eps\nlag_delta = produce_eps - capacity',
    flow: ['Producers', 'Partition Hash', 'Broker Log', 'Consumer Grp', 'Offset Lag'],
    methods: [
      'Cap active consumer parallelism strictly at total topic partition count.',
      'Model optional hot-key partition skew forcing one consumer behind.',
      'Estimate time to catch up accumulated backlog.',
    ],
    tips: [
      'Never exceed partition count with idle consumers — extra threads sit parked doing zero work.',
      'Avoid low-cardinality partition keys (like region="US") that create hot brokers.',
      'Use cooperative sticky rebalance to eliminate stop-the-world lag spikes on deploys.',
    ],
    params: [
      { key: 'partitions', label: 'Topic Partitions', type: 'range', min: 2, max: 16, step: 2, value: 8 },
      { key: 'consumers', label: 'Consumer Pods', type: 'range', min: 1, max: 16, step: 1, value: 6 },
      { key: 'produceK', label: 'Ingest (k msg/s)', type: 'range', min: 10, max: 120, step: 10, value: 50 },
      { key: 'hotSkew', label: 'Hot-Key Skew', type: 'toggle', value: false, adv: true },
    ],
    presets: {
      basic: { label: 'Matched 8/8', values: { partitions: 8, consumers: 8, produceK: 50, hotSkew: false } },
      advanced: { label: 'Over-Scaled Pods', values: { partitions: 4, consumers: 12, produceK: 60, hotSkew: false } },
      stress: { label: 'Hot Key Backlog', values: { partitions: 8, consumers: 8, produceK: 80, hotSkew: true } },
    },
    run(p) {
      const part = Number(p.partitions), cons = Number(p.consumers), prod = Number(p.produceK);
      const active = Math.min(part, cons);
      const cap = active * 10;
      const idle = Math.max(0, cons - part);
      const skewFactor = p.hotSkew ? 2.4 : 1.0;
      const perPart = (prod / part);
      const items = Array.from({ length: Math.min(8, part) }, (_, i) => ({
        label: 'P' + i,
        value: round(perPart * (p.hotSkew && i === 0 ? skewFactor : p.hotSkew ? 0.8 : 1.0), 1),
        color: p.hotSkew && i === 0 ? PASTEL.danger : PASTEL.mintStrong,
      }));
      return {
        svg: barChart({ title: 'Message Load per Partition (k msg/s)', items, threshold: { value: 10, label: '10k/s per pod' } }),
        metrics: [
          { label: 'Active Pods', value: `${active}/${cons}` },
          { label: 'Idle Pods', value: String(idle) },
          { label: 'Total Cap', value: cap + 'k/s' },
          { label: 'Net Lag Rate', value: (prod - cap > 0 ? '+' : '') + (prod - cap) + 'k/s' },
        ],
        trace: [
          `${active} active consumer(s) serve ${part} partition(s) (${idle} idle)`,
          `Aggregate capacity = ${cap}k/s vs ingest ${prod}k/s`,
        ],
      };
    },
  }),

  // 50: flink-stream-analytics
  defineLab({
    labId: 'flink-stream-analytics',
    algoId: 'flink-watermark-window-lateness',
    algoTitle: 'Flink Event-Time Watermark & Late-Data Window Simulator',
    icon: 'wave', accent: 'sky', vizType: 'lineChart',
    complexity: 'O(E) event stream',
    formula: 'watermark = max_event_time − allowed_lateness | drop if ts < watermark',
    plainSummary: 'Balances event-time window completeness against end-to-end emission latency as out-of-order delay varies.',
    pseudocode: 'for event in stream:\n  wm = max(wm, event.ts - max_lateness)\n  if event.ts < wm: count_dropped++\n  else: route_to_window(event.ts)',
    flow: ['Event Stream', 'Out-of-Order', 'Watermark', 'Tumble Win', 'Emit / Drop'],
    methods: [
      'Advance watermark behind maximum observed event timestamp by bounded delay D.',
      'Classify events into on-time accepted vs late dropped partitions.',
      'Plot completeness % vs output delay tradeoff.',
    ],
    tips: [
      'Emit a fast approximate result at window close, then retract/update via allowedLateness.',
      'Route dropped late events to a dead-letter side output for audit replay.',
      'Track idle source partitions so a quiet shard never freezes the global watermark.',
    ],
    params: [
      { key: 'allowedLag', label: 'Watermark Delay (s)', type: 'range', min: 1, max: 20, step: 1, value: 6 },
      { key: 'jitterSec', label: 'Stream Disorder σ (s)', type: 'range', min: 1, max: 12, step: 1, value: 4 },
    ],
    presets: {
      basic: { label: 'Low Latency 3s', values: { allowedLag: 3, jitterSec: 3 } },
      advanced: { label: 'Balanced 8s', values: { allowedLag: 8, jitterSec: 4 } },
      stress: { label: 'Chaotic 10s σ', values: { allowedLag: 5, jitterSec: 10 } },
    },
    run(p) {
      const sig = Number(p.jitterSec);
      const calcKeep = (lag) => clamp((1 - Math.exp(-lag / Math.max(0.5, sig * 0.72))) * 100, 10, 99.8);
      const lags = [1, 2, 4, 6, 8, 12, 16, 20];
      const keep = calcKeep(Number(p.allowedLag));
      return {
        svg: lineChart({
          title: 'On-Time Event Completeness % vs Watermark Delay', xLabel: 'Allowed Delay (s)', yLabel: 'Kept %',
          xLabels: lags.map((l) => l + 's'),
          series: [{ name: 'Captured %', values: lags.map((l) => round(calcKeep(l), 1)), color: PASTEL.primary }],
          threshold: { value: 95, label: '95% Completeness' },
        }),
        metrics: [
          { label: 'On-Time Kept', value: fmt(keep, 1) + '%' },
          { label: 'Late Dropped', value: fmt(100 - keep, 1) + '%' },
          { label: 'Emit Delay', value: p.allowedLag + ' s' },
          { label: 'Disorder σ', value: sig + ' s' },
        ],
        trace: [`Watermark lags max event-time by ${p.allowedLag}s against disorder σ=${sig}s -> ${fmt(keep, 1)}% retained`],
      };
    },
  }),

  // 51: spacex-mission-checklists
  defineLab({
    labId: 'spacex-mission-checklists',
    algoId: 'spacex-hohmann-delta-v',
    algoTitle: 'Hohmann Transfer Orbit Δv & Propellant Budget Calculator',
    icon: 'orbit', accent: 'blush', vizType: 'barChart',
    complexity: 'O(1) vis-viva equation',
    formula: 'Δv1 = √(μ/r1)·(√(2r2/(r1+r2)) − 1) | Δv2 = √(μ/r2)·(1 − √(2r1/(r1+r2)))',
    plainSummary: 'Computes exact two-burn Hohmann transfer Δv and Tsiolkovsky propellant fraction between Earth orbits.',
    pseudocode: 'r1 = R_e + h1; r2 = R_e + h2\ndv1 = v_transfer_peri - v_circ1\ndv2 = v_circ2 - v_transfer_apo\nprop_frac = 1 - exp(-dv_total / (isp * g0))',
    flow: ['Init Orbit h1', 'Burn 1 Δv1', 'Transfer Arc', 'Burn 2 Δv2', 'Final Orbit h2'],
    methods: [
      'Apply the vis-viva equation to compute periapsis and apoapsis transfer burns.',
      'Estimate transfer half-period flight time via Kepler’s Third Law.',
      'Derive propellant mass fraction via the Tsiolkovsky rocket equation.',
    ],
    tips: [
      'Hohmann transfers are fuel-optimal for coplanar ratios r2/r1 below 11.94.',
      'Higher engine Isp dramatically shrinks exponential propellant mass fraction.',
      'Always hold a 5–10% Δv margin reserve for rendezvous and orbital drag.',
    ],
    params: [
      { key: 'h1', label: 'Start Altitude (km)', type: 'range', min: 200, max: 1200, step: 50, value: 400 },
      { key: 'h2', label: 'Target Altitude (km)', type: 'range', min: 1000, max: 35786, step: 500, value: 20200 },
      { key: 'isp', label: 'Engine Isp (s)', type: 'range', min: 280, max: 460, step: 10, value: 360, adv: true },
    ],
    presets: {
      basic: { label: 'LEO → MEO', values: { h1: 400, h2: 12000, isp: 360 } },
      advanced: { label: 'LEO → GEO', values: { h1: 400, h2: 35786, isp: 380 } },
      stress: { label: 'Low-Isp Burn', values: { h1: 250, h2: 35786, isp: 290 } },
    },
    run(p) {
      const mu = 398600.4418, Re = 6371, g0 = 9.80665;
      const r1 = Re + Number(p.h1), r2 = Re + Math.max(Number(p.h1) + 200, Number(p.h2));
      const v1 = Math.sqrt(mu / r1), v2 = Math.sqrt(mu / r2);
      const a = 0.5 * (r1 + r2);
      const dv1 = Math.sqrt(mu * (2 / r1 - 1 / a)) - v1;
      const dv2 = v2 - Math.sqrt(mu * (2 / r2 - 1 / a));
      const dvTot = dv1 + dv2;
      const tHr = (Math.PI * Math.sqrt((a ** 3) / mu)) / 3600;
      const propFrac = (1 - Math.exp(-(dvTot * 1000) / (Number(p.isp) * g0))) * 100;
      return {
        svg: barChart({
          title: 'Hohmann Δv Burn Breakdown (km/s)',
          items: [
            { label: 'Burn 1 (Δv1)', value: round(dv1, 3), color: PASTEL.primary },
            { label: 'Burn 2 (Δv2)', value: round(dv2, 3), color: PASTEL.mintStrong },
            { label: 'Total Δv', value: round(dvTot, 3), color: PASTEL.blushStrong },
          ],
          unit: ' km/s',
        }),
        metrics: [
          { label: 'Total Δv', value: fmt(dvTot, 2) + ' km/s' },
          { label: 'Transfer Time', value: fmt(tHr, 2) + ' hr' },
          { label: 'Propellant %', value: fmt(propFrac, 1) + '%' },
          { label: 'Semi-Major a', value: fmt(a, 0) + ' km' },
        ],
        trace: [`r1=${r1} km → r2=${r2} km`, `Δv1=${fmt(dv1, 3)} km/s + Δv2=${fmt(dv2, 3)} km/s = ${fmt(dvTot, 3)} km/s`],
      };
    },
  }),

  // 52: xai-cookbook-multimodal
  defineLab({
    labId: 'xai-cookbook-multimodal',
    algoId: 'vision-patch-token-calculator',
    algoTitle: 'Vision Transformer (ViT) Patch-Grid Token Footprint Calculator',
    icon: 'cube', accent: 'lemon', vizType: 'heatmap',
    complexity: 'O((H/P)·(W/P)) patches',
    formula: 'tokens = ceil(W / patch) · ceil(H / patch) · tiles',
    plainSummary: 'Computes exact image patch counts and visual token budget across resolutions and patch sizes (14px / 16px / 28px).',
    pseudocode: 'cols = ceil(width / patch_px)\nrows = ceil(height / patch_px)\nvision_tokens = cols * rows',
    flow: ['Image W×H', 'Resize Cap', 'Patch Grid', 'Linear Proj', 'Token Budget'],
    methods: [
      'Divide image width and height by ViT patch stride.',
      'Project active patch density grid showing token concentration.',
      'Compare high-res OCR needs vs low-res thumbnail classification costs.',
    ],
    tips: [
      'Downscale classification images to 512px first — saves 4×–9× vision tokens with minimal loss.',
      'Keep full tiling enabled strictly for dense PDFs, charts, or tiny UI screenshots.',
      'Check aspect-ratio padding rules so wide banners do not waste empty tokens.',
    ],
    params: [
      { key: 'width', label: 'Image Width (px)', type: 'range', min: 224, max: 1920, step: 64, value: 1024 },
      { key: 'height', label: 'Image Height (px)', type: 'range', min: 224, max: 1280, step: 64, value: 768 },
      { key: 'patch', label: 'Patch Stride (px)', type: 'select', value: 28, options: [[14, '14×14 (Fine)'], [16, '16×16 (Std)'], [28, '28×28 (Merged)']] },
    ],
    presets: {
      basic: { label: 'Thumb 512²', values: { width: 512, height: 512, patch: 28 } },
      advanced: { label: 'Desktop UI', values: { width: 1280, height: 768, patch: 28 } },
      stress: { label: 'Fine OCR 1920', values: { width: 1920, height: 1088, patch: 14 } },
    },
    run(p) {
      const w = Number(p.width), h = Number(p.height), ps = Number(p.patch);
      const cols = Math.ceil(w / ps), rows = Math.ceil(h / ps);
      const toks = cols * rows;
      const mat = Array.from({ length: 4 }, (_, i) => Array.from({ length: 6 }, (_, j) => round((cols / 6) * (rows / 4) * (1 - 0.08 * Math.abs(i - 1.5)), 0)));
      return {
        svg: heatmap({ title: `Patch Density Map (${cols}×${rows} = ${toks} tokens)`, rowLabels: ['Row 1', 'Row 2', 'Row 3', 'Row 4'], colLabels: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'], matrix: mat, accent: PASTEL.peachStrong }),
        metrics: [
          { label: 'Vision Tokens', value: fmt(toks, 0) },
          { label: 'Grid Size', value: `${cols}×${rows}` },
          { label: 'Aspect Ratio', value: fmt(w / h, 2) + ':1' },
          { label: 'Patch Px', value: `${ps}×${ps}` },
        ],
        trace: [`ceil(${w}/${ps}) × ceil(${h}/${ps}) = ${cols} × ${rows} = ${toks} visual tokens`],
      };
    },
  }),

  // 53: high-throughput-data-indexing
  defineLab({
    labId: 'high-throughput-data-indexing',
    algoId: 'bloom-filter-fp-calculator',
    algoTitle: 'Bloom Filter Optimal Hash Count & False-Positive Lab',
    icon: 'chip', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(k) bit probes',
    formula: 'P_fp ≈ (1 − exp(−k·n / m))^k | k_opt = (m/n) · ln(2)',
    plainSummary: 'Sizes probabilistic Bloom filters in memory to deduplicate millions of local files with tunable false-positive ratios.',
    pseudocode: 'm = bits_per_item * n\nk_opt = max(1, round((m / n) * ln(2)))\nfp = pow(1 - exp(-k * n / m), k)',
    flow: ['File Key', 'k Hashes', 'Bit Array m', 'Test All 1', 'Zero FN Hit'],
    methods: [
      'Sweep hash function count k for a chosen bits-per-element memory budget m/n.',
      'Highlight theoretical minimum false-positive probability at k_opt = (m/n)·ln 2.',
      'Convert memory footprint into exact megabytes for 1M indexed items.',
    ],
    tips: [
      '10 bits per item (~1.2 MB per 1M keys) delivers roughly 0.8% false positives.',
      'Bloom filters guarantee zero false negatives — ideal pre-filter before disk/SQLite lookups.',
      'Use counting or Cuckoo filters if you need item deletions.',
    ],
    params: [
      { key: 'bitsPerItem', label: 'Bits per Item (m/n)', type: 'range', min: 4, max: 20, step: 2, value: 10 },
      { key: 'k', label: 'Hash Functions (k)', type: 'range', min: 1, max: 12, step: 1, value: 7 },
      { key: 'itemsM', label: 'Dataset Size (M items)', type: 'range', min: 1, max: 20, step: 1, value: 5, adv: true },
    ],
    presets: {
      basic: { label: 'Compact 8 b/item', values: { bitsPerItem: 8, k: 6, itemsM: 2 } },
      advanced: { label: 'Balanced 10 b/item', values: { bitsPerItem: 10, k: 7, itemsM: 5 } },
      stress: { label: 'Ultra-Low FP', values: { bitsPerItem: 18, k: 12, itemsM: 10 } },
    },
    run(p) {
      const bpi = Number(p.bitsPerItem), kCur = Number(p.k);
      const fpAt = (k) => Math.pow(1 - Math.exp(-k / bpi), k) * 100;
      const ks = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12];
      const kOpt = Math.max(1, Math.round(bpi * Math.LN2));
      const ramMb = (Number(p.itemsM) * 1e6 * bpi) / (8 * 1024 * 1024);
      return {
        svg: lineChart({
          title: `False-Positive % vs Hash Count k (m/n=${bpi} bits)`, xLabel: 'Hashes k', yLabel: 'FP %',
          xLabels: ks.map((k) => 'k=' + k),
          series: [{ name: 'FP %', values: ks.map((k) => round(fpAt(k), 2)), color: PASTEL.mintStrong }],
        }),
        metrics: [
          { label: 'Current FP %', value: fmt(fpAt(kCur), 2) + '%' },
          { label: 'Optimal k*', value: String(kOpt) },
          { label: 'Filter RAM', value: fmt(ramMb, 2) + ' MB' },
          { label: 'False Negatives', value: '0% exact' },
        ],
        trace: [`Optimal k = ${bpi} × ln(2) ≈ ${kOpt} (min FP = ${fmt(fpAt(kOpt), 3)}%)`],
      };
    },
  }),
];

/* === t06-hf.js === */
const TRACK_06_HF = [
  // 54: hf-transformers-studio
  defineLab({
    labId: 'hf-transformers-studio',
    algoId: 'transformer-scaled-dot-attention',
    algoTitle: 'Scaled Dot-Product Self-Attention Heatmap Visualizer',
    icon: 'prism', accent: 'lilac', vizType: 'heatmap',
    complexity: 'O(N² · d) attention',
    formula: 'Attn(Q, K, V) = softmax((Q · Kᵀ) / √d_k + mask) · V',
    plainSummary: 'Computes real scaled dot-product attention weights across tokens with causal masking and √d_k scaling.',
    pseudocode: 'scores = (Q @ K.T) / sqrt(d_k)\nif causal: scores[i][j>i] = -inf\nweights = softmax(scores, axis=-1)',
    flow: ['Input Tokens', 'Q/K/V Proj', 'Scale / √d', 'Causal Mask', 'Softmax Map'],
    methods: [
      'Dot-product token query and key embeddings scaled by 1/√d_k to prevent vanishing gradients.',
      'Optionally enforce lower-triangular causal mask for autoregressive decoders.',
      'Inspect live row-normalized attention heatmaps.',
    ],
    tips: [
      'Scaling by 1/√d_k keeps softmax out of flat saturated regions at large head dims.',
      'Group-Query Attention (GQA) shares K/V heads to slash inference KV-cache footprint.',
      'FlashAttention fuses tiling inside SRAM to drop O(N²) HBM memory to O(N).',
    ],
    params: [
      { key: 'temp', label: 'Head Scale (√d factor)', type: 'range', min: 0.4, max: 2.5, step: 0.1, value: 1.0 },
      { key: 'causal', label: 'Causal Mask (Decoder)', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Causal Decoder', values: { temp: 1.0, causal: true } },
      advanced: { label: 'Bidirectional Enc', values: { temp: 1.0, causal: false } },
      stress: { label: 'Sharp Focus', values: { temp: 0.45, causal: true } },
    },
    run(p) {
      const toks = ['The', 'voice', 'agent', 'routed', 'call'];
      const vecs = [[1.0, 0.2, 0.1], [0.2, 1.0, 0.8], [0.1, 0.9, 1.0], [0.5, 0.3, 0.7], [0.2, 0.95, 0.6]];
      const scale = Number(p.temp);
      const mat = toks.map((_, i) => {
        const logits = toks.map((__, j) => {
          if (p.causal && j > i) return -50;
          const dot = vecs[i][0] * vecs[j][0] + vecs[i][1] * vecs[j][1] + vecs[i][2] * vecs[j][2];
          return dot / scale;
        });
        return softmax(logits).map((v) => round(v, 2));
      });
      const ent = -mat[4].reduce((s, q) => s + (q > 1e-4 ? q * Math.log2(q) : 0), 0);
      return {
        svg: heatmap({ title: `Self-Attention Weights (${p.causal ? 'Causal' : 'Bidirectional'})`, rowLabels: toks, colLabels: toks, matrix: mat, accent: PASTEL.primary }),
        metrics: [
          { label: 'Mask Mode', value: p.causal ? 'Causal' : 'Full' },
          { label: 'Matrix Size', value: '5×5' },
          { label: 'Last-Tok Entropy', value: fmt(ent, 2) + ' bits' },
          { label: 'Scale Factor', value: fmt(scale, 2) },
        ],
        trace: toks.map((t, i) => `'${t}' attends: [${mat[i].join(', ')}]`),
      };
    },
  }),

  // 55: hf-smolagents-lab
  defineLab({
    labId: 'hf-smolagents-lab',
    algoId: 'smolagents-codeact-vs-json',
    algoTitle: 'CodeAct vs JSON Tool-Calling Step Efficiency Lab',
    icon: 'chip', accent: 'mint', vizType: 'barChart',
    complexity: 'O(S) agent turns',
    formula: 'turns_saved = serial_json_steps − batched_code_steps',
    plainSummary: 'Compares total LLM round-trips and latency when expressing multi-step logic as executable code vs JSON tool calls.',
    pseudocode: 'json_turns = n_loops * tools_per_item\ncode_turns = 1 + ceil(n_items / batch_cap)',
    flow: ['Task Goal', 'Code Block', 'Sandbox Exec', 'Local Loops', 'Single Result'],
    methods: [
      'Model serial JSON tool calls requiring one LLM hop per data item.',
      'Contrast with CodeAct emitting one loop + conditional script inside a sandbox.',
      'Quantify turn reduction and token overhead savings.',
    ],
    tips: [
      'Always execute model-written code inside an isolated container or WASM sandbox.',
      'CodeAct shines on data loops, math transforms, and chaining 3+ tool outputs.',
      'Prefer strict JSON tools for single high-risk mutations needing explicit approval.',
    ],
    params: [
      { key: 'items', label: 'Items to Process', type: 'range', min: 2, max: 20, step: 2, value: 8 },
      { key: 'toolsPerItem', label: 'Tools / Item', type: 'range', min: 1, max: 4, step: 1, value: 2 },
    ],
    presets: {
      basic: { label: 'Small 4 Items', values: { items: 4, toolsPerItem: 1 } },
      advanced: { label: 'Batch 10×2', values: { items: 10, toolsPerItem: 2 } },
      stress: { label: 'Heavy 20×3', values: { items: 20, toolsPerItem: 3 } },
    },
    run(p) {
      const jsonTurns = Number(p.items) * Number(p.toolsPerItem);
      const codeTurns = 2;
      return {
        svg: barChart({
          title: 'LLM Round-Trips Required: JSON Tools vs CodeAct',
          items: [
            { label: 'JSON Tool Loop', value: jsonTurns, color: PASTEL.peachStrong },
            { label: 'CodeAct Sandbox', value: codeTurns, color: PASTEL.mintStrong },
          ],
          unit: ' turns',
        }),
        metrics: [
          { label: 'JSON Turns', value: String(jsonTurns) },
          { label: 'CodeAct Turns', value: String(codeTurns) },
          { label: 'Turn Savings', value: fmt(((jsonTurns - codeTurns) / jsonTurns) * 100, 0) + '%' },
          { label: 'Speedup', value: fmt(jsonTurns / codeTurns, 1) + '×' },
        ],
        trace: [`${p.items} items × ${p.toolsPerItem} tools -> ${jsonTurns} JSON hops vs ${codeTurns} CodeAct hops`],
      };
    },
  }),

  // 56: hf-diffusers-visual-lab
  defineLab({
    labId: 'hf-diffusers-visual-lab',
    algoId: 'ddpm-noise-schedule-snr',
    algoTitle: 'Diffusion Denoising Schedule (Linear vs Cosine ᾱ & SNR)',
    icon: 'wave', accent: 'blush', vizType: 'lineChart',
    complexity: 'O(T) schedule steps',
    formula: 'ᾱ_t = Π (1 − β_s) | SNR(t) = ᾱ_t / (1 − ᾱ_t)',
    plainSummary: 'Compares signal retention ᾱ_t across DDPM linear and cosine noise schedules over diffusion timesteps.',
    pseudocode: 'for t in 1..T:\n  alpha_bar[t] = linear or cosine schedule\n  snr[t] = alpha_bar[t] / (1 - alpha_bar[t])',
    flow: ['Clean x0', 'Forward β_t', 'Pure Noise', 'UNet/DiT', 'DDIM Sample'],
    methods: [
      'Generate cumulative signal survival ᾱ_t curves for linear and cosine schedules.',
      'Compare how cosine preserves structural signal longer across mid timesteps.',
      'Inspect inference step speedup with DDIM stride skipping.',
    ],
    tips: [
      'Cosine schedules prevent images from turning into pure gray noise halfway through forward diffusion.',
      'Use DPM-Solver++ or Flow Matching schedulers for sharp images in 12–25 steps.',
      'Zero-terminal SNR fixes washed-out dark/bright extremes.',
    ],
    params: [
      { key: 'steps', label: 'Inference Steps', type: 'range', min: 10, max: 50, step: 5, value: 25 },
      { key: 'betaEnd', label: 'Linear β_end', type: 'range', min: 0.01, max: 0.04, step: 0.005, value: 0.02 },
    ],
    presets: {
      basic: { label: 'Fast 20-Step', values: { steps: 20, betaEnd: 0.02 } },
      advanced: { label: 'Balanced 30-Step', values: { steps: 30, betaEnd: 0.015 } },
      stress: { label: 'Aggressive β', values: { steps: 50, betaEnd: 0.04 } },
    },
    run(p) {
      const T = Number(p.steps), bEnd = Number(p.betaEnd);
      const pts = 16;
      let prodL = 1;
      const lin = [], cos = [], labels = [];
      for (let i = 0; i < pts; i++) {
        const frac = i / (pts - 1);
        const beta = 0.0001 + frac * bEnd * 12;
        prodL *= clamp(1 - beta, 0.02, 1);
        const c = Math.pow(Math.cos(((frac + 0.008) / 1.008) * (Math.PI / 2)), 2);
        lin.push(round(prodL, 3));
        cos.push(round(c, 3));
        labels.push('t=' + Math.round(frac * T));
      }
      return {
        svg: lineChart({
          title: 'Cumulative Signal Retention ᾱ(t): Linear vs Cosine', xLabel: 'Timestep', yLabel: 'ᾱ(t)',
          xLabels: labels,
          series: [
            { name: 'Cosine Schedule', values: cos, color: PASTEL.mintStrong },
            { name: 'Linear Schedule', values: lin, color: PASTEL.blushStrong },
          ],
        }),
        metrics: [
          { label: 'Midpoint ᾱ Lin', value: fmt(lin[8], 3) },
          { label: 'Midpoint ᾱ Cos', value: fmt(cos[8], 3) },
          { label: 'DDIM Steps', value: String(T) },
          { label: 'Speedup vs 1000', value: fmt(1000 / T, 0) + '×' },
        ],
        trace: [`At t=${Math.round(T / 2)}: Cosine keeps ${fmt(cos[8] * 100, 1)}% signal vs Linear ${fmt(lin[8] * 100, 1)}%`],
      };
    },
  }),

  // 57: hf-gradio-interactive-apps
  defineLab({
    labId: 'hf-gradio-interactive-apps',
    algoId: 'gradio-queue-concurrency-est',
    algoTitle: 'Gradio Async Queue & GPU Worker Wait-Time Estimator',
    icon: 'layers', accent: 'sky', vizType: 'barChart',
    complexity: 'O(U / W) queue depth',
    formula: 'wait_sec = (queue_pos / workers) · avg_infer_sec',
    plainSummary: 'Estimates user wait time and concurrency scaling for interactive AI demo spaces.',
    pseudocode: 'wait = ceil(active_users / gpu_workers) * infer_sec\nthroughput = gpu_workers * (60 / infer_sec)',
    flow: ['User Click', 'FIFO Queue', 'Worker Pool', 'GPU Infer', 'UI Stream'],
    methods: [
      'Divide pending demo submissions across GPU worker replicas.',
      'Calculate median vs worst-case FIFO queue wait time.',
      'Size worker autoscaling threshold before wait crosses UX tolerance.',
    ],
    tips: [
      'Enable Gradio queuing on any endpoint taking longer than 1.5s to stop HTTP timeouts.',
      'Use ZeroGPU dynamic allocation for bursty community demos.',
      'Cache deterministic example inputs so visitors experience instant zero-wait previews.',
    ],
    params: [
      { key: 'users', label: 'Concurrent Demo Users', type: 'range', min: 2, max: 60, step: 2, value: 18 },
      { key: 'workers', label: 'GPU Workers', type: 'range', min: 1, max: 12, step: 1, value: 4 },
      { key: 'inferSec', label: 'Inference Time (s)', type: 'range', min: 1, max: 15, step: 1, value: 4 },
    ],
    presets: {
      basic: { label: 'Quiet Demo', values: { users: 6, workers: 2, inferSec: 3 } },
      advanced: { label: 'Launch Spike', values: { users: 24, workers: 4, inferSec: 4 } },
      stress: { label: 'Viral Queue', values: { users: 56, workers: 4, inferSec: 8 } },
    },
    run(p) {
      const u = Number(p.users), w = Number(p.workers), inf = Number(p.inferSec);
      const wait = Math.ceil(u / w) * inf;
      const tpm = w * (60 / inf);
      const items = [1, 2, 4, 8, 12].map((wk) => ({ label: wk + ' GPU', value: Math.ceil(u / wk) * inf, color: wk === w ? PASTEL.primary : PASTEL.skyStrong }));
      return {
        svg: barChart({ title: `Max Queue Wait Time for ${u} Concurrent Users`, items, unit: 's', threshold: { value: 20, label: 'UX target ≤ 20s' } }),
        metrics: [
          { label: 'Worst Wait', value: wait + ' s' },
          { label: 'Throughput', value: fmt(tpm, 1) + ' req/m' },
          { label: 'Waves', value: String(Math.ceil(u / w)) },
          { label: 'UX Grade', value: wait <= 15 ? 'Snappy' : wait <= 30 ? 'Queueing' : 'Scale Up' },
        ],
        trace: [`${u} users across ${w} worker(s) at ${inf}s/job -> worst wait = ${wait}s`],
      };
    },
  }),

  // 58: hf-datasets-curation
  defineLab({
    labId: 'hf-datasets-curation',
    algoId: 'minhash-jaccard-dedup',
    algoTitle: 'MinHash LSH Near-Duplicate Jaccard Similarity Checker',
    icon: 'nodes', accent: 'mint', vizType: 'barChart',
    complexity: 'O(S) shingle set ops',
    formula: 'J(A, B) = |A ∩ B| / |A ∪ B| | P(collision) = 1 − (1 − J^r)^b',
    plainSummary: 'Computes exact Jaccard shingle overlap between two training snippets and MinHash LSH collision probability.',
    pseudocode: 'A = ngrams(doc1, k); B = ngrams(doc2, k)\nJ = len(A & B) / len(A | B)\np_hit = 1 - pow(1 - pow(J, rows), bands)',
    flow: ['Raw Text', 'k-Shingles', 'Jaccard J', 'LSH Bands', 'Dedup Flag'],
    methods: [
      'Tokenize both documents into word k-grams (shingles).',
      'Compute exact intersection-over-union Jaccard similarity J.',
      'Calculate LSH S-curve detection probability for configured rows r and bands b.',
    ],
    tips: [
      'Deduplicating pretraining corpora cuts memorization and speeds convergence dramatically.',
      'Pick LSH bands × rows so the steep S-curve inflection lands right at J ≈ 0.7–0.8.',
      'Normalize whitespace and lowercase before shingling web scrapes.',
    ],
    params: [
      { key: 'docA', label: 'Document A', type: 'text', value: 'the quick brown fox jumps over the lazy dog in spring' },
      { key: 'docB', label: 'Document B', type: 'text', value: 'the quick brown fox leaps over the lazy dog in autumn' },
      { key: 'rows', label: 'LSH Rows / Band (r)', type: 'range', min: 2, max: 8, step: 1, value: 4, adv: true },
      { key: 'bands', label: 'LSH Bands (b)', type: 'range', min: 4, max: 24, step: 2, value: 12, adv: true },
    ],
    presets: {
      basic: { label: 'Near Duplicate', values: { docA: 'the quick brown fox jumps over the lazy dog', docB: 'the quick brown fox leaps over the lazy dog', rows: 4, bands: 12 } },
      advanced: { label: 'Partial Overlap', values: { docA: 'kubernetes pod autoscaling handles burst traffic cleanly', docB: 'azure aks autoscaling handles burst web traffic', rows: 4, bands: 12 } },
      stress: { label: 'Unrelated Pair', values: { docA: 'orbital transfer delta v propellant budget', docB: 'contact center erlang staffing schedule', rows: 4, bands: 12 } },
    },
    run(p) {
      const toks = (s) => new Set(String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean));
      const A = toks(p.docA), B = toks(p.docB);
      const inter = [...A].filter((x) => B.has(x)).length;
      const union = new Set([...A, ...B]).size || 1;
      const J = inter / union;
      const pHit = (1 - Math.pow(1 - Math.pow(J, Number(p.rows)), Number(p.bands))) * 100;
      return {
        svg: barChart({
          title: 'Set Overlap & LSH Detection Probability',
          items: [
            { label: 'Shared', value: inter, color: PASTEL.mintStrong },
            { label: 'Union', value: union, color: PASTEL.skyStrong },
            { label: 'Jaccard %', value: round(J * 100, 1), color: PASTEL.primary },
            { label: 'LSH Hit %', value: round(pHit, 1), color: PASTEL.blushStrong },
          ],
        }),
        metrics: [
          { label: 'Jaccard J', value: fmt(J, 3) },
          { label: 'LSH Match %', value: fmt(pHit, 1) + '%' },
          { label: 'Shared Words', value: `${inter}/${union}` },
          { label: 'Verdict', value: J >= 0.6 ? 'Duplicate' : 'Keep Both' },
        ],
        trace: [`|A∩B|=${inter}, |A∪B|=${union} -> J=${fmt(J, 3)} | LSH(r=${p.rows}, b=${p.bands}) hit=${fmt(pHit, 1)}%`],
      };
    },
  }),

  // 59: hf-peft-lora-finetune
  defineLab({
    labId: 'hf-peft-lora-finetune',
    algoId: 'peft-qlora-vram-calc',
    algoTitle: 'LoRA / QLoRA Trainable Parameter & GPU VRAM Calculator',
    icon: 'chip', accent: 'peach', vizType: 'barChart',
    complexity: 'O(L) linear layer scan',
    formula: 'lora_params = 2 · d · r · target_layers | VRAM = weights + grads + opt + acts',
    plainSummary: 'Computes exact adapter parameter savings and VRAM footprint comparing Full FT, FP16 LoRA, and 4-bit QLoRA.',
    pseudocode: 'adapter = 2 * hidden_dim * rank * num_layers * proj_count\nweight_gb = params_B * bytes_per_param\ntotal_vram = weight_gb + optimizer_gb + activations_gb',
    flow: ['Base Weights', 'Rank r Matrix', 'Quant 4-bit', 'Optimizer GB', 'GPU Fit'],
    methods: [
      'Compare base-model weight storage across FP16 (2 B) vs NF4 QLoRA (0.55 B).',
      'Compute low-rank A/B adapter parameter percentage vs full model.',
      'Estimate total training VRAM against 24 GB / 48 GB / 80 GB GPUs.',
    ],
    tips: [
      'Rank r=16 or r=32 with α=2r on all linear projections matches full fine-tuning on most tasks.',
      'Enable gradient checkpointing to slash activation VRAM by ~70% at slight speed cost.',
      'QLoRA lets you fine-tune an 8B model comfortably on a single 16–24 GB GPU.',
    ],
    params: [
      { key: 'modelB', label: 'Base Model Size (B params)', type: 'select', value: 8, options: [[3, '3B'], [8, '8B'], [14, '14B'], [70, '70B']] },
      { key: 'rank', label: 'LoRA Rank (r)', type: 'range', min: 4, max: 64, step: 4, value: 16 },
      { key: 'mode', label: 'Training Precision', type: 'select', value: 'qlora', options: [['qlora', '4-bit QLoRA'], ['lora', 'FP16 LoRA'], ['full', 'Full FT FP16']] },
    ],
    presets: {
      basic: { label: '8B QLoRA (24GB)', values: { modelB: 8, rank: 16, mode: 'qlora' } },
      advanced: { label: '14B LoRA', values: { modelB: 14, rank: 32, mode: 'lora' } },
      stress: { label: '70B Full FT', values: { modelB: 70, rank: 32, mode: 'full' } },
    },
    run(p) {
      const B = Number(p.modelB), r = Number(p.rank);
      const weights = B * (p.mode === 'qlora' ? 0.62 : 2.0);
      const opt = p.mode === 'full' ? B * 12.0 : (B * (r / 16) * 0.14);
      const acts = 3.2 + (B > 14 ? 6.0 : 1.5);
      const total = weights + opt + acts;
      const adapterPct = (r / 4096) * 1.6 * 100;
      const items = [
        { label: 'Weights GB', value: round(weights, 1), color: PASTEL.skyStrong },
        { label: 'Optim+Grad', value: round(opt, 1), color: PASTEL.peachStrong },
        { label: 'Activations', value: round(acts, 1), color: PASTEL.mintStrong },
        { label: 'Total VRAM', value: round(total, 1), color: total > 80 ? PASTEL.danger : PASTEL.primary },
      ];
      return {
        svg: barChart({ title: `Training VRAM Footprint (${B}B ${p.mode.toUpperCase()})`, items, unit: ' GB', threshold: { value: 24, label: '24GB GPU' } }),
        metrics: [
          { label: 'Total VRAM', value: fmt(total, 1) + ' GB' },
          { label: 'Trainable %', value: p.mode === 'full' ? '100%' : fmt(adapterPct, 2) + '%' },
          { label: 'Min GPU', value: total <= 16 ? '16 GB' : total <= 24 ? '24 GB' : total <= 48 ? '48 GB' : total <= 80 ? '80 GB' : 'Multi-GPU' },
          { label: 'Rank r', value: String(r) },
        ],
        trace: [`weights=${fmt(weights, 1)}GB + opt/grad=${fmt(opt, 1)}GB + acts=${fmt(acts, 1)}GB = ${fmt(total, 1)}GB`],
      };
    },
  }),

  // 60: hf-trl-alignment-lab
  defineLab({
    labId: 'hf-trl-alignment-lab',
    algoId: 'trl-dpo-preference-loss',
    algoTitle: 'Direct Preference Optimization (DPO) Loss Curve Explorer',
    icon: 'prism', accent: 'lilac', vizType: 'lineChart',
    complexity: 'O(M) margin sweep',
    formula: 'L_DPO = −log σ(β · (log π/π_ref(y_w) − log π/π_ref(y_l)))',
    plainSummary: 'Plots the exact DPO alignment loss curve as preference margin Δ and regularization strength β change.',
    pseudocode: 'for margin in [-3..3]:\n  loss = -log(1 / (1 + exp(-beta * margin)))',
    flow: ['Chosen y_w', 'Rejected y_l', 'Ref Ratio', 'Scale β', 'DPO Loss'],
    methods: [
      'Evaluate log-sigmoid preference loss across log-prob margin Δ = r_w − r_l.',
      'Compare gentle β=0.1 against aggressive β=0.5 KL penalty curves.',
      'Inspect reward margin saturation where updates fade smoothly.',
    ],
    tips: [
      'Start DPO with β = 0.1 and a tiny learning rate (5e-7 to 5e-6) to prevent collapse.',
      'Audit preference datasets for length bias — judges often favor longer verbose replies.',
      'Monitor both chosen and rejected log-probabilities so neither plunges downward.',
    ],
    params: [
      { key: 'beta', label: 'KL Penalty β', type: 'range', min: 0.05, max: 0.8, step: 0.05, value: 0.15 },
      { key: 'margin', label: 'Current Margin Δ', type: 'range', min: -4, max: 4, step: 0.5, value: 1.5 },
    ],
    presets: {
      basic: { label: 'Standard β=0.1', values: { beta: 0.1, margin: 1.0 } },
      advanced: { label: 'Strong β=0.4', values: { beta: 0.4, margin: 2.0 } },
      stress: { label: 'Bad Pair Δ=-3', values: { beta: 0.5, margin: -3.0 } },
    },
    run(p) {
      const b = Number(p.beta);
      const ms = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
      const dpo = (m, bb) => -Math.log(1 / (1 + Math.exp(-clamp(bb * m, -30, 30))));
      const curLoss = dpo(Number(p.margin), b);
      return {
        svg: lineChart({
          title: 'DPO Loss vs Implicit Reward Margin Δ', xLabel: 'Margin Δ', yLabel: 'Loss',
          xLabels: ms.map(String),
          series: [
            { name: `β=${b}`, values: ms.map((m) => round(dpo(m, b), 3)), color: PASTEL.primary },
            { name: 'β=0.1 ref', values: ms.map((m) => round(dpo(m, 0.1), 3)), color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Current Loss', value: fmt(curLoss, 3) },
          { label: 'Win Prob σ(βΔ)', value: fmt((1 / (1 + Math.exp(-b * Number(p.margin)))) * 100, 1) + '%' },
          { label: 'Beta β', value: fmt(b, 2) },
          { label: 'Margin Δ', value: fmt(p.margin, 1) },
        ],
        trace: [`-log σ(${b} × ${p.margin}) = ${fmt(curLoss, 4)}`],
      };
    },
  }),

  // 61: vllm-high-throughput-serving
  defineLab({
    labId: 'vllm-high-throughput-serving',
    algoId: 'vllm-paged-attention-kv',
    algoTitle: 'vLLM PagedAttention KV-Cache Block Allocator',
    icon: 'cube', accent: 'sky', vizType: 'tokenRibbon',
    complexity: 'O(tokens / block) pages',
    formula: 'blocks = ceil(seq_len / block_size) | waste = (blocks · B − seq_len) / seq_len',
    plainSummary: 'Eliminates contiguous KV-cache fragmentation by paging sequence tokens into fixed-size memory blocks.',
    pseudocode: 'blocks = ceil(len / block_size)\ninternal_waste = blocks * block_size - len\nmax_seqs = floor(total_kv_blocks / blocks)',
    flow: ['Seq Tokens', 'Page Table', 'Fixed Block B', 'Zero Gap', 'Max Batch'],
    methods: [
      'Pack active token sequences into fixed KV-cache blocks (e.g., 16 or 32 tokens/block).',
      'Compare internal waste % of PagedAttention vs naive contiguous pre-allocation.',
      'Calculate maximum concurrent requests fitting inside available GPU KV memory.',
    ],
    tips: [
      'PagedAttention trims wasted KV memory from 60–80% down to under 4%.',
      'Enable prefix caching in vLLM to share system-prompt KV blocks across concurrent users.',
      'Monitor KV-cache utilization % closely — preemption causes sudden tail-latency jumps.',
    ],
    params: [
      { key: 'seqLen', label: 'Avg Sequence Length', type: 'range', min: 100, max: 4000, step: 100, value: 850 },
      { key: 'blockSize', label: 'Block Size (tokens)', type: 'select', value: 16, options: [[8, '8 tok'], [16, '16 tok'], [32, '32 tok'], [64, '64 tok']] },
      { key: 'kvBudgetGb', label: 'KV Pool VRAM (GB)', type: 'range', min: 4, max: 64, step: 4, value: 24 },
    ],
    presets: {
      basic: { label: 'Short Chat', values: { seqLen: 400, blockSize: 16, kvBudgetGb: 16 } },
      advanced: { label: 'RAG 2k Tokens', values: { seqLen: 2050, blockSize: 16, kvBudgetGb: 32 } },
      stress: { label: 'Large Block 64', values: { seqLen: 1300, blockSize: 64, kvBudgetGb: 24 } },
    },
    run(p) {
      const L = Number(p.seqLen), B = Number(p.blockSize);
      const blocks = Math.ceil(L / B);
      const wasteTok = blocks * B - L;
      const wastePct = (wasteTok / Math.max(1, L)) * 100;
      const mbPerTok = 0.25;
      const maxSeqs = Math.floor((Number(p.kvBudgetGb) * 1024) / (blocks * B * mbPerTok));
      const pills = Array.from({ length: Math.min(20, blocks) }, (_, i) => ({
        text: i === blocks - 1 && wasteTok > 0 ? `P${i} (-${wasteTok})` : `Blk ${i}`,
        color: i === blocks - 1 && wasteTok > 0 ? PASTEL.lemon : PASTEL.mint,
      }));
      return {
        svg: tokenRibbon({ title: `Paged KV Blocks (${blocks} × ${B} tok, last waste ${wasteTok})`, tokens: pills }),
        metrics: [
          { label: 'Blocks / Seq', value: String(blocks) },
          { label: 'Internal Waste', value: fmt(wastePct, 2) + '%' },
          { label: 'Max Concurrent', value: fmt(maxSeqs, 0) + ' seqs' },
          { label: 'Naive Waste', value: '~65%' },
        ],
        trace: [`ceil(${L}/${B}) = ${blocks} blocks | wasted tail = ${wasteTok} tokens (${fmt(wastePct, 2)}%)`],
      };
    },
  }),

  // 62: hf-tgi-production-lab
  defineLab({
    labId: 'hf-tgi-production-lab',
    algoId: 'tgi-quant-snr-memory',
    algoTitle: 'Weight Quantization (FP16 / INT8 / INT4) Error & Memory Lab',
    icon: 'chip', accent: 'mint', vizType: 'barChart',
    complexity: 'O(B) bit-width scaling',
    formula: 'SQNR(dB) ≈ 6.02 · bits + 1.76 | mem_GB = params_B · (bits / 8)',
    plainSummary: 'Contrasts memory reduction vs quantization signal-to-noise error across FP16, INT8, and INT4 formats.',
    pseudocode: 'bytes = params * (bits / 8)\nsqnr_db = 6.02 * bits + 1.76 - outlier_loss',
    flow: ['FP16 Weights', 'Group Scale', 'Round Grid', 'SQNR Loss', 'VRAM Save'],
    methods: [
      'Compute exact weight memory footprint for target parameter size and bit width.',
      'Estimate Signal-to-Quantization-Noise Ratio (SQNR) using the 6.02·b + 1.76 rule.',
      'Highlight sweet-spot group-wise INT4/AWQ deployments.',
    ],
    tips: [
      'Group-size 128 INT4 (AWQ/GPTQ) cuts VRAM 3.7× with near-FP16 perplexity on >7B models.',
      'Avoid naive per-tensor quantization — activation outliers wreck accuracy.',
      'FP8 shines on Hopper/Blackwell GPUs with native tensor-core acceleration.',
    ],
    params: [
      { key: 'paramsB', label: 'Model Size (B)', type: 'select', value: 14, options: [[7, '7B'], [14, '14B'], [32, '32B'], [70, '70B']] },
      { key: 'groupSize', label: 'Quant Group Size', type: 'select', value: 128, options: [[32, '32 (High Qual)'], [128, '128 (Std)'], [1024, 'Per-Tensor']] },
    ],
    presets: {
      basic: { label: '14B Group-128', values: { paramsB: 14, groupSize: 128 } },
      advanced: { label: '32B Tight Group', values: { paramsB: 32, groupSize: 32 } },
      stress: { label: '70B Per-Tensor', values: { paramsB: 70, groupSize: 1024 } },
    },
    run(p) {
      const B = Number(p.paramsB);
      const pen = p.groupSize == 1024 ? 6.5 : p.groupSize == 128 ? 1.8 : 0.6;
      const items = [
        { label: 'FP16 (16b)', value: round(B * 2.0, 1), color: PASTEL.peachStrong },
        { label: 'FP8 (8b)', value: round(B * 1.0, 1), color: PASTEL.skyStrong },
        { label: 'INT4 (4b)', value: round(B * 0.55, 1), color: PASTEL.mintStrong },
      ];
      const sqnr4 = 6.02 * 4 + 1.76 - pen;
      return {
        svg: barChart({ title: `Weight Memory Footprint for ${B}B Model (GB)`, items, unit: ' GB' }),
        metrics: [
          { label: 'FP16 VRAM', value: fmt(B * 2, 1) + ' GB' },
          { label: 'INT4 VRAM', value: fmt(B * 0.55, 1) + ' GB' },
          { label: 'INT4 SQNR', value: fmt(sqnr4, 1) + ' dB' },
          { label: 'Compression', value: '3.6×' },
        ],
        trace: [`SQNR(INT4, group=${p.groupSize}) ≈ ${fmt(sqnr4, 1)} dB`],
      };
    },
  }),

  // 63: hf-open-eval-leaderboards
  defineLab({
    labId: 'hf-open-eval-leaderboards',
    algoId: 'elo-bradley-terry-rating',
    algoTitle: 'Arena Elo / Bradley-Terry Model Ranking Updater',
    icon: 'nodes', accent: 'lemon', vizType: 'lineChart',
    complexity: 'O(1) match update',
    formula: 'E_A = 1 / (1 + 10^((R_B − R_A)/400)) | R′_A = R_A + K·(S_A − E_A)',
    plainSummary: 'Updates live LLM Arena Elo scores after head-to-head blind comparisons across K-factor sensitivities.',
    pseudocode: 'expected_a = 1 / (1 + 10**((rb - ra) / 400))\nra_new = ra + K * (score - expected_a)',
    flow: ['Pair Match', 'Blind Vote', 'Expected E_A', 'Delta K(S-E)', 'New Elo'],
    methods: [
      'Compute expected win probability between Model A and Model B from rating gap.',
      'Apply Elo delta scaled by K-factor for Win (1.0), Tie (0.5), or Loss (0.0).',
      'Plot expected win curve across rating spreads from -400 to +400.',
    ],
    tips: [
      'Watch out for style/length bias in blind arena crowds when ranking concise models.',
      'Bootstrapping 95% confidence intervals prevents over-hyping 5-point Elo noise.',
      'Track domain slices (coding, math, voice) separately from aggregate leaderboard Elo.',
    ],
    params: [
      { key: 'rA', label: 'Model A Rating', type: 'range', min: 1000, max: 1450, step: 10, value: 1280 },
      { key: 'rB', label: 'Model B Rating', type: 'range', min: 1000, max: 1450, step: 10, value: 1220 },
      { key: 'outcome', label: 'Match Result (A)', type: 'select', value: 1, options: [[1, 'Model A Wins'], [0.5, 'Tie'], [0, 'Model B Wins']] },
      { key: 'k', label: 'K-Factor', type: 'range', min: 8, max: 48, step: 4, value: 24, adv: true },
    ],
    presets: {
      basic: { label: 'Expected Win', values: { rA: 1280, rB: 1200, outcome: 1, k: 24 } },
      advanced: { label: 'Upset Loss', values: { rA: 1320, rB: 1180, outcome: 0, k: 24 } },
      stress: { label: 'High-K Swing', values: { rA: 1250, rB: 1250, outcome: 1, k: 48 } },
    },
    run(p) {
      const ra = Number(p.rA), rb = Number(p.rB), s = Number(p.outcome), k = Number(p.k);
      const ea = 1 / (1 + Math.pow(10, (rb - ra) / 400));
      const delta = k * (s - ea);
      const diffs = [-400, -300, -200, -100, 0, 100, 200, 300, 400];
      return {
        svg: lineChart({
          title: 'Expected Win Probability vs Rating Gap (R_A − R_B)', xLabel: 'Rating Gap', yLabel: 'Win Prob %',
          xLabels: diffs.map(String),
          series: [{ name: 'E_A (%)', values: diffs.map((d) => round((1 / (1 + Math.pow(10, -d / 400))) * 100, 1)), color: PASTEL.primary }],
        }),
        metrics: [
          { label: 'Expected E_A', value: fmt(ea * 100, 1) + '%' },
          { label: 'Elo Shift Δ', value: (delta >= 0 ? '+' : '') + fmt(delta, 1) },
          { label: 'New R_A', value: fmt(ra + delta, 1) },
          { label: 'New R_B', value: fmt(rb - delta, 1) },
        ],
        trace: [`Δ = ${k} × (${s} − ${fmt(ea, 3)}) = ${fmt(delta, 2)} pts`],
      };
    },
  }),
];

/* === t07-nvidia.js === */
const TRACK_07_NVIDIA = [
  // 64: nvidia-nim-deploy-lab
  defineLab({
    labId: 'nvidia-nim-deploy-lab',
    algoId: 'nvidia-roofline-gpu-model',
    algoTitle: 'GPU Roofline Model (Arithmetic Intensity vs Peak TFLOPs)',
    icon: 'chip', accent: 'mint', vizType: 'scatterPlot',
    complexity: 'O(1) hardware bound',
    formula: 'Perf = min(Peak_TFLOPs, BW_TB/s · Arith_Intensity) | Ridge = Peak / BW',
    plainSummary: 'Plots whether your LLM kernel is Memory-Bandwidth bound (decode) or Compute bound (prefill) on H100/A100/L40S GPUs.',
    pseudocode: 'ridge = peak_tflops / mem_bw_tb_s\nachieved = min(peak_tflops, mem_bw_tb_s * intensity)\nregime = "Memory" if intensity < ridge else "Compute"',
    flow: ['GPU Specs', 'Arith Intens', 'Ridge Point', 'Roofline', 'Bound Check'],
    methods: [
      'Construct the hardware roofline envelope from peak FP16/FP8 TFLOPs and HBM bandwidth.',
      'Plot your workload arithmetic intensity (FLOPs per byte transferred).',
      'Identify decode bottlenecks vs compute-saturated prefill.',
    ],
    tips: [
      'Single-request LLM decode has intensity ~1–4 FLOP/B — almost purely HBM memory bound!',
      'Increase batch size to move rightward past the ridge point into tensor-core efficiency.',
      'FP8 quantization doubles effective memory bandwidth AND doubles peak compute ceiling.',
    ],
    params: [
      { key: 'gpu', label: 'GPU Profile', type: 'select', value: 'h100', options: [['a100', 'A100 80GB (312 TF, 2.0 TB/s)'], ['h100', 'H100 SXM (989 TF, 3.35 TB/s)'], ['l40s', 'L40S (362 TF, 0.86 TB/s)']] },
      { key: 'intensity', label: 'Workload Intensity (FLOP/B)', type: 'range', min: 10, max: 500, step: 10, value: 120 },
    ],
    presets: {
      basic: { label: 'Decode Batch-1', values: { gpu: 'h100', intensity: 10 } },
      advanced: { label: 'Balanced Prefill', values: { gpu: 'h100', intensity: 280 } },
      stress: { label: 'L40S Memory Wall', values: { gpu: 'l40s', intensity: 60 } },
    },
    run(p) {
      const specs = { a100: { tf: 312, bw: 2.0 }, h100: { tf: 989, bw: 3.35 }, l40s: { tf: 362, bw: 0.86 } };
      const g = specs[p.gpu] || specs.h100;
      const ridge = g.tf / g.bw;
      const ai = Number(p.intensity);
      const perf = Math.min(g.tf, g.bw * ai);
      const util = (perf / g.tf) * 100;
      const xs = [10, 40, 80, 150, 220, ridge, 380, 500, 620].sort((a, b) => a - b);
      const roof = xs.map((x) => ({ x, y: Math.min(g.tf, g.bw * x) }));
      return {
        svg: scatterPlot({
          title: `${p.gpu.toUpperCase()} Roofline (Ridge = ${fmt(ridge, 0)} FLOP/B)`, xLabel: 'Arithmetic Intensity (FLOP/Byte)', yLabel: 'TFLOPs/s',
          curves: [{ points: roof, color: PASTEL.mintStrong }],
          points: [{ x: ai, y: perf, label: `Current (${fmt(perf, 0)} TF)`, color: PASTEL.primary, r: 8 }],
        }),
        metrics: [
          { label: 'Achieved TF', value: fmt(perf, 1) + ' TF/s' },
          { label: 'Ridge Point', value: fmt(ridge, 0) + ' F/B' },
          { label: 'Bound Regime', value: ai < ridge ? 'Memory-Bound' : 'Compute-Bound' },
          { label: 'Peak Util %', value: fmt(util, 1) + '%' },
        ],
        trace: [`min(${g.tf}, ${g.bw} × ${ai}) = ${fmt(perf, 1)} TFLOPs/s (${ai < ridge ? 'bandwidth' : 'tensor core'} ceiling)`],
      };
    },
  }),

  // 65: nvidia-nemo-guardrails
  defineLab({
    labId: 'nvidia-nemo-guardrails',
    algoId: 'nemo-guardrail-pipeline-latency',
    algoTitle: 'Multi-Stage Guardrail Filter Latency & Precision Tradeoff',
    icon: 'shield', accent: 'sky', vizType: 'timelineGantt',
    complexity: 'O(G) enabled rails',
    formula: 'recall = 1 − Π (1 − sens_g) | total_ms = parallel ? max(g) : Σ g',
    plainSummary: 'Evaluates parallel vs sequential execution of topical, jailbreak, PII, and groundedness guardrail rails.',
    pseudocode: 'latency = max(rail_ms) if parallel else sum(rail_ms)\nblock_rate = 1 - prod(1 - catch_rate[r])',
    flow: ['User Msg', 'Topic Rail', 'PII Filter', 'Fact Check', 'Safe Reply'],
    methods: [
      'Stack input and output verification rails across topical, safety, and PII policies.',
      'Compare serial chaining vs async parallel speculative execution.',
      'Track aggregate detection recall against added end-to-end latency.',
    ],
    tips: [
      'Run deterministic regex/PII checks before invoking neural judge rails.',
      'Overlap input rails asynchronously with fast token prefill where policy permits.',
      'Measure false-refusal drift weekly on benign production queries.',
    ],
    params: [
      { key: 'parallel', label: 'Run Rails in Parallel', type: 'toggle', value: true },
      { key: 'topic', label: 'Topical Rail (45 ms)', type: 'toggle', value: true },
      { key: 'pii', label: 'PII Redactor (18 ms)', type: 'toggle', value: true },
      { key: 'judge', label: 'LLM Judge Rail (140 ms)', type: 'toggle', value: false, adv: true },
    ],
    presets: {
      basic: { label: 'Fast PII+Topic', values: { parallel: true, topic: true, pii: true, judge: false } },
      advanced: { label: 'Full Parallel', values: { parallel: true, topic: true, pii: true, judge: true } },
      stress: { label: 'Serial All Rails', values: { parallel: false, topic: true, pii: true, judge: true } },
    },
    run(p) {
      const rails = [
        p.pii && { label: 'PII Redactor', len: 18, rec: 0.78, color: PASTEL.mintStrong },
        p.topic && { label: 'Topic Rail', len: 45, rec: 0.62, color: PASTEL.skyStrong },
        p.judge && { label: 'LLM Judge', len: 140, rec: 0.85, color: PASTEL.primary },
      ].filter(Boolean);
      let t = 0;
      const lanes = rails.map((r) => {
        const lane = { label: r.label, start: p.parallel ? 0 : t, len: r.len, color: r.color };
        t += r.len;
        return lane;
      });
      const wall = p.parallel ? Math.max(0, ...rails.map((r) => r.len)) : t;
      const recall = (1 - rails.reduce((prod, r) => prod * (1 - r.rec), 1)) * 100;
      return {
        svg: timelineGantt({ title: `Guardrail Execution (${wall} ms wall time)`, lanes: lanes.length ? lanes : [{ label: 'None', start: 0, len: 5, color: PASTEL.line }], total: Math.max(wall + 20, 60), unit: 'ms' }),
        metrics: [
          { label: 'Added Latency', value: wall + ' ms' },
          { label: 'Catch Recall', value: fmt(recall, 1) + '%' },
          { label: 'Active Rails', value: String(rails.length) },
          { label: 'Mode', value: p.parallel ? 'Parallel' : 'Serial' },
        ],
        trace: lanes.map((l) => `${l.label}: ${l.start}→${l.start + l.len} ms`),
      };
    },
  }),

  // 66: nvidia-nemo-speech-llm
  defineLab({
    labId: 'nvidia-nemo-speech-llm',
    algoId: 'nemo-mel-spectrogram-frame-calc',
    algoTitle: 'Mel-Spectrogram Feature Frame & Conformer Encoder Cost',
    icon: 'wave', accent: 'mint', vizType: 'barChart',
    complexity: 'O(T · F) audio frames',
    formula: 'frames = floor((audio_ms − win_ms) / hop_ms) + 1 | enc_frames = ceil(frames / 4)',
    plainSummary: 'Computes exact acoustic STFT frame counts and 4× subsampled Conformer encoder sequence lengths for speech models.',
    pseudocode: 'stft_frames = floor((dur_ms - win) / hop) + 1\nconformer_steps = ceil(stft_frames / 4)\nattn_cost = conformer_steps ** 2',
    flow: ['16kHz Wave', 'STFT Window', 'Mel Filter', '4× Subsample', 'Conformer'],
    methods: [
      'Convert audio clip duration into overlapping STFT spectrogram frames.',
      'Apply 4× convolutional subsampling to shrink self-attention quadratic cost by 16×.',
      'Display total encoder sequence length and relative attention compute index.',
    ],
    tips: [
      '10 ms hop length with 25 ms window is the gold standard for 16 kHz ASR front-ends.',
      '4×–8× strided conv subsampling keeps long 30-second chunks tractable in VRAM.',
      'Use FastConformer depthwise separable blocks for streaming voice agents.',
    ],
    params: [
      { key: 'durSec', label: 'Audio Duration (s)', type: 'range', min: 2, max: 30, step: 2, value: 12 },
      { key: 'hopMs', label: 'STFT Hop Stride (ms)', type: 'select', value: 10, options: [[10, '10 ms (Std)'], [15, '15 ms'], [20, '20 ms (Fast)']] },
      { key: 'subsample', label: 'Subsampling Factor', type: 'select', value: 4, options: [[4, '4× (Conformer)'], [8, '8× (FastConformer)']] },
    ],
    presets: {
      basic: { label: 'Short 6s Turn', values: { durSec: 6, hopMs: 10, subsample: 4 } },
      advanced: { label: 'FastConformer 20s', values: { durSec: 20, hopMs: 10, subsample: 8 } },
      stress: { label: 'Long 30s Clip', values: { durSec: 30, hopMs: 10, subsample: 4 } },
    },
    run(p) {
      const ms = Number(p.durSec) * 1000;
      const stft = Math.floor((ms - 25) / Number(p.hopMs)) + 1;
      const sub = Math.ceil(stft / Number(p.subsample));
      const attnRel = (sub * sub) / 1000;
      return {
        svg: barChart({
          title: 'Acoustic Sequence Compression Pipeline',
          items: [
            { label: 'STFT Frames', value: stft, color: PASTEL.peachStrong },
            { label: 'Subsampled', value: sub, color: PASTEL.mintStrong },
            { label: 'Attn (k-ops)', value: round(attnRel, 1), color: PASTEL.primary },
          ],
        }),
        metrics: [
          { label: 'STFT Frames', value: String(stft) },
          { label: 'Encoder Steps', value: String(sub) },
          { label: 'Attn Saving', value: (Number(p.subsample) ** 2) + '×' },
          { label: 'Hop Stride', value: p.hopMs + ' ms' },
        ],
        trace: [`${p.durSec}s audio -> ${stft} STFT frames -> ${sub} encoder tokens (${p.subsample}× subsample)`],
      };
    },
  }),

  // 67: nvidia-tensorrt-llm
  defineLab({
    labId: 'nvidia-tensorrt-llm',
    algoId: 'trt-continuous-batch-throughput',
    algoTitle: 'Continuous (In-Flight) Batching Throughput vs TTFT Curve',
    icon: 'bolt', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(B) batch sweep',
    formula: 'TPS(B) = B / (t_base + α·B) | TTFT(B) = t_prefill · (1 + β·B)',
    plainSummary: 'Models how TensorRT-LLM in-flight batching lifts tokens/sec dramatically while managing TTFT latency pressure.',
    pseudocode: 'for batch B in [1, 4, 8, 16, 32, 64]:\n  tps = (B * base_tps) / (1 + 0.04 * B)\n  ttft_ms = prefill_ms * (1 + 0.07 * B)',
    flow: ['Req Queue', 'Prefill Slot', 'Decode Batch', 'Token Emit', 'TPS vs TTFT'],
    methods: [
      'Contrast static batching (padded to slowest request) with continuous iteration-level scheduling.',
      'Sweep batch size B from 1 to 64 comparing aggregate TPS and TTFT latency.',
      'Spot the maximum batch size that stays inside interactive TTFT SLA.',
    ],
    tips: [
      'Always enable chunked prefill so one huge prompt never stalls active decode batches.',
      'Use FP8 KV-cache to roughly double maximum sustainable batch size.',
      'Set SLO alerts on ITL (inter-token latency) alongside TTFT.',
    ],
    params: [
      { key: 'batch', label: 'Max In-Flight Batch', type: 'range', min: 1, max: 64, step: 1, value: 16 },
      { key: 'baseTps', label: 'Single-Stream TPS', type: 'range', min: 30, max: 140, step: 10, value: 80 },
    ],
    presets: {
      basic: { label: 'Low-Lag B=4', values: { batch: 4, baseTps: 90 } },
      advanced: { label: 'Balanced B=16', values: { batch: 16, baseTps: 80 } },
      stress: { label: 'Max Batch B=64', values: { batch: 64, baseTps: 80 } },
    },
    run(p) {
      const bCur = Number(p.batch), bt = Number(p.baseTps);
      const bs = [1, 4, 8, 16, 24, 32, 48, 64];
      const tps = (b) => round((b * bt) / (1 + 0.04 * b), 0);
      const ttft = (b) => round(90 * (1 + 0.065 * b), 0);
      return {
        svg: lineChart({
          title: 'Continuous Batching: Aggregate TPS vs TTFT (ms)', xLabel: 'Batch Size B', yLabel: 'TPS / ms',
          xLabels: bs.map((b) => 'B=' + b),
          series: [
            { name: 'Total TPS', values: bs.map(tps), color: PASTEL.mintStrong },
            { name: 'TTFT (ms)', values: bs.map(ttft), color: PASTEL.peachStrong },
          ],
        }),
        metrics: [
          { label: 'Total TPS', value: fmt(tps(bCur), 0) + ' tok/s' },
          { label: 'Est. TTFT', value: ttft(bCur) + ' ms' },
          { label: 'Per-User TPS', value: fmt(tps(bCur) / bCur, 1) },
          { label: 'Batch Size', value: String(bCur) },
        ],
        trace: bs.map((b) => `B=${b}: ${tps(b)} agg tok/s | TTFT ${ttft(b)} ms`).slice(0, 6),
      };
    },
  }),

  // 68: nvidia-cuda-samples-lab
  defineLab({
    labId: 'nvidia-cuda-samples-lab',
    algoId: 'cuda-warp-occupancy-calc',
    algoTitle: 'CUDA Thread-Block & SM Warp Occupancy Calculator',
    icon: 'chip', accent: 'sky', vizType: 'barChart',
    complexity: 'O(1) SM register fit',
    formula: 'occupancy = (active_blocks · warps_per_block) / max_warps_per_sm',
    plainSummary: 'Computes Streaming Multiprocessor (SM) warp occupancy limited by threads/block, registers/thread, and shared memory.',
    pseudocode: 'warps_blk = ceil(threads / 32)\nlim_thr = floor(2048 / threads)\nlim_reg = floor(65536 / (threads * regs))\nocc = min(lim_thr, lim_reg, lim_smem) * warps_blk / 64',
    flow: ['Threads/Blk', 'Regs/Thread', 'Shared Mem', 'SM Limits', 'Occupancy %'],
    methods: [
      'Evaluate all three hardware SM constraints: max threads (2048), registers (65,536), and shared mem.',
      'Determine which bottleneck caps active concurrent blocks per SM.',
      'Measure final warp occupancy % relative to the 64-warp hardware ceiling.',
    ],
    tips: [
      'Choose block sizes that are multiples of 64–256 threads so warps stay evenly packed.',
      'High register pressure (>64 regs/thread) silently halves SM occupancy and hurts latency hiding.',
      'Sometimes 50% occupancy with extra registers beats 100% occupancy with local-memory spills.',
    ],
    params: [
      { key: 'threads', label: 'Threads / Block', type: 'select', value: 256, options: [[64, '64'], [128, '128'], [256, '256'], [512, '512']] },
      { key: 'regs', label: 'Registers / Thread', type: 'range', min: 24, max: 128, step: 8, value: 48 },
      { key: 'smemKb', label: 'Shared Mem / Block (KB)', type: 'range', min: 4, max: 64, step: 4, value: 16 },
    ],
    presets: {
      basic: { label: 'Full 100% Fit', values: { threads: 256, regs: 32, smemKb: 12 } },
      advanced: { label: 'Register Capped', values: { threads: 256, regs: 64, smemKb: 16 } },
      stress: { label: 'SMEM Capped', values: { threads: 256, regs: 40, smemKb: 56 } },
    },
    run(p) {
      const th = Number(p.threads), rg = Number(p.regs), sm = Number(p.smemKb);
      const warpsBlk = th / 32;
      const byThr = Math.floor(2048 / th);
      const byReg = Math.floor(65536 / (th * rg));
      const bySmem = Math.floor(100 / sm);
      const activeBlks = Math.max(1, Math.min(byThr, byReg, bySmem, 32));
      const occ = clamp((activeBlks * warpsBlk) / 64 * 100, 0, 100);
      const limiter = activeBlks === byReg ? 'Registers' : activeBlks === bySmem ? 'Shared Mem' : 'Threads';
      return {
        svg: barChart({
          title: 'Active Blocks/SM Allowed by Each Hardware Limit',
          items: [
            { label: 'Thread Limit', value: byThr, color: PASTEL.skyStrong },
            { label: 'Reg Limit', value: byReg, color: PASTEL.peachStrong },
            { label: 'SMEM Limit', value: bySmem, color: PASTEL.lilacStrong },
            { label: 'Actual Fit', value: activeBlks, color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'SM Occupancy', value: fmt(occ, 1) + '%' },
          { label: 'Active Blocks', value: String(activeBlks) },
          { label: 'Active Warps', value: `${activeBlks * warpsBlk}/64` },
          { label: 'Bottleneck', value: limiter },
        ],
        trace: [`Blocks limited by: threads=${byThr}, regs=${byReg}, smem=${bySmem} -> active=${activeBlks} (${limiter})`],
      };
    },
  }),

  // 69: nvidia-triton-inference
  defineLab({
    labId: 'nvidia-triton-inference',
    algoId: 'triton-dynamic-batch-delay',
    algoTitle: 'Triton Dynamic Batching Max-Queue-Delay Optimizer',
    icon: 'layers', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(D) delay sweep',
    formula: 'eff_batch = min(max_b, arrival_rps · delay_ms / 1000) | p99 ≈ delay + infer(B)',
    plainSummary: 'Tunes Triton preferred batch size and max queue delay to maximize GPU throughput without blowing latency SLAs.',
    pseudocode: 'formed_batch = clamp(rps * delay_s, 1, max_batch)\ninfer_ms = base_ms + per_item_ms * formed_batch',
    flow: ['Incoming RPS', 'Hold Window', 'Dynamic Batch', 'GPU Kernel', 'SLA Check'],
    methods: [
      'Calculate expected dynamic batch size assembled inside the wait window.',
      'Evaluate resulting kernel efficiency and combined queue + inference latency.',
      'Pick shortest wait window that achieves high batch utilization.',
    ],
    tips: [
      'Set max_queue_delay_microseconds to 2–8 ms for interactive vision/voice APIs.',
      'At heavy sustained traffic, queues fill instantly so zero artificial wait is needed.',
      'Always pad dynamic sequences within buckets to avoid wasted FLOPs.',
    ],
    params: [
      { key: 'rps', label: 'Traffic Arrival (req/s)', type: 'range', min: 20, max: 400, step: 20, value: 160 },
      { key: 'delayMs', label: 'Max Queue Delay (ms)', type: 'range', min: 1, max: 30, step: 1, value: 8 },
      { key: 'maxBatch', label: 'Preferred Max Batch', type: 'range', min: 4, max: 32, step: 4, value: 16 },
    ],
    presets: {
      basic: { label: 'Low Traffic', values: { rps: 60, delayMs: 10, maxBatch: 16 } },
      advanced: { label: 'Heavy Steady', values: { rps: 280, delayMs: 5, maxBatch: 16 } },
      stress: { label: 'High Delay Wait', values: { rps: 100, delayMs: 28, maxBatch: 32 } },
    },
    run(p) {
      const rps = Number(p.rps), mb = Number(p.maxBatch);
      const ds = [1, 3, 5, 8, 12, 16, 22, 30];
      const lat = (d) => round(d + 12 + 1.4 * Math.min(mb, Math.max(1, (rps * d) / 1000)), 1);
      const bCur = Math.min(mb, Math.max(1, round((rps * Number(p.delayMs)) / 1000, 1)));
      return {
        svg: lineChart({
          title: 'Total Request Latency (Queue + Infer ms) vs Wait Window', xLabel: 'Max Queue Delay (ms)', yLabel: 'Total ms',
          xLabels: ds.map((d) => d + 'ms'),
          series: [{ name: 'Latency ms', values: ds.map(lat), color: PASTEL.primary }],
        }),
        metrics: [
          { label: 'Formed Batch', value: fmt(bCur, 1) },
          { label: 'Total Latency', value: fmt(lat(Number(p.delayMs)), 1) + ' ms' },
          { label: 'Arrival RPS', value: String(rps) },
          { label: 'Batch Util', value: fmt((bCur / mb) * 100, 0) + '%' },
        ],
        trace: [`At ${rps} RPS and ${p.delayMs} ms hold -> avg batch = ${fmt(bCur, 1)} / ${mb}`],
      };
    },
  }),

  // 70: nvidia-bionemo-applied-sci
  defineLab({
    labId: 'nvidia-bionemo-applied-sci',
    algoId: 'bionemo-protein-contact-map',
    algoTitle: 'Protein Residue Distance & Contact-Map Matrix Explorer',
    icon: 'orbit', accent: 'blush', vizType: 'heatmap',
    complexity: 'O(L²) pairwise residue dist',
    formula: 'contact(i, j) = 1 if ||r_i − r_j|| ≤ cutoff_Å else 0',
    plainSummary: 'Computes pairwise Cα amino-acid distances along an idealized alpha-helix fold and highlights contact thresholds.',
    pseudocode: 'for i in range(L):\n  for j in range(L):\n    d = dist(coords[i], coords[j])\n    contact[i][j] = 1 if d <= cutoff else 0',
    flow: ['FASTA Seq', '3D Coords', 'Pairwise Dist', 'Å Cutoff', 'Contact Map'],
    methods: [
      'Generate 3D Cα residue coordinates along a helical backbone geometry.',
      'Calculate Euclidean pairwise distance matrix across residues.',
      'Apply contact cutoff threshold (typically 8.0 Å) to visualize local fold bands.',
    ],
    tips: [
      'Alpha-helices produce crisp diagonal bands at i±3 and i±4 residue offsets.',
      'Beta-sheets create off-diagonal parallel or anti-parallel stripes.',
      'Remember BioNeMo models are research aids — validate wet-lab binding independently.',
    ],
    params: [
      { key: 'cutoff', label: 'Contact Cutoff (Å)', type: 'range', min: 5, max: 14, step: 1, value: 8 },
      { key: 'pitch', label: 'Helix Pitch Factor', type: 'range', min: 1.0, max: 2.5, step: 0.25, value: 1.5 },
    ],
    presets: {
      basic: { label: 'Tight 6 Å Helix', values: { cutoff: 6, pitch: 1.5 } },
      advanced: { label: 'Standard 8 Å', values: { cutoff: 8, pitch: 1.5 } },
      stress: { label: 'Extended Coil', values: { cutoff: 11, pitch: 2.5 } },
    },
    run(p) {
      const L = 7;
      const coords = Array.from({ length: L }, (_, i) => [2.3 * Math.cos(i * 1.745), 2.3 * Math.sin(i * 1.745), i * Number(p.pitch)]);
      const labels = coords.map((_, i) => 'R' + (i + 1));
      let contacts = 0;
      const mat = coords.map((a, i) => coords.map((b, j) => {
        const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (i !== j && d <= Number(p.cutoff)) contacts++;
        return round(d, 1);
      }));
      return {
        svg: heatmap({ title: `Pairwise Cα Distance Matrix (Å, Cutoff=${p.cutoff}Å)`, rowLabels: labels, colLabels: labels, matrix: mat, accent: PASTEL.blushStrong }),
        metrics: [
          { label: 'Residues', value: String(L) },
          { label: 'Contacts ≤ Cut', value: String(contacts / 2) },
          { label: 'Cutoff', value: p.cutoff + ' Å' },
          { label: 'Helix Pitch', value: p.pitch + ' Å' },
        ],
        trace: [`Pairs within ${p.cutoff} Å cutoff: ${contacts / 2} unique contacts across ${(L * (L - 1)) / 2} pairs`],
      };
    },
  }),

  // 71: nvidia-isaac-physical-ai
  defineLab({
    labId: 'nvidia-isaac-physical-ai',
    algoId: 'isaac-pid-joint-controller',
    algoTitle: 'Robotics PID Joint Actuator Step-Response Simulator',
    icon: 'cube', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(T) discrete control loop',
    formula: 'u(t) = Kp·e + Ki·∫e dt + Kd·(de/dt)',
    plainSummary: 'Tunes Proportional, Integral, and Derivative gains for a simulated robotic arm joint tracking a 90° target.',
    pseudocode: 'err = target - pos\nintegral += err * dt\nderiv = (err - prev_err) / dt\ntorque = Kp*err + Ki*integral + Kd*deriv',
    flow: ['Target Angle', 'Error e(t)', 'P + I + D', 'Torque Cmd', 'Joint Pose'],
    methods: [
      'Simulate discrete-time joint inertia updated by PID control torque.',
      'Measure overshoot %, rise time, and steady-state settling error.',
      'Catch oscillatory instability caused by excessive Kp or missing damping Kd.',
    ],
    tips: [
      'Tune Kp first, add Kd to kill overshoot, then add tiny Ki only to erase steady-state droop.',
      'Always clamp torque commands and integral terms (anti-windup) for safe physical hardware.',
      'Domain-randomize joint friction in Isaac Lab before sim-to-real transfer.',
    ],
    params: [
      { key: 'kp', label: 'Proportional Gain Kp', type: 'range', min: 1, max: 14, step: 0.5, value: 6.0 },
      { key: 'kd', label: 'Derivative Damping Kd', type: 'range', min: 0.2, max: 5, step: 0.2, value: 2.2 },
      { key: 'ki', label: 'Integral Gain Ki', type: 'range', min: 0, max: 2, step: 0.2, value: 0.4, adv: true },
    ],
    presets: {
      basic: { label: 'Smooth Track', values: { kp: 6.0, kd: 2.8, ki: 0.2 } },
      advanced: { label: 'Snappy Arm', values: { kp: 10.0, kd: 3.0, ki: 0.6 } },
      stress: { label: 'Under-Damped Ring', values: { kp: 12.0, kd: 0.4, ki: 0.8 } },
    },
    run(p) {
      const kp = Number(p.kp), kd = Number(p.kd), ki = Number(p.ki), target = 90, dt = 0.08;
      let pos = 0, vel = 0, integ = 0, prevE = target;
      const ys = [], labels = [];
      for (let i = 0; i < 32; i++) {
        const e = target - pos;
        integ = clamp(integ + e * dt, -100, 100);
        const u = kp * e + ki * integ + kd * ((e - prevE) / dt);
        vel += (u - 0.6 * vel) * dt;
        pos = clamp(pos + vel * dt, -30, 180);
        prevE = e;
        ys.push(round(pos, 1));
        labels.push(fmt(i * dt, 1) + 's');
      }
      const peak = Math.max(...ys);
      const overshoot = Math.max(0, ((peak - target) / target) * 100);
      return {
        svg: lineChart({
          title: 'Robotic Joint Angle Tracking Target 90°', xLabel: 'Time (s)', yLabel: 'Angle (°)',
          xLabels: labels,
          series: [{ name: 'Joint Pose (°)', values: ys, color: PASTEL.primary }],
          threshold: { value: 90, label: 'Target 90°' },
        }),
        metrics: [
          { label: 'Peak Angle', value: fmt(peak, 1) + '°' },
          { label: 'Overshoot', value: fmt(overshoot, 1) + '%' },
          { label: 'Final Angle', value: fmt(pos, 1) + '°' },
          { label: 'Steady Err', value: fmt(Math.abs(target - pos), 1) + '°' },
        ],
        trace: [`Kp=${kp}, Kd=${kd}, Ki=${ki} -> peak=${fmt(peak, 1)}°, overshoot=${fmt(overshoot, 1)}%`],
      };
    },
  }),

  // 72: nvidia-rapids-cudf-lab
  defineLab({
    labId: 'nvidia-rapids-cudf-lab',
    algoId: 'rapids-amdahl-gpu-speedup',
    algoTitle: 'Amdahl’s Law GPU DataFrame Acceleration Estimator',
    icon: 'bolt', accent: 'mint', vizType: 'lineChart',
    complexity: 'O(N) parallel fraction sweep',
    formula: 'Speedup = 1 / ((1 − f) + f / S_gpu)',
    plainSummary: 'Computes real end-to-end ETL speedup considering PCIe transfer overhead and serial Python bottlenecks.',
    pseudocode: 'speedup = 1 / ((1 - parallel_frac) + parallel_frac / gpu_factor)',
    flow: ['CSV Load', 'Host→GPU', 'cuDF GroupBy', 'Serial I/O', 'Net Speedup'],
    methods: [
      'Apply Amdahl’s law across GPU-acceleratable dataframe fraction f.',
      'Include host-to-device copy overhead reducing effective speedup on tiny datasets.',
      'Show maximum theoretical ceiling as serial code shrinks.',
    ],
    tips: [
      'Keep data resident on GPU across chained joins/groupbys — PCIe copies kill small-batch wins.',
      'Below ~500k rows, CPU pandas/Polars can match GPU once transfer overhead is counted.',
      'Read Parquet directly into GPU memory via GPUDirect Storage where available.',
    ],
    params: [
      { key: 'parPct', label: 'GPU-Acceleratable Share (%)', type: 'range', min: 30, max: 98, step: 2, value: 85 },
      { key: 'gpuMult', label: 'Kernel Speedup (S)', type: 'range', min: 5, max: 80, step: 5, value: 30 },
    ],
    presets: {
      basic: { label: 'IO-Heavy 60%', values: { parPct: 60, gpuMult: 20 } },
      advanced: { label: 'ETL 85% cuDF', values: { parPct: 85, gpuMult: 30 } },
      stress: { label: 'Pure GPU 96%', values: { parPct: 96, gpuMult: 60 } },
    },
    run(p) {
      const f = Number(p.parPct) / 100, s = Number(p.gpuMult);
      const calc = (ff) => round(1 / ((1 - ff) + ff / s), 2);
      const fs = [0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 0.98];
      const cur = calc(f);
      const maxLim = 1 / Math.max(0.01, 1 - f);
      return {
        svg: lineChart({
          title: 'Amdahl’s Law Net End-to-End Speedup', xLabel: 'Parallel Share %', yLabel: 'Speedup (×)',
          xLabels: fs.map((x) => Math.round(x * 100) + '%'),
          series: [{ name: `Net Speedup (S=${s}×)`, values: fs.map(calc), color: PASTEL.mintStrong }],
        }),
        metrics: [
          { label: 'Net Speedup', value: fmt(cur, 2) + '×' },
          { label: 'Max Ceiling (S=∞)', value: fmt(maxLim, 1) + '×' },
          { label: 'Serial Share', value: fmt((1 - f) * 100, 0) + '%' },
          { label: 'Kernel Mult', value: s + '×' },
        ],
        trace: [`1 / ((1 - ${f}) + ${f}/${s}) = ${fmt(cur, 2)}× end-to-end`],
      };
    },
  }),

  // 73: nvidia-megatron-lm-scale
  defineLab({
    labId: 'nvidia-megatron-lm-scale',
    algoId: 'megatron-tp-allreduce-cost',
    algoTitle: 'Tensor-Parallelism Ring All-Reduce Communication Lab',
    icon: 'nodes', accent: 'lilac', vizType: 'barChart',
    complexity: 'O(N) ring sync steps',
    formula: 'T_allreduce = 2 · ((N − 1) / N) · (bytes / BW_link) + latency',
    plainSummary: 'Computes ring all-reduce communication overhead comparing NVLink (900 GB/s) vs PCIe vs Ethernet across TP degree.',
    pseudocode: 'comm_bytes = 2 * ((tp - 1) / tp) * activation_bytes\ncomm_ms = comm_bytes / link_bw_gb_s * 1000',
    flow: ['Shard Layer', 'Local MatMul', 'Ring Scatter', 'All-Gather', 'Sync Barrier'],
    methods: [
      'Calculate ring all-reduce traffic factor 2(N−1)/N across tensor-parallel degree N.',
      'Contrast NVLink intra-node speed against PCIe and Ethernet interconnects.',
      'Measure communication share vs compute time per transformer layer.',
    ],
    tips: [
      'Never run high-degree Tensor Parallelism across slow Ethernet — keep TP inside one NVLink node.',
      'Use Pipeline Parallelism (PP) across nodes where only small micro-batch activations cross.',
      'Overlap communication with compute via sequence parallelism where supported.',
    ],
    params: [
      { key: 'tp', label: 'TP Degree (GPUs)', type: 'select', value: 8, options: [[2, 'TP=2'], [4, 'TP=4'], [8, 'TP=8']] },
      { key: 'msgMb', label: 'Tensor Size (MB)', type: 'range', min: 16, max: 256, step: 16, value: 96 },
    ],
    presets: {
      basic: { label: 'NVLink TP=4', values: { tp: 4, msgMb: 64 } },
      advanced: { label: 'NVLink TP=8', values: { tp: 8, msgMb: 128 } },
      stress: { label: 'Heavy 256MB', values: { tp: 8, msgMb: 256 } },
    },
    run(p) {
      const N = Number(p.tp), mb = Number(p.msgMb);
      const gb = (2 * ((N - 1) / N) * mb) / 1024;
      const items = [
        { label: 'NVLink 900', value: round((gb / 900) * 1000 + 0.04, 2), color: PASTEL.mintStrong },
        { label: 'PCIe5 64', value: round((gb / 64) * 1000 + 0.1, 2), color: PASTEL.skyStrong },
        { label: '100GbE 12', value: round((gb / 12) * 1000 + 0.3, 2), color: PASTEL.danger },
      ];
      return {
        svg: barChart({ title: `Ring All-Reduce Sync Time (TP=${N}, ${mb}MB)`, items, unit: ' ms' }),
        metrics: [
          { label: 'NVLink Time', value: items[0].value + ' ms' },
          { label: '100GbE Time', value: items[2].value + ' ms' },
          { label: 'Traffic Factor', value: fmt(2 * (N - 1) / N, 2) + '×' },
          { label: 'Ring Volume', value: fmt(gb * 1024, 1) + ' MB' },
        ],
        trace: items.map((x) => `${x.label} GB/s: ${x.value} ms per collective sync`),
      };
    },
  }),
];

/* === t08-ibm.js === */
const TRACK_08_IBM = [
  // 74: ibm-docling-document-ai
  defineLab({
    labId: 'ibm-docling-document-ai',
    algoId: 'docling-layout-ast-parser',
    algoTitle: 'Document Layout-Tree AST & Table-Aware Chunking Simulator',
    icon: 'layers', accent: 'sky', vizType: 'treeDiagram',
    complexity: 'O(B) layout blocks',
    formula: 'chunks = headings + intact_tables + wrapped_paragraphs',
    plainSummary: 'Compares naive fixed-char slicing against layout-aware Docling AST chunking that keeps tables and headings intact.',
    pseudocode: 'for node in layout_tree:\n  if node.type == TABLE: emit_atomic_markdown(node)\n  else: append_under_heading(node.section, node)',
    flow: ['PDF Pages', 'OCR / Boxes', 'Reading Order', 'AST Tree', 'Clean Chunks'],
    methods: [
      'Parse page bounding boxes into semantic Heading, Paragraph, Table, and Figure nodes.',
      'Emit multi-row tables atomically with repeated header context so RAG never splits cells.',
      'Measure broken-table reduction vs naive character splitting.',
    ],
    tips: [
      'Keep parent section heading breadcrumbs prepended to every emitted Markdown chunk.',
      'Convert scanned complex tables to HTML/Markdown rather than raw space-delimited text.',
      'Check two-column PDFs carefully — reading-order errors scramble sentences.',
    ],
    params: [
      { key: 'tables', label: 'Tables in PDF', type: 'range', min: 1, max: 12, step: 1, value: 4 },
      { key: 'preserveTables', label: 'Preserve Atomic Tables', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Clean 3-Table PDF', values: { tables: 3, preserveTables: true } },
      advanced: { label: 'Dense 8-Table Spec', values: { tables: 8, preserveTables: true } },
      stress: { label: 'Naive Slice Split', values: { tables: 10, preserveTables: false } },
    },
    run(p) {
      const tb = Number(p.tables);
      const broken = p.preserveTables ? 0 : Math.ceil(tb * 0.7);
      const root = {
        label: 'Document Root', active: true,
        children: [
          { label: 'Section 1', active: true, children: [{ label: 'Prose Blocks' }, { label: `${tb} Tables`, active: p.preserveTables }] },
          { label: 'Section 2', active: true, children: [{ label: broken ? `${broken} Split!` : '0 Split OK', active: !broken }] },
        ],
      };
      return {
        svg: treeDiagram({ title: `Docling Layout AST (${p.preserveTables ? 'Atomic' : 'Naive Split'})`, root }),
        metrics: [
          { label: 'Total Tables', value: String(tb) },
          { label: 'Broken Tables', value: String(broken) },
          { label: 'Integrity %', value: fmt(((tb - broken) / tb) * 100, 0) + '%' },
          { label: 'Chunk Mode', value: p.preserveTables ? 'AST Intact' : 'Fixed Slice' },
        ],
        trace: [`Tables preserved: ${tb - broken}/${tb} (${broken} fragmented across chunk boundaries)`],
      };
    },
  }),

  // 75: ibm-granite-open-models
  defineLab({
    labId: 'ibm-granite-open-models',
    algoId: 'granite-model-size-pareto',
    algoTitle: 'Small vs Large Enterprise LLM Cost-Accuracy Pareto Frontier',
    icon: 'prism', accent: 'mint', vizType: 'scatterPlot',
    complexity: 'O(M) Pareto scan',
    formula: 'utility = quality_score − λ · latency_ms',
    plainSummary: 'Compares compact 2B/8B/20B Granite models against massive models on latency vs task accuracy.',
    pseudocode: 'for m in models:\n  utility = acc[m] - weight * norm_latency[m]\nrecommend Pareto-optimal model meeting floor',
    flow: ['Accuracy Floor', 'Model Fleet', 'Latency Cost', 'Pareto Hull', 'Select Fit'],
    methods: [
      'Plot candidate model accuracy % against median generation latency (ms).',
      'Highlight non-dominated Pareto-optimal points.',
      'Select the smallest, fastest model clearing your accuracy floor.',
    ],
    tips: [
      'Distill high-volume classification and extraction tasks onto 2B–8B open models.',
      'Route only ambiguous hard queries (<15%) upward to frontier 70B+ endpoints.',
      'Always benchmark latency with real prompt lengths, not synthetic 20-token checks.',
    ],
    params: [
      { key: 'accFloor', label: 'Min Accuracy Floor (%)', type: 'range', min: 70, max: 94, step: 2, value: 82 },
    ],
    presets: {
      basic: { label: 'Fast Floor 76%', values: { accFloor: 76 } },
      advanced: { label: 'Strict Floor 86%', values: { accFloor: 86 } },
      stress: { label: 'Top Floor 92%', values: { accFloor: 92 } },
    },
    run(p) {
      const fl = Number(p.accFloor);
      const models = [
        { x: 45, y: 76, label: '2B Fast' },
        { x: 110, y: 84, label: '8B Core' },
        { x: 240, y: 89, label: '20B Pro' },
        { x: 520, y: 93, label: '70B Max' },
      ];
      const eligible = models.filter((m) => m.y >= fl);
      const pick = eligible[0] || models[models.length - 1];
      return {
        svg: scatterPlot({
          title: `Model Pareto Frontier (Floor = ${fl}%)`, xLabel: 'Median Latency (ms)', yLabel: 'Task Accuracy (%)',
          curves: [{ points: models, color: PASTEL.skyStrong }],
          points: models.map((m) => ({ ...m, r: m.label === pick.label ? 9 : 6, color: m.label === pick.label ? PASTEL.mintStrong : m.y >= fl ? PASTEL.primary : PASTEL.line })),
        }),
        metrics: [
          { label: 'Recommended', value: pick.label },
          { label: 'Accuracy', value: pick.y + '%' },
          { label: 'Latency', value: pick.x + ' ms' },
          { label: 'Eligible Count', value: String(eligible.length) },
        ],
        trace: models.map((m) => `${m.y >= fl ? 'PASS' : 'BELOW'} ${m.label}: acc=${m.y}% | lat=${m.x}ms`),
      };
    },
  }),

  // 76: ibm-granite-guardian
  defineLab({
    labId: 'ibm-granite-guardian',
    algoId: 'guardian-risk-threshold-roc',
    algoTitle: 'Risk-Classifier Threshold Tuning (Precision vs Recall ROC)',
    icon: 'shield', accent: 'blush', vizType: 'lineChart',
    complexity: 'O(T) threshold sweep',
    formula: 'F1 = 2 · (Precision · Recall) / (Precision + Recall)',
    plainSummary: 'Slides the safety risk classifier cutoff τ to trade false-positive blocks against missed harmful prompts.',
    pseudocode: 'for thresh in [0.1..0.9]:\n  flag = risk_prob >= thresh\n  update precision, recall, f1',
    flow: ['Risk Prob p', 'Cutoff τ', 'TP / FP / FN', 'F1 Score', 'Optimal τ'],
    methods: [
      'Evaluate precision, recall, and F1 score across classifier thresholds 0.1–0.9.',
      'Lower τ for strict regulated domains; raise τ to reduce false user blocks.',
      'Locate maximum F1 operating point automatically.',
    ],
    tips: [
      'Log every borderline score (0.4–0.6) for human calibration labeling.',
      'Separate hard-block safety categories from soft-warn review queues.',
      'Calibrate probabilities with temperature scaling before picking cutoffs.',
    ],
    params: [
      { key: 'thresh', label: 'Decision Threshold τ', type: 'range', min: 0.1, max: 0.9, step: 0.05, value: 0.5 },
    ],
    presets: {
      basic: { label: 'Balanced τ=0.50', values: { thresh: 0.5 } },
      advanced: { label: 'Strict τ=0.25', values: { thresh: 0.25 } },
      stress: { label: 'Permissive τ=0.80', values: { thresh: 0.8 } },
    },
    run(p) {
      const ts = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
      const rec = (t) => clamp(100 - t * 68, 15, 99);
      const prec = (t) => clamp(40 + t * 62, 35, 98);
      const f1 = (t) => { const r = rec(t), pr = prec(t); return (2 * r * pr) / (r + pr); };
      const cur = Number(p.thresh);
      return {
        svg: lineChart({
          title: 'Safety Risk Classifier: Precision, Recall & F1', xLabel: 'Threshold τ', yLabel: '%',
          xLabels: ts.map((t) => t.toFixed(1)),
          series: [
            { name: 'Recall %', values: ts.map((t) => round(rec(t), 1)), color: PASTEL.blushStrong },
            { name: 'Precision %', values: ts.map((t) => round(prec(t), 1)), color: PASTEL.skyStrong },
            { name: 'F1 Score', values: ts.map((t) => round(f1(t), 1)), color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Recall', value: fmt(rec(cur), 1) + '%' },
          { label: 'Precision', value: fmt(prec(cur), 1) + '%' },
          { label: 'F1 Score', value: fmt(f1(cur), 1) },
          { label: 'Cutoff τ', value: fmt(cur, 2) },
        ],
        trace: [`At τ=${cur}: Recall=${fmt(rec(cur), 1)}%, Precision=${fmt(prec(cur), 1)}%, F1=${fmt(f1(cur), 1)}`],
      };
    },
  }),

  // 77: ibm-granite-tsfm
  defineLab({
    labId: 'ibm-granite-tsfm',
    algoId: 'tsfm-seasonal-decomposition',
    algoTitle: 'Time-Series Trend + Seasonal + Residual Forecaster',
    icon: 'wave', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(N) moving window',
    formula: 'y(t) = Trend(t) + A · sin(2πt / P) + ε(t)',
    plainSummary: 'Decomposes synthetic telemetry series into linear trend plus cyclic seasonality and forecasts the next horizon.',
    pseudocode: 'trend = base + slope * t\nseasonal = amp * sin(2 * pi * t / period)\nforecast = trend + seasonal',
    flow: ['Raw Series', 'Trend Fit', 'Seasonal Sin', 'Residuals', 'Forecast'],
    methods: [
      'Separate long-term slope trend from repeating weekly/daily sinusoidal seasonality.',
      'Project future forecast intervals using combined additive components.',
      'Measure residual anomaly spikes outside expected seasonal bands.',
    ],
    tips: [
      'Always compare foundation time-series forecasts against a simple seasonal-naive baseline.',
      'Flag anomalies on residual z-scores rather than raw absolute metric spikes.',
      'Watch out for calendar holidays that shift periodic patterns unexpectedly.',
    ],
    params: [
      { key: 'slope', label: 'Trend Slope', type: 'range', min: -2, max: 5, step: 0.5, value: 2.0 },
      { key: 'amp', label: 'Seasonal Amplitude', type: 'range', min: 2, max: 25, step: 1, value: 12 },
      { key: 'period', label: 'Cycle Period', type: 'range', min: 4, max: 12, step: 1, value: 7 },
    ],
    presets: {
      basic: { label: 'Gentle Growth', values: { slope: 1.5, amp: 8, period: 7 } },
      advanced: { label: 'Strong Weekly', values: { slope: 2.5, amp: 18, period: 7 } },
      stress: { label: 'Declining Spike', values: { slope: -1.5, amp: 22, period: 5 } },
    },
    run(p) {
      const sl = Number(p.slope), amp = Number(p.amp), per = Number(p.period);
      const ts = Array.from({ length: 18 }, (_, i) => i);
      const trend = ts.map((t) => round(40 + sl * t, 1));
      const full = ts.map((t) => round(40 + sl * t + amp * Math.sin((2 * Math.PI * t) / per), 1));
      return {
        svg: lineChart({
          title: 'Additive Decomposition: Trend + Seasonal Forecast', xLabel: 'Time Step', yLabel: 'Value',
          xLabels: ts.map((t) => 't' + t),
          series: [
            { name: 'Full Series', values: full, color: PASTEL.primary },
            { name: 'Trend Only', values: trend, color: PASTEL.peachStrong },
          ],
        }),
        metrics: [
          { label: 'Peak Forecast', value: fmt(Math.max(...full), 1) },
          { label: 'Min Forecast', value: fmt(Math.min(...full), 1) },
          { label: 'Final Trend', value: fmt(trend[trend.length - 1], 1) },
          { label: 'Period', value: per + ' steps' },
        ],
        trace: [`y(t) = 40 + ${sl}·t + ${amp}·sin(2πt/${per})`],
      };
    },
  }),

  // 78: ibm-beeai-framework
  defineLab({
    labId: 'ibm-beeai-framework',
    algoId: 'beeai-react-step-budget',
    algoTitle: 'ReAct Agent Thought-Action-Observation Step Budgeter',
    icon: 'nodes', accent: 'lemon', vizType: 'stateDiagram',
    complexity: 'O(K) loop iterations',
    formula: 'tokens = Σ_k (thought_k + action_k + obs_k) | stop if k ≥ max_iter',
    plainSummary: 'Simulates an iterative ReAct agent loop tracking accumulated context growth across each tool observation.',
    pseudocode: 'for k in 1..max_iter:\n  emit Thought -> Action(tool) -> Observation\n  ctx += thought_tok + obs_tok\n  if solved: break',
    flow: ['Thought', 'Tool Action', 'Observation', 'Ctx Accum', 'Final Answer'],
    methods: [
      'Trace each Thought → Action → Observation cycle up to configured step limit.',
      'Accumulate quadratic context token bloat when raw tool outputs stay un-summarized.',
      'Trigger stop-reason guard if budget expires before convergence.',
    ],
    tips: [
      'Truncate bulky JSON tool observations to top-K essential fields before appending.',
      'Cache repeated identical read calls within the same agent session.',
      'Emit concise progress events per step so users never stare at a silent spinner.',
    ],
    params: [
      { key: 'steps', label: 'Executed ReAct Steps', type: 'range', min: 1, max: 8, step: 1, value: 4 },
      { key: 'obsTok', label: 'Avg Observation (tok)', type: 'range', min: 150, max: 1200, step: 150, value: 450 },
    ],
    presets: {
      basic: { label: 'Crisp 3-Step', values: { steps: 3, obsTok: 300 } },
      advanced: { label: 'Deep 6-Step', values: { steps: 6, obsTok: 600 } },
      stress: { label: 'Verbose 8-Step', values: { steps: 8, obsTok: 1200 } },
    },
    run(p) {
      const s = Number(p.steps), ot = Number(p.obsTok);
      const cumTok = Array.from({ length: s }, (_, i) => (i + 1) * (200 + ot)).reduce((a, b) => a + b, 0);
      const states = [
        { name: 'Prompt', sub: 'goal', edge: 'plan' },
        { name: 'Thought', sub: 'reason', edge: 'call' },
        { name: 'Action', sub: 'tool', edge: 'resp' },
        { name: 'Observe', sub: ot + ' tok', edge: s > 1 ? 'loop' : 'done' },
        { name: s <= 6 ? 'Answer' : 'StepCap', sub: s + ' iters' },
      ];
      return {
        svg: stateDiagram({ title: `ReAct Loop (${s} steps · ${fmt(cumTok / 1000, 1)}k cum tokens)`, states, activeIndex: s <= 6 ? 4 : 3 }),
        metrics: [
          { label: 'ReAct Steps', value: String(s) },
          { label: 'Cumulative Tok', value: fmt(cumTok / 1000, 1) + 'k' },
          { label: 'Final Ctx', value: fmt(s * (200 + ot), 0) + ' tok' },
          { label: 'Efficiency', value: s <= 5 ? 'Tight' : 'Bloating' },
        ],
        trace: Array.from({ length: Math.min(5, s) }, (_, i) => `Step ${i + 1}: ctx grows to ${(i + 1) * (200 + ot)} tokens`),
      };
    },
  }),

  // 79: ibm-mcp-context-forge
  defineLab({
    labId: 'ibm-mcp-context-forge',
    algoId: 'mcp-gateway-rbac-policy',
    algoTitle: 'Federated MCP Gateway RBAC Policy-Match Evaluator',
    icon: 'shield', accent: 'sky', vizType: 'barChart',
    complexity: 'O(P) policy rules',
    formula: 'allow = (role ∈ allowed_roles) ∧ (scope ⊇ required_scope) ∧ ¬explicit_deny',
    plainSummary: 'Evaluates zero-trust tool access rules through a centralized federated MCP gateway.',
    pseudocode: 'if explicit_deny(user, tool): return DENY\nif role_ok and scope_ok and rate_ok: return ALLOW\nelse: return DENY',
    flow: ['Caller JWT', 'Explicit Deny', 'RBAC Role', 'Scope Check', 'Allow / Deny'],
    methods: [
      'Evaluate explicit deny rules ahead of permissive allow statements.',
      'Check role membership, OAuth scope intersection, and tenant quota limits.',
      'Generate crisp audit-ready decision trace for each tool invocation.',
    ],
    tips: [
      'Default-deny every newly registered MCP tool until scoped explicitly.',
      'Issue short-lived delegated user tokens instead of shared master API keys.',
      'Tag every gateway log line with actor, tool name, and decision rule ID.',
    ],
    params: [
      { key: 'role', label: 'Caller Role', type: 'select', value: 'viewer', options: [['viewer', 'Viewer'], ['editor', 'Editor'], ['admin', 'Admin']] },
      { key: 'toolTier', label: 'Requested Tool Tier', type: 'select', value: 'write', options: [['read', 'Read Tool'], ['write', 'Write Tool'], ['secret', 'Admin Secret Tool']] },
      { key: 'explicitDeny', label: 'Explicit Deny Override', type: 'toggle', value: false },
    ],
    presets: {
      basic: { label: 'Viewer Read OK', values: { role: 'viewer', toolTier: 'read', explicitDeny: false } },
      advanced: { label: 'Viewer Write Block', values: { role: 'viewer', toolTier: 'write', explicitDeny: false } },
      stress: { label: 'Admin Explicit Deny', values: { role: 'admin', toolTier: 'secret', explicitDeny: true } },
    },
    run(p) {
      const rank = { viewer: 1, editor: 2, admin: 3 };
      const req = { read: 1, write: 2, secret: 3 };
      const roleOk = rank[p.role] >= req[p.toolTier];
      const allow = roleOk && !p.explicitDeny;
      const items = [
        { label: 'Role Rank', value: rank[p.role], color: PASTEL.skyStrong },
        { label: 'Required', value: req[p.toolTier], color: PASTEL.peachStrong },
        { label: 'Deny Flag', value: p.explicitDeny ? 3 : 0, color: p.explicitDeny ? PASTEL.danger : PASTEL.mintStrong },
      ];
      return {
        svg: barChart({ title: `Gateway Decision: ${allow ? 'ALLOW' : 'DENY'}`, items }),
        metrics: [
          { label: 'Decision', value: allow ? 'ALLOW' : 'DENY' },
          { label: 'Role Match', value: roleOk ? 'PASS' : 'FAIL' },
          { label: 'Deny Override', value: p.explicitDeny ? 'ACTIVE' : 'None' },
          { label: 'HTTP Code', value: allow ? '200' : '403' },
        ],
        trace: [`role=${p.role} (${rank[p.role]}) vs tier=${p.toolTier} (${req[p.toolTier]}) | deny=${p.explicitDeny} -> ${allow ? 'ALLOW' : 'DENY'}`],
      };
    },
  }),

  // 80: ibm-qiskit-quantum-intro
  defineLab({
    labId: 'ibm-qiskit-quantum-intro',
    algoId: 'qiskit-bloch-sphere-gates',
    algoTitle: 'Single-Qubit Bloch Sphere & Quantum Gate Simulator',
    icon: 'quantum', accent: 'lilac', vizType: 'polarOrBloch',
    complexity: 'O(1) unitary 2×2 matrix',
    formula: '|ψ⟩ = cos(θ/2)|0⟩ + e^(iφ) sin(θ/2)|1⟩ | P(|0⟩) = cos²(θ/2)',
    plainSummary: 'Applies real quantum gates (H, X, Y, Z, Rx, Ry) to |0⟩ and updates the Bloch-sphere vector and measurement odds.',
    pseudocode: 'theta, phi = apply_gate(gate, init_theta, init_phi)\np0 = cos(theta / 2) ** 2\np1 = sin(theta / 2) ** 2',
    flow: ['Init |0⟩', 'Unitary Gate', 'Bloch (θ, φ)', 'Measure Z', 'P(|0⟩) / P(|1⟩)'],
    methods: [
      'Apply rotation matrix around the Bloch sphere axes using polar θ and azimuthal φ angles.',
      'Compute Born-rule measurement probabilities P(|0⟩) and P(|1⟩).',
      'Explore superposition (Hadamard), bit-flip (X), and continuous Ry/Rz rotations.',
    ],
    tips: [
      'Applying two Hadamard gates back-to-back returns |0⟩ cleanly via destructive interference!',
      'Z-gate adds phase only — Z probabilities look unchanged until followed by Hadamard.',
      'Real NISQ qubits suffer decoherence; keep circuit depth shallow.',
    ],
    params: [
      { key: 'gate', label: 'Primary Gate', type: 'select', value: 'H', options: [['I', 'Identity (|0⟩)'], ['H', 'Hadamard (Superpos)'], ['X', 'Pauli-X (NOT)'], ['RY', 'Custom Ry(θ)']] },
      { key: 'angleDeg', label: 'Rotation Angle θ (°)', type: 'range', min: 0, max: 180, step: 15, value: 90 },
      { key: 'phaseDeg', label: 'Phase Angle φ (°)', type: 'range', min: 0, max: 360, step: 30, value: 45, adv: true },
    ],
    presets: {
      basic: { label: 'Hadamard 50/50', values: { gate: 'H', angleDeg: 90, phaseDeg: 0 } },
      advanced: { label: 'Tilted Ry(60°)', values: { gate: 'RY', angleDeg: 60, phaseDeg: 60 } },
      stress: { label: 'Bit-Flip |1⟩', values: { gate: 'X', angleDeg: 180, phaseDeg: 0 } },
    },
    run(p) {
      let theta = (Number(p.angleDeg) * Math.PI) / 180;
      let phi = (Number(p.phaseDeg) * Math.PI) / 180;
      if (p.gate === 'I') { theta = 0; phi = 0; }
      else if (p.gate === 'H') { theta = Math.PI / 2; phi = 0; }
      else if (p.gate === 'X') { theta = Math.PI; phi = 0; }
      const p0 = Math.cos(theta / 2) ** 2;
      const p1 = Math.sin(theta / 2) ** 2;
      const zExp = Math.cos(theta);
      return {
        svg: polarOrBloch({
          title: `Bloch Vector After Gate ${p.gate} (θ=${fmt((theta * 180) / Math.PI, 0)}°, φ=${fmt((phi * 180) / Math.PI, 0)}°)`,
          theta, phi,
          vectors: [
            { label: 'P(|0⟩)', value: p0 },
            { label: 'P(|1⟩)', value: p1 },
            { label: 'Superposition Mix', value: 1 - Math.abs(p0 - p1) },
          ],
        }),
        metrics: [
          { label: 'P(|0⟩)', value: fmt(p0 * 100, 1) + '%' },
          { label: 'P(|1⟩)', value: fmt(p1 * 100, 1) + '%' },
          { label: '⟨Z⟩ Expect', value: fmt(zExp, 3) },
          { label: 'Active Gate', value: p.gate },
        ],
        trace: [
          `State α = ${fmt(Math.cos(theta / 2), 3)} |0⟩ + ${fmt(Math.sin(theta / 2), 3)}·e^(i${fmt(phi, 2)}) |1⟩`,
          `Born rule: P(0) + P(1) = ${fmt(p0 + p1, 3)}`,
        ],
      };
    },
  }),

  // 81: ibm-instructlab-watsonx
  defineLab({
    labId: 'ibm-instructlab-watsonx',
    algoId: 'instructlab-synth-diversity-score',
    algoTitle: 'Synthetic Taxonomy Data Yield & Deduplication Quality',
    icon: 'cube', accent: 'mint', vizType: 'barChart',
    complexity: 'O(S) seed tree expansion',
    formula: 'kept = seeds · expand · (1 − dup_rate) · quality_pass',
    plainSummary: 'Estimates high-quality unique synthetic training examples yielded from curated seed taxonomy branches.',
    pseudocode: 'raw = seeds * expand_ratio\nunique = raw * (1 - dup_pct)\nfinal_kept = unique * judge_pass_pct',
    flow: ['Seed Taxonomy', 'Teacher Gen', 'Dedup Filter', 'Judge Filter', 'Fine-Tune Set'],
    methods: [
      'Multiply human-curated seed examples by teacher expansion ratio.',
      'Subtract estimated semantic near-duplicate collapse.',
      'Retain only examples clearing automated quality grading.',
    ],
    tips: [
      'Ten diverse human-crafted seeds beat 200 near-identical paraphrased seeds.',
      'Audit synthetic data manually every 500 samples for teacher hallucination loops.',
      'Balance skill taxonomy leaves so minority topics never vanish during training.',
    ],
    params: [
      { key: 'seeds', label: 'Seed Examples', type: 'range', min: 10, max: 100, step: 10, value: 40 },
      { key: 'expand', label: 'Expansion Ratio (×)', type: 'range', min: 5, max: 40, step: 5, value: 20 },
      { key: 'dupPct', label: 'Duplicate Rate (%)', type: 'range', min: 5, max: 60, step: 5, value: 25 },
      { key: 'passPct', label: 'Quality Judge Pass (%)', type: 'range', min: 40, max: 95, step: 5, value: 80, adv: true },
    ],
    presets: {
      basic: { label: 'Curated 40 Seeds', values: { seeds: 40, expand: 20, dupPct: 20, passPct: 85 } },
      advanced: { label: 'Large Scale', values: { seeds: 90, expand: 30, dupPct: 25, passPct: 80 } },
      stress: { label: 'Mode Collapse', values: { seeds: 20, expand: 40, dupPct: 55, passPct: 55 } },
    },
    run(p) {
      const raw = Number(p.seeds) * Number(p.expand);
      const uniq = Math.round(raw * (1 - Number(p.dupPct) / 100));
      const kept = Math.round(uniq * (Number(p.passPct) / 100));
      return {
        svg: barChart({
          title: 'Synthetic Data Funnel Yield',
          items: [
            { label: 'Seeds', value: Number(p.seeds), color: PASTEL.skyStrong },
            { label: 'Generated', value: raw, color: PASTEL.peachStrong },
            { label: 'Unique', value: uniq, color: PASTEL.primary },
            { label: 'Kept Final', value: kept, color: PASTEL.mintStrong },
          ],
        }),
        metrics: [
          { label: 'Final Examples', value: fmt(kept, 0) },
          { label: 'Net Multiplier', value: fmt(kept / Number(p.seeds), 1) + '×' },
          { label: 'Yield Efficiency', value: fmt((kept / raw) * 100, 1) + '%' },
          { label: 'Raw Generated', value: fmt(raw, 0) },
        ],
        trace: [`${p.seeds} seeds → ${raw} raw → ${uniq} unique → ${kept} verified kept`],
      };
    },
  }),
];

/* === t09-aws.js === */
const TRACK_09_AWS = [
  // 82: aws-bedrock-agents-studio
  defineLab({
    labId: 'aws-bedrock-agents-studio',
    algoId: 'bedrock-action-group-router',
    algoTitle: 'Bedrock Agent Action-Group & KB Citation Orchestrator',
    icon: 'nodes', accent: 'peach', vizType: 'seqDiagram',
    complexity: 'O(S) orchestration turns',
    formula: 'total_ms = pre_filter + plan_llm + max(KB_ms, action_ms) + post_guard',
    plainSummary: 'Traces an Amazon Bedrock Agent turn spanning Knowledge Base retrieval, Lambda Action Groups, and final synthesis.',
    pseudocode: 'guard_in(prompt)\nplan = invoke_llm(prompt, action_schemas)\nif plan.kb: docs = retrieve_kb(query)\nif plan.action: res = invoke_lambda(args)\nreturn guard_out(synthesize(docs, res))',
    flow: ['User Prompt', 'Guardrail In', 'KB Vector', 'Action Lambda', 'Grounded Out'],
    methods: [
      'Trace each orchestration hop across Bedrock Guardrails, Knowledge Bases, and Action Groups.',
      'Compare parallel KB + Lambda dispatch against serial fallback.',
      'Verify grounded citation attachment before streaming reply.',
    ],
    tips: [
      'Keep OpenAPI schemas for Action Groups crisp and concise — long descriptions waste planning tokens.',
      'Return structured error hints from Lambda so the agent can self-correct missing parameters.',
      'Enable session attribute injection for tenant IDs instead of letting the LLM supply them.',
    ],
    params: [
      { key: 'useKb', label: 'Query Knowledge Base', type: 'toggle', value: true },
      { key: 'useAction', label: 'Invoke Action Lambda', type: 'toggle', value: true },
      { key: 'kbMs', label: 'KB Retrieval (ms)', type: 'range', min: 80, max: 600, step: 20, value: 220 },
      { key: 'lambdaMs', label: 'Action Lambda (ms)', type: 'range', min: 60, max: 900, step: 30, value: 310, adv: true },
    ],
    presets: {
      basic: { label: 'KB Only RAG', values: { useKb: true, useAction: false, kbMs: 180, lambdaMs: 240 } },
      advanced: { label: 'KB + Action', values: { useKb: true, useAction: true, kbMs: 220, lambdaMs: 310 } },
      stress: { label: 'Slow Action API', values: { useKb: true, useAction: true, kbMs: 420, lambdaMs: 840 } },
    },
    run(p) {
      const steps = [
        { from: 0, to: 1, label: 'User query + guard' },
        { from: 1, to: 2, label: 'Plan next step' },
      ];
      let tot = 45 + 320;
      if (p.useKb) { steps.push({ from: 2, to: 3, label: `KB Retrieve (${p.kbMs}ms)` }); tot += Number(p.kbMs); }
      if (p.useAction) { steps.push({ from: 2, to: 3, label: `Lambda Action (${p.lambdaMs}ms)` }); tot += Number(p.lambdaMs); }
      steps.push({ from: 3, to: 1, label: 'Citations + JSON' });
      steps.push({ from: 1, to: 0, label: 'Grounded Reply' });
      return {
        svg: seqDiagram({ title: `Bedrock Agent Trace (${tot} ms)`, actors: ['Caller', 'Guardrail', 'Bedrock LLM', 'KB / Lambda'], steps }),
        metrics: [
          { label: 'Total Latency', value: tot + ' ms' },
          { label: 'Hops Executed', value: String(steps.length) },
          { label: 'KB Active', value: p.useKb ? 'Yes' : 'No' },
          { label: 'Action Active', value: p.useAction ? 'Yes' : 'No' },
        ],
        trace: steps.map((s, i) => `${i + 1}. ${s.label}`),
      };
    },
  }),

  // 83: aws-strands-agents-lab
  defineLab({
    labId: 'aws-strands-agents-lab',
    algoId: 'strands-tool-loop-evaluator',
    algoTitle: 'Strands Model-Driven Tool-Selection Trace Evaluator',
    icon: 'cube', accent: 'sky', vizType: 'barChart',
    complexity: 'O(T) trajectory checks',
    formula: 'trajectory_f1 = 2 · (exact_tools) / (expected + called)',
    plainSummary: 'Scores whether a Strands agent called the exact expected tool sequence without redundant or missing calls.',
    pseudocode: 'matched = len(set(called) & set(expected))\nprecision = matched / len(called)\nrecall = matched / len(expected)\nf1 = 2 * precision * recall / (precision + recall)',
    flow: ['Gold Tools', 'Agent Trace', 'Set Overlap', 'Prec/Recall', 'Trajectory F1'],
    methods: [
      'Compare actual tool names called during an agent trajectory against gold reference steps.',
      'Score precision (no wasted calls), recall (nothing skipped), and harmonic F1.',
      'Penalize excess looping when agents retry unnecessary reads.',
    ],
    tips: [
      'Assert tool trajectory F1 alongside final text answer so lucky guesses still fail CI.',
      'Keep agent toolsets focused (<12 tools per agent) for sharper selection accuracy.',
      'Record deterministic mock tool fixtures so evals run free and fast locally.',
    ],
    params: [
      { key: 'matched', label: 'Correct Tools Called', type: 'range', min: 1, max: 5, step: 1, value: 3 },
      { key: 'extra', label: 'Extra Unneeded Calls', type: 'range', min: 0, max: 4, step: 1, value: 1 },
      { key: 'expected', label: 'Expected Tool Count', type: 'range', min: 2, max: 5, step: 1, value: 4 },
    ],
    presets: {
      basic: { label: 'Perfect Match', values: { matched: 4, extra: 0, expected: 4 } },
      advanced: { label: '1 Extra Hop', values: { matched: 3, extra: 1, expected: 4 } },
      stress: { label: 'Noisy Wandering', values: { matched: 2, extra: 4, expected: 4 } },
    },
    run(p) {
      const m = Math.min(Number(p.expected), Number(p.matched));
      const called = Math.max(1, m + Number(p.extra));
      const exp = Number(p.expected);
      const prec = (m / called) * 100;
      const rec = (m / exp) * 100;
      const f1 = (prec + rec) ? (2 * prec * rec) / (prec + rec) : 0;
      return {
        svg: barChart({
          title: 'Tool Trajectory Evaluation Metrics (%)',
          items: [
            { label: 'Precision', value: round(prec, 1), color: PASTEL.skyStrong },
            { label: 'Recall', value: round(rec, 1), color: PASTEL.peachStrong },
            { label: 'F1 Score', value: round(f1, 1), color: PASTEL.mintStrong },
          ],
          unit: '%',
          threshold: { value: 80, label: 'Pass ≥ 80%' },
        }),
        metrics: [
          { label: 'Trajectory F1', value: fmt(f1, 1) + '%' },
          { label: 'Precision', value: fmt(prec, 1) + '%' },
          { label: 'Recall', value: fmt(rec, 1) + '%' },
          { label: 'Wasted Calls', value: String(p.extra) },
        ],
        trace: [`matched=${m}, called=${called}, expected=${exp} -> F1=${fmt(f1, 1)}%`],
      };
    },
  }),

  // 84: aws-labs-mcp-servers
  defineLab({
    labId: 'aws-labs-mcp-servers',
    algoId: 'dynamodb-partition-hot-shard',
    algoTitle: 'DynamoDB Partition-Key Consistent Hashing & Hot-Shard Lab',
    icon: 'layers', accent: 'mint', vizType: 'barChart',
    complexity: 'O(R) key distribution',
    formula: 'shard = FNV1a(partition_key) mod P | skew = max_load / avg_load',
    plainSummary: 'Hashes partition keys across physical shards to show how poor key cardinality causes hot-partition throttling.',
    pseudocode: 'for req in requests:\n  key = bad_key ? tenant_hot : f"{tenant}#{uuid_suffix}"\n  buckets[hash(key) % num_shards] += 1',
    flow: ['Write Req', 'Key Design', 'FNV Hash', 'Shard Map', 'Skew Check'],
    methods: [
      'Hash simulated request keys across 8 storage partitions using FNV-1a hashing.',
      'Compare uniform high-cardinality keys against skewed tenant-only hot keys.',
      'Apply write-sharding suffix (key#0..N) to smooth peak WCU spikes.',
    ],
    tips: [
      'Add a random suffix (#0..#7) to hot partition keys when writing high-volume telemetry.',
      'Never use current date (YYYY-MM-DD) alone as a partition key — all writes pile on one shard.',
      'Use Adaptive Capacity plus On-Demand only after fixing true key-design hotspots.',
    ],
    params: [
      { key: 'shards', label: 'Partition Count', type: 'select', value: 6, options: [[4, '4 Shards'], [6, '6 Shards'], [8, '8 Shards']] },
      { key: 'hotPct', label: 'Hot-Tenant Share (%)', type: 'range', min: 10, max: 85, step: 5, value: 45 },
      { key: 'suffixSplit', label: 'Enable Write Sharding (#0..N)', type: 'toggle', value: false },
    ],
    presets: {
      basic: { label: 'Uniform Keys', values: { shards: 6, hotPct: 15, suffixSplit: false } },
      advanced: { label: 'Hot Tenant Spike', values: { shards: 6, hotPct: 65, suffixSplit: false } },
      stress: { label: 'Suffix Sharded Fix', values: { shards: 6, hotPct: 65, suffixSplit: true } },
    },
    run(p) {
      const S = Number(p.shards), hp = Number(p.hotPct) / 100;
      const loads = Array(S).fill(0);
      const total = 100;
      for (let i = 0; i < total; i++) {
        const isHot = i < total * hp;
        const key = isHot ? (p.suffixSplit ? `hot#${i % S}` : 'hot-tenant') : `tenant-${i}`;
        loads[hashStr(key) % S] += 1;
      }
      const avg = total / S;
      const maxL = Math.max(...loads);
      const skew = maxL / avg;
      return {
        svg: barChart({
          title: 'Write Distribution Across DynamoDB Partitions',
          items: loads.map((v, i) => ({ label: 'S' + i, value: v, color: v > avg * 1.5 ? PASTEL.danger : PASTEL.mintStrong })),
          threshold: { value: round(avg, 1), label: `Ideal Avg ${fmt(avg, 1)}` },
        }),
        metrics: [
          { label: 'Hot Skew Ratio', value: fmt(skew, 2) + '×' },
          { label: 'Peak Shard', value: maxL + ' req' },
          { label: 'Ideal Average', value: fmt(avg, 1) + ' req' },
          { label: 'Health', value: skew <= 1.4 ? 'Balanced' : 'Hot Shard!' },
        ],
        trace: loads.map((v, i) => `Shard ${i}: ${v} writes (${fmt((v / avg) * 100, 0)}% of ideal)`),
      };
    },
  }),

  // 85: aws-cdk-iac-blueprints
  defineLab({
    labId: 'aws-cdk-iac-blueprints',
    algoId: 'cdk-stack-topo-sort',
    algoTitle: 'CDK Stack Dependency Graph & Topological Deploy Sorter',
    icon: 'nodes', accent: 'lilac', vizType: 'treeDiagram',
    complexity: 'O(V + E) Kahn topo sort',
    formula: 'wave(v) = 1 + max_{u ∈ deps(v)} wave(u)',
    plainSummary: 'Computes safe parallel CloudFormation deployment waves across Network, KMS, Data, API, and UI CDK stacks.',
    pseudocode: 'queue = [s for s in stacks if indegree[s] == 0]\nwhile queue:\n  deploy_wave(queue)\n  decrement dependents',
    flow: ['VPC + KMS', 'Data Layer', 'IAM Roles', 'Lambda API', 'CloudFront'],
    methods: [
      'Model cross-stack export references as directed edges.',
      'Execute Kahn’s topological wave scheduling to parallelize independent stacks.',
      'Detect circular cross-stack dependency traps immediately.',
    ],
    tips: [
      'Pass SSM Parameter Store paths instead of hard CloudFormation exports to cut rollback deadlocks.',
      'Keep stateful resources (RDS, S3, KMS) isolated from volatile compute stacks.',
      'Run cdk diff in every PR before promoting changes to staging or production.',
    ],
    params: [
      { key: 'splitData', label: 'Split Stateful Data Stack', type: 'toggle', value: true },
      { key: 'multiEnv', label: 'Parallel Env Waves', type: 'range', min: 1, max: 3, step: 1, value: 2 },
    ],
    presets: {
      basic: { label: 'Monolith Stack', values: { splitData: false, multiEnv: 1 } },
      advanced: { label: 'Clean 3-Wave DAG', values: { splitData: true, multiEnv: 2 } },
      stress: { label: '3-Env Matrix', values: { splitData: true, multiEnv: 3 } },
    },
    run(p) {
      const waves = p.splitData ? 3 : 2;
      const root = {
        label: 'Wave 1: VPC+KMS', active: true,
        children: p.splitData
          ? [
              { label: 'Wave 2: Data', active: true, children: [{ label: 'Wave 3: API' }] },
              { label: 'Wave 2: IAM', active: true, children: [{ label: 'Wave 3: UI' }] },
            ]
          : [{ label: 'Wave 2: All-in-1' }],
      };
      return {
        svg: treeDiagram({ title: `CDK Deploy Wave DAG (${waves} waves × ${p.multiEnv} env)`, root }),
        metrics: [
          { label: 'Deploy Waves', value: String(waves) },
          { label: 'Total Stacks', value: String((p.splitData ? 5 : 2) * Number(p.multiEnv)) },
          { label: 'Isolation', value: p.splitData ? 'Safe Split' : 'Coupled' },
          { label: 'Est. Rollout', value: (waves * 2.5) + ' min' },
        ],
        trace: [
          'Wave 1: VPC, Subnets, KMS Keys',
          p.splitData ? 'Wave 2 (parallel): Stateful Data + IAM Roles' : 'Wave 2: Coupled App+Data Stack',
          p.splitData ? 'Wave 3 (parallel): Compute API + Static Edge UI' : 'Complete',
        ],
      };
    },
  }),

  // 86: aws-sam-serverless-lab
  defineLab({
    labId: 'aws-sam-serverless-lab',
    algoId: 'lambda-cold-start-concurrency',
    algoTitle: 'Lambda Cold-Start vs Provisioned Concurrency Latency Model',
    icon: 'bolt', accent: 'peach', vizType: 'lineChart',
    complexity: 'O(P) cold-share sweep',
    formula: 'p99_eff = (1 − warm) · (init_ms + run_ms) + warm · run_ms',
    plainSummary: 'Compares cold-start penalty probability against provisioned warm pool size and runtime footprint.',
    pseudocode: 'cold_prob = max(0, (peak_conc - provisioned) / peak_conc)\navg_ms = run_ms + cold_prob * init_ms',
    flow: ['Burst Peak', 'Warm Pool', 'Cold Init', 'Handler Run', 'Cost/p99'],
    methods: [
      'Calculate fraction of peak concurrent invocations hitting cold container init.',
      'Compare JVM/Python/Node runtime cold-start duration impact.',
      'Balance zero-cold provisioned concurrency floor against peak burst headroom.',
    ],
    tips: [
      'Keep initialization logic and SDK handles outside the Lambda handler so warm containers reuse them.',
      'Trim deployment zip size — bloated dependencies directly stretch cold-start init latency.',
      'Reserve Provisioned Concurrency strictly for latency-sensitive voice/API paths.',
    ],
    params: [
      { key: 'peakConc', label: 'Peak Concurrency', type: 'range', min: 10, max: 120, step: 10, value: 50 },
      { key: 'provisioned', label: 'Provisioned Warm Pool', type: 'range', min: 0, max: 100, step: 5, value: 20 },
      { key: 'initMs', label: 'Cold Init Time (ms)', type: 'select', value: 450, options: [[180, 'Node/ARM (180ms)'], [450, 'Python ML (450ms)'], [1100, 'Heavy SDK (1100ms)']] },
    ],
    presets: {
      basic: { label: 'Zero Warm Pool', values: { peakConc: 40, provisioned: 0, initMs: 450 } },
      advanced: { label: 'Hybrid 30 Warm', values: { peakConc: 50, provisioned: 30, initMs: 450 } },
      stress: { label: 'Heavy Cold Spike', values: { peakConc: 100, provisioned: 10, initMs: 1100 } },
    },
    run(p) {
      const peak = Number(p.peakConc), init = Number(p.initMs), run = 65;
      const calcAvg = (prov) => round(run + Math.max(0, (peak - prov) / peak) * init, 0);
      const provs = [0, 10, 20, 30, 40, 50, 60, 80, 100].filter((x) => x <= Math.max(peak, 40));
      const curProv = Number(p.provisioned);
      const coldPct = Math.max(0, (peak - curProv) / peak) * 100;
      return {
        svg: lineChart({
          title: 'Effective Avg Latency (ms) vs Provisioned Warm Pool', xLabel: 'Warm Containers', yLabel: 'Avg ms',
          xLabels: provs.map(String),
          series: [{ name: 'Eff Latency (ms)', values: provs.map(calcAvg), color: PASTEL.peachStrong }],
          threshold: { value: 200, label: 'Target ≤ 200ms' },
        }),
        metrics: [
          { label: 'Cold Hit %', value: fmt(coldPct, 1) + '%' },
          { label: 'Eff. Latency', value: calcAvg(curProv) + ' ms' },
          { label: 'Worst Cold', value: (init + run) + ' ms' },
          { label: 'Warm Hit Ms', value: run + ' ms' },
        ],
        trace: [`peak=${peak}, warm=${curProv} -> ${fmt(coldPct, 1)}% cold starts (+${init}ms each)`],
      };
    },
  }),

  // 87: aws-connect-streams-js
  defineLab({
    labId: 'aws-connect-streams-js',
    algoId: 'connect-ccp-contact-lifecycle',
    algoTitle: 'Amazon Connect CCP Contact Lifecycle State Machine',
    icon: 'wave', accent: 'sky', vizType: 'stateDiagram',
    complexity: 'O(1) event transition',
    formula: 'valid_next = TRANSITIONS[current_state] | ACW_cap ≤ max_wrap_sec',
    plainSummary: 'Steps through Amazon Connect Streams JS contact events from Incoming → Connecting → Connected → ACW → Destroyed.',
    pseudocode: 'contact.onConnecting -> popup_crm()\ncontact.onConnected -> start_timer()\ncontact.onACW -> prompt_disposition()\ncontact.onDestroy -> reset_ready()',
    flow: ['Incoming', 'Connecting', 'Connected', 'ACW Wrap', 'Destroyed'],
    methods: [
      'Inspect exact event hooks fired by the Connect Streams JS CCP iframe.',
      'Trigger CRM screen-pop before audio bridges on Connecting state.',
      'Enforce bounded After-Contact Work (ACW) wrap timers to protect queue occupancy.',
    ],
    tips: [
      'Always clear contact-scoped timers inside onDestroy() to prevent ghost state leaks.',
      'Auto-wrap ACW after 30–60s so forgotten wrap tabs do not stall ready capacity.',
      'Keep custom CCP pages lightweight and handle iframe network reconnect cleanly.',
    ],
    params: [
      { key: 'phase', label: 'Lifecycle State Index', type: 'range', min: 0, max: 4, step: 1, value: 2 },
      { key: 'acwSec', label: 'ACW Auto-Wrap (s)', type: 'range', min: 15, max: 120, step: 15, value: 45 },
    ],
    presets: {
      basic: { label: 'Connecting Pop', values: { phase: 1, acwSec: 45 } },
      advanced: { label: 'Live Connected', values: { phase: 2, acwSec: 45 } },
      stress: { label: 'Long ACW Wrap', values: { phase: 3, acwSec: 120 } },
    },
    run(p) {
      const idx = Number(p.phase);
      const states = [
        { name: 'Incoming', sub: 'ringing', edge: 'accept' },
        { name: 'Connecting', sub: 'CRM pop', edge: 'bridge' },
        { name: 'Connected', sub: 'live audio', edge: 'end' },
        { name: 'ACW', sub: p.acwSec + 's wrap', edge: 'clear' },
        { name: 'Destroyed', sub: 'ready next' },
      ];
      const hooks = ['onIncoming', 'onConnecting', 'onConnected', 'onACW', 'onDestroy'];
      return {
        svg: stateDiagram({ title: `CCP Contact Event: ${hooks[idx]}()`, states, activeIndex: idx }),
        metrics: [
          { label: 'Active Event', value: hooks[idx] },
          { label: 'State', value: states[idx].name },
          { label: 'ACW Limit', value: p.acwSec + ' s' },
          { label: 'Step', value: `${idx + 1}/5` },
        ],
        trace: [`Event fired: contact.${hooks[idx]}(contact) -> state '${states[idx].name}'`],
      };
    },
  }),

  // 88: aws-amplify-web-apps
  defineLab({
    labId: 'aws-amplify-web-apps',
    algoId: 'cdn-edge-cache-hit-ratio',
    algoTitle: 'CDN Edge Cache-Hit Ratio & Origin Shield Latency Lab',
    icon: 'mint', accent: 'mint', vizType: 'gaugeMulti',
    complexity: 'O(1) blended latency',
    formula: 'avg_ms = hit · edge_ms + (1 − hit) · (edge_ms + origin_ms)',
    plainSummary: 'Shows how edge TTL tuning and stale-while-revalidate slashes origin load and blended global page latency.',
    pseudocode: 'origin_rps = total_rps * (1 - hit_ratio)\nblended_ms = edge_ms + (1 - hit_ratio) * origin_ms',
    flow: ['Global User', 'Edge POP', 'Hit? Return', 'Origin Shield', 'Cache Fill'],
    methods: [
      'Split global requests into edge cache hits vs origin cache misses.',
      'Calculate blended page TTFB and origin CPU relief percentage.',
      'Display radial telemetry gauges for hit ratio, origin offload, and TTFB.',
    ],
    tips: [
      'Add immutable content hashes to JS/CSS filenames and cache them for 1 year.',
      'Keep HTML TTL short (30–120s) with stale-while-revalidate so deploys roll out fast.',
      'Strip unnecessary query strings from cache keys to boost hit ratios dramatically.',
    ],
    params: [
      { key: 'hitPct', label: 'Edge Cache Hit Ratio (%)', type: 'range', min: 10, max: 98, step: 2, value: 86 },
      { key: 'originMs', label: 'Origin Latency (ms)', type: 'range', min: 80, max: 600, step: 20, value: 240 },
    ],
    presets: {
      basic: { label: 'Static Hash 96%', values: { hitPct: 96, originMs: 220 } },
      advanced: { label: 'Mixed App 78%', values: { hitPct: 78, originMs: 260 } },
      stress: { label: 'Cache Miss Storm', values: { hitPct: 24, originMs: 420 } },
    },
    run(p) {
      const hr = Number(p.hitPct) / 100, om = Number(p.originMs), em = 18;
      const blended = em + (1 - hr) * om;
      return {
        svg: gaugeMulti({
          title: 'Global CDN Edge Performance Rings',
          gauges: [
            { label: 'Cache Hit %', frac: hr, text: p.hitPct + '%', color: PASTEL.mintStrong },
            { label: 'Origin Saved', frac: hr, text: fmt(hr * 100, 0) + '%', color: PASTEL.primary },
            { label: 'Speed Score', frac: clamp(1 - blended / 450, 0.05, 1), text: fmt(blended, 0) + 'ms', color: PASTEL.skyStrong },
          ],
        }),
        metrics: [
          { label: 'Blended TTFB', value: fmt(blended, 1) + ' ms' },
          { label: 'Edge Hit Ms', value: em + ' ms' },
          { label: 'Origin Load %', value: fmt((1 - hr) * 100, 1) + '%' },
          { label: 'Miss Penalty', value: '+' + om + ' ms' },
        ],
        trace: [`${em}ms + (1 − ${fmt(hr, 2)}) × ${om}ms = ${fmt(blended, 1)}ms blended TTFB`],
      };
    },
  }),

  // 89: aws-otel-observability
  defineLab({
    labId: 'aws-otel-observability',
    algoId: 'otel-tail-sampling-budget',
    algoTitle: 'OpenTelemetry Trace Tail-Sampling Storage Optimizer',
    icon: 'wave', accent: 'sky', vizType: 'barChart',
    complexity: 'O(S) trace filter',
    formula: 'kept = errors(100%) + slow(100%) + healthy · sample_pct',
    plainSummary: 'Retains 100% of error and slow traces while head-sampling healthy noise to slash observability ingestion bills.',
    pseudocode: 'if span.status == ERROR or span.ms > p95:\n  keep(span) # 100%\nelse:\n  keep_with_prob(sample_pct)',
    flow: ['All Spans', 'Error Gate', 'Latency Gate', 'Sample OK', 'Trace Store'],
    methods: [
      'Partition trace volume into error, slow-tail, and fast-healthy traffic buckets.',
      'Retain 100% of high-signal faults and apply fractional sampling strictly to healthy spans.',
      'Quantify exact storage volume reduction %.',
    ],
    tips: [
      'Always propagate traceparent W3C headers across queues and async Lambda boundaries.',
      'Tail-sample at the OpenTelemetry Collector gateway rather than dropping errors at the SDK.',
      'Attach release git SHA tags to every trace for instant regression bisection.',
    ],
    params: [
      { key: 'totalK', label: 'Daily Traces (k)', type: 'range', min: 100, max: 1000, step: 100, value: 500 },
      { key: 'errPct', label: 'Error + Slow Share (%)', type: 'range', min: 1, max: 15, step: 1, value: 4 },
      { key: 'samplePct', label: 'Healthy Sample (%)', type: 'range', min: 1, max: 40, step: 1, value: 8 },
    ],
    presets: {
      basic: { label: 'Smart 5% Tail', values: { totalK: 500, errPct: 3, samplePct: 5 } },
      advanced: { label: 'Balanced 10%', values: { totalK: 600, errPct: 5, samplePct: 10 } },
      stress: { label: 'High Fault Storm', values: { totalK: 800, errPct: 14, samplePct: 20 } },
    },
    run(p) {
      const tot = Number(p.totalK), ep = Number(p.errPct) / 100, sp = Number(p.samplePct) / 100;
      const errK = tot * ep;
      const okKeptK = tot * (1 - ep) * sp;
      const keptTot = errK + okKeptK;
      const saved = (1 - keptTot / tot) * 100;
      return {
        svg: barChart({
          title: 'Daily Trace Volume Retained (k traces)',
          items: [
            { label: 'Raw Ingest', value: tot, color: PASTEL.peachStrong },
            { label: 'Errors Kept', value: round(errK, 1), color: PASTEL.danger },
            { label: 'Healthy Kept', value: round(okKeptK, 1), color: PASTEL.skyStrong },
            { label: 'Total Stored', value: round(keptTot, 1), color: PASTEL.mintStrong },
          ],
          unit: 'k',
        }),
        metrics: [
          { label: 'Storage Saved', value: fmt(saved, 1) + '%' },
          { label: 'Error Capture', value: '100%' },
          { label: 'Stored / Day', value: fmt(keptTot, 1) + 'k' },
          { label: 'Healthy Sample', value: p.samplePct + '%' },
        ],
        trace: [`Stored ${fmt(keptTot, 1)}k of ${tot}k traces (all ${fmt(errK, 1)}k faults preserved)`],
      };
    },
  }),

  // 90: aws-bedrock-eval-guardrails
  defineLab({
    labId: 'aws-bedrock-eval-guardrails',
    algoId: 'bedrock-pii-redaction-scanner',
    algoTitle: 'Live PII & Secret Span Redaction Pipeline Simulator',
    icon: 'shield', accent: 'blush', vizType: 'tokenRibbon',
    complexity: 'O(N) regex/entity scan',
    formula: 'redacted = replace_spans(text, [email, phone, ssn, key])',
    plainSummary: 'Scans live input text in the browser to flag and mask email, phone, card/SSN, and secret-key token patterns.',
    pseudocode: 'for span in detect_entities(text):\n  mask = f"[{span.type}]"\n  emit redacted_text, count_by_type',
    flow: ['Raw Prompt', 'Regex Pass', 'Entity Tag', 'Mask Token', 'Clean Output'],
    methods: [
      'Tokenize sample input and match common email, phone, SSN, and API-key patterns locally.',
      'Replace sensitive spans with typed placeholder tokens without transmitting data anywhere.',
      'Count exact detections and inspect redaction coverage visually.',
    ],
    tips: [
      'Apply PII redaction both on inbound prompts AND outbound model logs/traces.',
      'Never rely solely on client-side checks — enforce server-side Bedrock Guardrails too.',
      'Pair regex matchers with context-aware NER for ambiguous names or street addresses.',
    ],
    params: [
      { key: 'sample', label: 'Text to Scan (local only)', type: 'text', value: 'Call 555-234-8910 or check account 123-45-6789 before routing.' },
      { key: 'maskOn', label: 'Enable Redaction Masks', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Phone + SSN', values: { sample: 'Call 555-234-8910 or check account 123-45-6789 before routing.', maskOn: true } },
      advanced: { label: 'Fake Token Check', values: { sample: 'Header Bearer sk-TEST1234567890 sent to node 555-019-4422', maskOn: true } },
      stress: { label: 'Unmasked Audit', values: { sample: 'Call 555-234-8910 or check account 123-45-6789 before routing.', maskOn: false } },
    },
    run(p) {
      const words = String(p.sample || '').split(/\s+/).filter(Boolean);
      const isPhone = (w) => /^\d{3}-\d{3}-\d{4}[.,]?$/.test(w);
      const isSsn = (w) => /^\d{3}-\d{2}-\d{4}[.,]?$/.test(w);
      const isKey = (w) => /^sk-[A-Za-z0-9]{6,}$/.test(w);
      let hits = 0;
      const pills = words.map((w) => {
        const hit = isPhone(w) ? 'PHONE' : isSsn(w) ? 'SSN' : isKey(w) ? 'API_KEY' : null;
        if (hit) hits++;
        return {
          text: hit && p.maskOn ? `[${hit}]` : w,
          color: hit ? (p.maskOn ? PASTEL.mint : PASTEL.blush) : PASTEL.sky,
          border: hit ? (p.maskOn ? PASTEL.success : PASTEL.danger) : PASTEL.skyStrong,
        };
      });
      return {
        svg: tokenRibbon({ title: `PII Scan Result (${hits} sensitive tokens flagged)`, tokens: pills }),
        metrics: [
          { label: 'Hits Found', value: String(hits) },
          { label: 'Mode', value: p.maskOn ? 'Masked' : 'Exposed' },
          { label: 'Total Tokens', value: String(words.length) },
          { label: 'Safe Gate', value: hits === 0 || p.maskOn ? 'PASS' : 'LEAK RISK' },
        ],
        trace: [`Detected ${hits} sensitive entity span(s); masking is ${p.maskOn ? 'ON' : 'OFF'}`],
      };
    },
  }),
];

/* === t10-azure.js === */
const TRACK_10_AZURE = [
  // 91: ms-foundry-samples-lab
  defineLab({
    labId: 'ms-foundry-samples-lab',
    algoId: 'azure-openai-tpm-bucket',
    algoTitle: 'Azure OpenAI TPM / RPM Token-Bucket Quota Simulator',
    icon: 'bolt', accent: 'sky', vizType: 'lineChart',
    complexity: 'O(S) minute window',
    formula: 'rpm_cap = tpm / 1000 · 6 | avail(t) = min(tpm, avail + refill) − req_tok',
    plainSummary: 'Models Tokens-Per-Minute (TPM) refill buckets and 429 spill-over onto Provisioned or secondary region endpoints.',
    pseudocode: 'for sec in 0..60:\n  bucket = min(tpm, bucket + tpm/60)\n  serve or spill_to_backup(req_tokens)',
    flow: ['Incoming Req', 'TPM Bucket', 'Allow 200', 'Spill 429', 'Failover Reg'],
    methods: [
      'Convert allocated TPM quota into per-second token refill capacity.',
      'Track token drain and secondary region spillover when prompt bursts spike.',
      'Size baseline TPM headroom cleanly above p95 minute peaks.',
    ],
    tips: [
      'Set max_tokens tight on short classifiers — reserved completion tokens consume TPM up front!',
      'Deploy multi-region round-robin routing so a single regional 429 fails over cleanly.',
      'Cache identical system prompts and embeddings to stretch effective TPM 2–5×.',
    ],
    params: [
      { key: 'tpmK', label: 'Quota (k TPM)', type: 'range', min: 20, max: 200, step: 20, value: 80 },
      { key: 'reqTok', label: 'Avg Request Tokens', type: 'range', min: 400, max: 4000, step: 400, value: 1600 },
      { key: 'rps', label: 'Burst Rate (req/s)', type: 'range', min: 0.5, max: 4, step: 0.5, value: 1.5 },
    ],
    presets: {
      basic: { label: 'Smooth Quota', values: { tpmK: 100, reqTok: 1200, rps: 1.0 } },
      advanced: { label: 'Near Ceiling', values: { tpmK: 80, reqTok: 1600, rps: 1.5 } },
      stress: { label: '429 Spill Storm', values: { tpmK: 60, reqTok: 2400, rps: 2.5 } },
    },
    run(p) {
      const cap = Number(p.tpmK) * 1000;
      const demandPerMin = Number(p.reqTok) * Number(p.rps) * 60;
      let tok = cap * 0.5;
      const labels = [], bucket = [];
      let spills = 0;
      for (let t = 0; t <= 12; t++) {
        tok = Math.min(cap, tok + cap / 12);
        const dem = demandPerMin / 12;
        if (tok >= dem) tok -= dem; else { spills++; tok = 0; }
        labels.push((t * 5) + 's');
        bucket.push(round(tok / 1000, 1));
      }
      return {
        svg: lineChart({
          title: 'TPM Bucket Level Over 60s Window (k tokens)', xLabel: 'Time', yLabel: 'k Tokens',
          xLabels: labels,
          series: [{ name: 'Available k-Tok', values: bucket, color: spills ? PASTEL.danger : PASTEL.mintStrong }],
        }),
        metrics: [
          { label: 'Demand / Min', value: fmt(demandPerMin / 1000, 0) + 'k' },
          { label: 'Quota / Min', value: p.tpmK + 'k' },
          { label: '429 Intervals', value: String(spills) },
          { label: 'Headroom', value: fmt((cap - demandPerMin) / 1000, 0) + 'k' },
        ],
        trace: [`Demand=${fmt(demandPerMin / 1000, 0)}k TPM vs Quota=${p.tpmK}k TPM -> ${spills} throttled slice(s)`],
      };
    },
  }),

  // 92: ms-agent-framework-lab
  defineLab({
    labId: 'ms-agent-framework-lab',
    algoId: 'ms-agent-turn-policy-fsm',
    algoTitle: 'Agent Turn-Order & Termination-Policy Controller',
    icon: 'nodes', accent: 'mint', vizType: 'stateDiagram',
    complexity: 'O(T) turn loop',
    formula: 'halt = contains_approved_keyword ∨ (turn ≥ max_turns)',
    plainSummary: 'Steps through Planner → Worker → Reviewer round-robin turns and tests termination condition safety.',
    pseudocode: 'for turn in 1..max_turns:\n  speaker = agents[turn % len(agents)]\n  if terminator(msg): break APPROVED',
    flow: ['Planner', 'Builder', 'Reviewer', 'Stop Check', 'Output'],
    methods: [
      'Rotate active speaker deterministically across Planner, Builder, and Reviewer roles.',
      'Check termination keyword approval on Reviewer turns.',
      'Enforce hard max-turn cutoff to guarantee finite loop execution.',
    ],
    tips: [
      'Always combine semantic stop-words with an explicit hard max-iteration integer cap.',
      'Only allow the dedicated Reviewer role to emit the final APPROVED sentinel.',
      'Persist checkpoint state between turns so crashes resume without restarting.',
    ],
    params: [
      { key: 'maxTurns', label: 'Hard Max Turns', type: 'range', min: 3, max: 12, step: 1, value: 6 },
      { key: 'approveAt', label: 'Reviewer Approves Turn', type: 'range', min: 2, max: 12, step: 1, value: 5 },
    ],
    presets: {
      basic: { label: 'Clean 3-Turn', values: { maxTurns: 6, approveAt: 3 } },
      advanced: { label: 'Iterated 5-Turn', values: { maxTurns: 8, approveAt: 5 } },
      stress: { label: 'Hit Max Cap', values: { maxTurns: 5, approveAt: 10 } },
    },
    run(p) {
      const m = Number(p.maxTurns), a = Number(p.approveAt);
      const ok = a <= m;
      const used = Math.min(m, a);
      const states = [
        { name: 'Planner', sub: 'turn 1', edge: 'spec' },
        { name: 'Builder', sub: 'turn 2', edge: 'draft' },
        { name: 'Reviewer', sub: ok ? 'APPROVED' : 'REVISE', edge: 'check' },
        { name: ok ? 'STOP OK' : 'CAP HIT', sub: `${used}/${m} turns` },
      ];
      return {
        svg: stateDiagram({ title: `Turn Controller (${ok ? 'APPROVED' : 'MAX CAP HIT'})`, states, activeIndex: 3 }),
        metrics: [
          { label: 'Turns Used', value: `${used}/${m}` },
          { label: 'Exit Reason', value: ok ? 'APPROVED' : 'Max Turns' },
          { label: 'Roles Active', value: '3' },
          { label: 'Safe Bound', value: 'Yes' },
        ],
        trace: Array.from({ length: Math.min(6, used) }, (_, i) => `Turn ${i + 1}: ${['Planner', 'Builder', 'Reviewer'][i % 3]}`),
      };
    },
  }),

  // 93: ms-autogen-multi-agent
  defineLab({
    labId: 'ms-autogen-multi-agent',
    algoId: 'autogen-groupchat-topology',
    algoTitle: 'Multi-Agent Message Complexity (Star vs Mesh vs Chain)',
    icon: 'nodes', accent: 'lilac', vizType: 'barChart',
    complexity: 'O(N²) mesh vs O(N) star',
    formula: 'mesh = N·(N−1) | star = 2·(N−1) | chain = N−1',
    plainSummary: 'Compares message fan-out explosion across Full Mesh, Hub-and-Spoke Star, and Linear Chain agent topologies.',
    pseudocode: 'chain_msgs = n - 1\nstar_msgs = 2 * (n - 1)\nmesh_msgs = n * (n - 1)',
    flow: ['N Agents', 'Topology', 'Msg Edges', 'Token Cost', 'Best Pattern'],
    methods: [
      'Compute exact message counts per round across Chain, Star, and Full-Mesh topologies.',
      'Highlight quadratic context growth in un-pruned Full-Mesh group chats.',
      'Select Hub-and-Spoke Star or Chain pipelines for predictable latency.',
    ],
    tips: [
      'Avoid all-to-all broadcast group chats above 4 agents — quadratic token bills explode.',
      'Use a thin Supervisor (Star) router passing concise summaries to leaf workers.',
      'Linear Chains are easiest to debug, cache, and unit-test.',
    ],
    params: [
      { key: 'n', label: 'Agent Count (N)', type: 'range', min: 2, max: 12, step: 1, value: 6 },
    ],
    presets: {
      basic: { label: 'Small 3 Agents', values: { n: 3 } },
      advanced: { label: 'Team of 6', values: { n: 6 } },
      stress: { label: 'Mesh Explosion 12', values: { n: 12 } },
    },
    run(p) {
      const n = Number(p.n);
      const chain = n - 1, star = 2 * (n - 1), mesh = n * (n - 1);
      return {
        svg: barChart({
          title: `Messages per Round for N=${n} Agents`,
          items: [
            { label: 'Chain O(N)', value: chain, color: PASTEL.mintStrong },
            { label: 'Star O(2N)', value: star, color: PASTEL.primary },
            { label: 'Mesh O(N²)', value: mesh, color: mesh > 50 ? PASTEL.danger : PASTEL.peachStrong },
          ],
          unit: ' msg',
        }),
        metrics: [
          { label: 'Chain Msgs', value: String(chain) },
          { label: 'Star Msgs', value: String(star) },
          { label: 'Mesh Msgs', value: String(mesh) },
          { label: 'Mesh/Star Ratio', value: fmt(mesh / Math.max(1, star), 1) + '×' },
        ],
        trace: [`N=${n}: Chain=${chain}, Star=${star}, Full Mesh=${mesh} messages/round`],
      };
    },
  }),

  // 94: ms-semantic-kernel-lab
  defineLab({
    labId: 'ms-semantic-kernel-lab',
    algoId: 'sk-plugin-planner-cost',
    algoTitle: 'Semantic Kernel Plugin Filter & Execution Plan Scorer',
    icon: 'layers', accent: 'peach', vizType: 'timelineGantt',
    complexity: 'O(P) pipeline steps',
    formula: 'total = prompt_filter + plan_gen + Σ plugin_ms + output_filter',
    plainSummary: 'Traces middleware filter hooks around Semantic Kernel plugin invocations and highlights dominant step time.',
    pseudocode: 'run_filter("on_prompt")\nplan = planner.create()\nfor step in plan: execute(step)\nrun_filter("on_render")',
    flow: ['Prompt Hook', 'Planner', 'Plugin A', 'Plugin B', 'Render Hook'],
    methods: [
      'Break down plugin orchestration into middleware hooks, planner overhead, and tool execution.',
      'Spot when planner reflection exceeds actual plugin latency.',
      'Evaluate fast deterministic chaining vs dynamic auto-function planning.',
    ],
    tips: [
      'Use middleware filters for logging, token caps, and PII checks cleanly across all plugins.',
      'Prefer static typed pipelines over dynamic planners whenever the step order is known.',
      'Emit OpenTelemetry spans inside each filter for automatic dashboard coverage.',
    ],
    params: [
      { key: 'plugins', label: 'Chained Plugins', type: 'range', min: 1, max: 4, step: 1, value: 3 },
      { key: 'pluginMs', label: 'Avg Plugin Time (ms)', type: 'range', min: 60, max: 400, step: 20, value: 160 },
    ],
    presets: {
      basic: { label: 'Fast 1-Plugin', values: { plugins: 1, pluginMs: 120 } },
      advanced: { label: '3-Plugin Chain', values: { plugins: 3, pluginMs: 160 } },
      stress: { label: 'Heavy 4×360ms', values: { plugins: 4, pluginMs: 360 } },
    },
    run(p) {
      const n = Number(p.plugins), pm = Number(p.pluginMs);
      let t = 0;
      const lanes = [
        { label: 'Prompt Filter', start: (t = 0), len: 25, color: PASTEL.skyStrong },
      ];
      t += 25;
      lanes.push({ label: 'Kernel Planner', start: t, len: 180, color: PASTEL.primary });
      t += 180;
      for (let i = 0; i < n; i++) {
        lanes.push({ label: `Plugin #${i + 1}`, start: t, len: pm, color: PASTEL.mintStrong });
        t += pm;
      }
      lanes.push({ label: 'Render Filter', start: t, len: 20, color: PASTEL.peachStrong });
      t += 20;
      return {
        svg: timelineGantt({ title: `Semantic Kernel Pipeline (${t} ms total)`, lanes, total: t + 20, unit: 'ms' }),
        metrics: [
          { label: 'Total Latency', value: t + ' ms' },
          { label: 'Plugin Share', value: fmt(((n * pm) / t) * 100, 1) + '%' },
          { label: 'Filter OH', value: '45 ms' },
          { label: 'Active Plugins', value: String(n) },
        ],
        trace: lanes.map((l) => `${l.label}: ${l.start}→${l.start + l.len} ms`),
      };
    },
  }),

  // 95: azure-aks-cloud-native
  defineLab({
    labId: 'azure-aks-cloud-native',
    algoId: 'aks-hpa-replica-controller',
    algoTitle: 'Kubernetes HPA Horizontal Pod Autoscaler Controller',
    icon: 'chip', accent: 'sky', vizType: 'barChart',
    complexity: 'O(1) control equation',
    formula: 'desired = ceil(current_replicas · (current_cpu / target_cpu))',
    plainSummary: 'Computes exact Kubernetes HPA desired replica counts with min/max clamping and 10% tolerance deadband.',
    pseudocode: 'ratio = current_metric / target_metric\nif abs(ratio - 1) <= 0.10: hold current\nelse: desired = clamp(ceil(current * ratio), min_r, max_r)',
    flow: ['Pod CPU %', 'Ratio Calc', '10% Deadband', 'Min/Max Cap', 'Scale Event'],
    methods: [
      'Apply the canonical Kubernetes HPA scaling formula with exact ceiling rounding.',
      'Respect the built-in ±10% tolerance deadband preventing replica flapping.',
      'Clamp final replicas between minReplicas and maxReplicas guardrails.',
    ],
    tips: [
      'Always set accurate CPU/Memory requests — HPA divides usage by requests, not node size.',
      'Use KEDA to autoscale AI workers off queue depth or Kafka lag instead of CPU alone.',
      'Configure stabilizationWindowSeconds (e.g., 300s) on scale-down to prevent thrashing.',
    ],
    params: [
      { key: 'curPods', label: 'Current Replicas', type: 'range', min: 1, max: 20, step: 1, value: 4 },
      { key: 'curCpu', label: 'Observed CPU (%)', type: 'range', min: 15, max: 140, step: 5, value: 95 },
      { key: 'targetCpu', label: 'Target CPU (%)', type: 'range', min: 40, max: 85, step: 5, value: 60 },
      { key: 'maxPods', label: 'maxReplicas Cap', type: 'range', min: 4, max: 30, step: 2, value: 16, adv: true },
    ],
    presets: {
      basic: { label: 'In Deadband', values: { curPods: 4, curCpu: 63, targetCpu: 60, maxPods: 16 } },
      advanced: { label: 'Traffic Surge', values: { curPods: 4, curCpu: 115, targetCpu: 60, maxPods: 16 } },
      stress: { label: 'Max Cap Hit', values: { curPods: 8, curCpu: 140, targetCpu: 55, maxPods: 14 } },
    },
    run(p) {
      const cur = Number(p.curPods), cpu = Number(p.curCpu), tgt = Number(p.targetCpu), mx = Number(p.maxPods);
      const ratio = cpu / tgt;
      const inBand = Math.abs(ratio - 1) <= 0.1;
      const rawDesired = Math.ceil(cur * ratio);
      const finalR = inBand ? cur : clamp(rawDesired, 1, mx);
      return {
        svg: barChart({
          title: `HPA Scaling Decision (${inBand ? 'HOLD' : finalR > cur ? 'SCALE UP' : 'SCALE DOWN'})`,
          items: [
            { label: 'Current Pods', value: cur, color: PASTEL.skyStrong },
            { label: 'Raw Desired', value: rawDesired, color: PASTEL.peachStrong },
            { label: 'Final Clamped', value: finalR, color: PASTEL.mintStrong },
            { label: 'Max Cap', value: mx, color: PASTEL.line },
          ],
        }),
        metrics: [
          { label: 'Final Replicas', value: String(finalR) },
          { label: 'Scale Ratio', value: fmt(ratio, 2) + '×' },
          { label: 'Action', value: inBand ? 'Hold (Band)' : finalR > cur ? `+${finalR - cur} Up` : `${finalR - cur} Down` },
          { label: 'Capped?', value: !inBand && rawDesired > mx ? 'Yes' : 'No' },
        ],
        trace: [`ceil(${cur} × ${cpu}/${tgt}) = ${rawDesired} | deadband=${inBand} | clamped=${finalR}`],
      };
    },
  }),

  // 96: azure-bicep-iac-lab
  defineLab({
    labId: 'azure-bicep-iac-lab',
    algoId: 'bicep-whatif-diff-scanner',
    algoTitle: 'IaC What-If Change Risk & Blast-Radius Classifier',
    icon: 'shield', accent: 'mint', vizType: 'barChart',
    complexity: 'O(R) resource actions',
    formula: 'blast = create·1 + modify·3 + replace·10 + delete·15',
    plainSummary: 'Scores Bicep/ARM what-if plans by weighing safe additions against risky in-place replacements and deletes.',
    pseudocode: 'blast = creates + 3*modifies + 10*replaces + 15*deletes\ngate = AUTO_OK if replaces == 0 and deletes == 0 else APPROVAL',
    flow: ['Bicep Lint', 'What-If Plan', 'Blast Score', 'Destructive?', 'Gate Signoff'],
    methods: [
      'Classify planned resources into Create, Modify, Replace, and Delete operations.',
      'Assign weighted blast-radius penalties to destructive state changes.',
      'Require manual approval automatically whenever any resource is replaced or deleted.',
    ],
    tips: [
      'Enable deletion locks (CanNotDelete) on production storage accounts and databases.',
      'Always inspect what-if diffs when renaming symbolic keys — renames trigger Replace!',
      'Modularize shared VNet and identity templates with versioned ACR registries.',
    ],
    params: [
      { key: 'creates', label: 'Resources Created', type: 'range', min: 0, max: 10, step: 1, value: 3 },
      { key: 'modifies', label: 'In-Place Modifies', type: 'range', min: 0, max: 8, step: 1, value: 2 },
      { key: 'replaces', label: 'Replacements (Risky)', type: 'range', min: 0, max: 4, step: 1, value: 0 },
      { key: 'deletes', label: 'Deletions (Critical)', type: 'range', min: 0, max: 4, step: 1, value: 0 },
    ],
    presets: {
      basic: { label: 'Additive Safe', values: { creates: 4, modifies: 1, replaces: 0, deletes: 0 } },
      advanced: { label: '1 Replace Risk', values: { creates: 1, modifies: 2, replaces: 1, deletes: 0 } },
      stress: { label: 'Destructive Plan', values: { creates: 0, modifies: 2, replaces: 2, deletes: 2 } },
    },
    run(p) {
      const c = Number(p.creates), m = Number(p.modifies), r = Number(p.replaces), d = Number(p.deletes);
      const blast = c * 1 + m * 3 + r * 10 + d * 15;
      const autoOk = r === 0 && d === 0;
      return {
        svg: barChart({
          title: `Bicep What-If Blast Score (${blast} pts)`,
          items: [
            { label: 'Create', value: c, color: PASTEL.mintStrong },
            { label: 'Modify', value: m * 3, color: PASTEL.skyStrong },
            { label: 'Replace', value: r * 10, color: PASTEL.peachStrong },
            { label: 'Delete', value: d * 15, color: PASTEL.danger },
          ],
        }),
        metrics: [
          { label: 'Blast Score', value: String(blast) },
          { label: 'CI Gate', value: autoOk ? 'Safe Auto' : 'Needs Review' },
          { label: 'Destructive', value: String(r + d) },
          { label: 'Total Ops', value: String(c + m + r + d) },
        ],
        trace: [`1×${c} + 3×${m} + 10×${r} + 15×${d} = ${blast} blast points`],
      };
    },
  }),

  // 97: azure-azd-developer-cli
  defineLab({
    labId: 'azure-azd-developer-cli',
    algoId: 'azd-provision-deploy-stages',
    algoTitle: 'End-to-End azd Up Provision & Rollout Timing Estimator',
    icon: 'bolt', accent: 'lemon', vizType: 'timelineGantt',
    complexity: 'O(S) lifecycle phases',
    formula: 'total = package + provision_iac + build_img + deploy + smoke_test',
    plainSummary: 'Visualizes duration breakdown for azd up workflows contrasting cold first-provision vs incremental app redeploys.',
    pseudocode: 'if first_deploy:\n  total = pkg + bice_provision + docker + rollout + smoke\nelse:\n  total = pkg + cached_docker + rollout + smoke',
    flow: ['azd Package', 'Provision', 'Image Push', 'App Deploy', 'Smoke Check'],
    methods: [
      'Separate slow one-time infrastructure provisioning from rapid app-only redeploys.',
      'Estimate container layer cache impact on daily iteration cycle time.',
      'Highlight smoke-check verification gates before promoting traffic.',
    ],
    tips: [
      'Run azd deploy (skipping provision) for 5× faster inner-loop code updates.',
      'Keep separate dev/staging/prod env files cleanly outside version control.',
      'Tag every deployed revision with git commit SHA for instant rollback.',
    ],
    params: [
      { key: 'firstRun', label: 'Full First Provision', type: 'toggle', value: true },
      { key: 'cachedImg', label: 'Warm Docker Cache', type: 'toggle', value: true },
    ],
    presets: {
      basic: { label: 'Fast Re-Deploy', values: { firstRun: false, cachedImg: true } },
      advanced: { label: 'Cold First Up', values: { firstRun: true, cachedImg: false } },
      stress: { label: 'Warm First Up', values: { firstRun: true, cachedImg: true } },
    },
    run(p) {
      const lanes = [];
      let t = 0;
      const add = (label, len, color) => { lanes.push({ label, start: t, len, color }); t += len; };
      add('azd package', 15, PASTEL.skyStrong);
      if (p.firstRun) add('Bicep provision', 165, PASTEL.peachStrong);
      add('Container build', p.cachedImg ? 25 : 95, PASTEL.primary);
      add('App deploy', 40, PASTEL.mintStrong);
      add('Smoke tests', 18, PASTEL.blushStrong);
      return {
        svg: timelineGantt({ title: `azd Workflow Duration (${t}s total)`, lanes, total: t + 20, unit: 's' }),
        metrics: [
          { label: 'Total Time', value: fmt(t / 60, 2) + ' min' },
          { label: 'Total Seconds', value: t + ' s' },
          { label: 'Provisioned?', value: p.firstRun ? 'Yes' : 'Skipped' },
          { label: 'Image Cache', value: p.cachedImg ? 'Warm' : 'Cold' },
        ],
        trace: lanes.map((l) => `${l.label}: ${l.start}→${l.start + l.len}s`),
      };
    },
  }),

  // 98: azure-sdk-python-identity
  defineLab({
    labId: 'azure-sdk-python-identity',
    algoId: 'azure-zerotrust-rbac-chain',
    algoTitle: 'DefaultAzureCredential Chain & Zero-Trust Auth Tracer',
    icon: 'shield', accent: 'blush', vizType: 'stateDiagram',
    complexity: 'O(C) credential chain',
    formula: 'token = first_valid([Env, WorkloadID, ManagedID, CLI, Dev])',
    plainSummary: 'Walks through the keyless Managed Identity credential fallback chain replacing static secrets safely.',
    pseudocode: 'for provider in credential_chain:\n  if provider.available(): return provider.get_token()\nraise AuthUnavailable',
    flow: ['Env Check', 'Workload ID', 'Managed ID', 'Local CLI', 'Scoped Token'],
    methods: [
      'Traverse DefaultAzureCredential providers in exact deterministic resolution order.',
      'Confirm production pods authenticate via Managed/Workload Identity with zero stored keys.',
      'Show token lifetime and least-privilege role scope binding.',
    ],
    tips: [
      'Disable InteractiveBrowserCredential in headless server containers to avoid hangs.',
      'Grant Reader/User roles at narrow resource scope rather than Subscription Owner.',
      'Zero static secrets in git eliminates accidental leak rotation emergencies.',
    ],
    params: [
      { key: 'envMode', label: 'Runtime Environment', type: 'select', value: 'aks', options: [['aks', 'AKS Workload ID'], ['vm', 'Azure VM Managed ID'], ['local', 'Local Dev CLI'], ['none', 'Unconfigured']] },
    ],
    presets: {
      basic: { label: 'AKS Keyless', values: { envMode: 'aks' } },
      advanced: { label: 'Local Dev CLI', values: { envMode: 'local' } },
      stress: { label: 'Auth Failure', values: { envMode: 'none' } },
    },
    run(p) {
      const idx = p.envMode === 'aks' ? 1 : p.envMode === 'vm' ? 2 : p.envMode === 'local' ? 3 : 4;
      const states = [
        { name: 'EnvVar', sub: 'skip', edge: 'next' },
        { name: 'WorkloadID', sub: p.envMode === 'aks' ? 'MATCH' : 'skip', edge: 'next' },
        { name: 'ManagedID', sub: p.envMode === 'vm' ? 'MATCH' : 'skip', edge: 'next' },
        { name: 'AzureCLI', sub: p.envMode === 'local' ? 'MATCH' : 'skip', edge: 'done' },
        { name: p.envMode === 'none' ? 'FAIL 401' : 'JWT OK', sub: p.envMode === 'none' ? 'no cred' : '1h TTL' },
      ];
      return {
        svg: stateDiagram({ title: `Credential Chain Resolution (${p.envMode.toUpperCase()})`, states, activeIndex: idx }),
        metrics: [
          { label: 'Resolved Via', value: states[idx].name },
          { label: 'Static Secrets', value: '0 (Keyless)' },
          { label: 'Token TTL', value: p.envMode === 'none' ? '—' : '60 min' },
          { label: 'Auth Status', value: p.envMode === 'none' ? 'DENIED' : 'VALID' },
        ],
        trace: states.slice(0, idx + 1).map((s, i) => `Probe ${i + 1}: ${s.name} → ${s.sub}`),
      };
    },
  }),

  // 99: azure-get-started-ai-agents
  defineLab({
    labId: 'azure-get-started-ai-agents',
    algoId: 'foundry-starter-readiness-score',
    algoTitle: 'Production AI-Agent Launch Readiness Scorecard',
    icon: 'prism', accent: 'mint', vizType: 'gaugeMulti',
    complexity: 'O(G) readiness gates',
    formula: 'score = weighted_avg(evals, security, obs, rollback, cost_cap)',
    plainSummary: 'Computes an interactive launch-readiness index across evals, zero-trust auth, tracing, rollback, and budget caps.',
    pseudocode: 'readiness = (evals + security + obs + rollback + cap) / 5\nlaunch = "GO" if readiness >= 80 and security >= 80 else "HOLD"',
    flow: ['Eval Gate', 'Zero-Trust', 'OTel Trace', 'Rollback', 'Go / No-Go'],
    methods: [
      'Score each of the 5 core production agent pillars from 0 to 100.',
      'Display live radial readiness rings highlighting any weak pillar.',
      'Enforce hard Security floor (>=80%) before issuing GO status.',
    ],
    tips: [
      'Never waive security or rollback gates even when average readiness looks green.',
      'Verify a real kill-switch / budget cap alert before exposing agents to external users.',
      'Archive launch scorecard snapshots alongside each production release tag.',
    ],
    params: [
      { key: 'evals', label: 'Eval Suite Score (%)', type: 'range', min: 20, max: 100, step: 5, value: 85 },
      { key: 'security', label: 'Security & Auth (%)', type: 'range', min: 20, max: 100, step: 5, value: 90 },
      { key: 'obs', label: 'OTel Tracing (%)', type: 'range', min: 20, max: 100, step: 5, value: 80 },
      { key: 'rollback', label: 'Rollback Tested (%)', type: 'range', min: 20, max: 100, step: 5, value: 75, adv: true },
    ],
    presets: {
      basic: { label: 'Prototype Draft', values: { evals: 60, security: 65, obs: 45, rollback: 40 } },
      advanced: { label: 'Production GO', values: { evals: 90, security: 95, obs: 88, rollback: 90 } },
      stress: { label: 'Weak Security Hold', values: { evals: 95, security: 55, obs: 90, rollback: 90 } },
    },
    run(p) {
      const ev = Number(p.evals), sec = Number(p.security), ob = Number(p.obs), rb = Number(p.rollback);
      const overall = (ev + sec + ob + rb) / 4;
      const go = overall >= 80 && sec >= 80;
      return {
        svg: gaugeMulti({
          title: `Launch Readiness Gate (${go ? 'GO LIVE' : 'HOLD'})`,
          gauges: [
            { label: 'Overall', frac: overall / 100, text: fmt(overall, 0) + '%', color: go ? PASTEL.mintStrong : PASTEL.peachStrong },
            { label: 'Security', frac: sec / 100, text: sec + '%', color: sec >= 80 ? PASTEL.primary : PASTEL.danger },
            { label: 'Evals+Obs', frac: (ev + ob) / 200, text: fmt((ev + ob) / 2, 0) + '%', color: PASTEL.skyStrong },
          ],
        }),
        metrics: [
          { label: 'Launch Gate', value: go ? 'GO' : 'HOLD' },
          { label: 'Overall Score', value: fmt(overall, 1) + '%' },
          { label: 'Security Floor', value: sec >= 80 ? 'PASS' : 'BLOCK' },
          { label: 'Weakest Pillar', value: [['Evals', ev], ['Security', sec], ['Tracing', ob], ['Rollback', rb]].sort((a, b) => a[1] - b[1])[0][0] },
        ],
        trace: [`Evals=${ev}% | Security=${sec}% | Tracing=${ob}% | Rollback=${rb}% -> ${go ? 'GO' : 'HOLD'}`],
      };
    },
  }),
];

/* === registry.js === */
const ALL_ALGO_LABS = [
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

const ALGO_MAP = new Map(ALL_ALGO_LABS.map((lab) => [lab.labId, lab]));

function getAlgoLab(labId) {
  return ALGO_MAP.get(labId) || null;
}

/* === index.js === */
function initAlgoLab() {
  const root = document.getElementById('algo-lab-root');
  const cfgEl = document.getElementById('algo-lab-config');
  if (!root || !cfgEl) return;

  let cfg = {};
  try { cfg = JSON.parse(cfgEl.textContent || '{}'); } catch { return; }
  const lab = getAlgoLab(cfg.labId);
  if (!lab) return;

  let mode = 'basic';
  let activePreset = 'basic';
  const state = {};
  for (const p of lab.params) state[p.key] = p.value;

  const applyPreset = (presetKey) => {
    const preset = lab.presets?.[presetKey];
    if (!preset) return;
    activePreset = presetKey;
    Object.assign(state, preset.values);
    render();
  };

  const renderControl = (p) => {
    const val = state[p.key];
    const id = `algo-in-${p.key}`;
    if (p.type === 'range') {
      return `<div class="algo-field">
        <div class="algo-field-head"><label for="${id}">${esc(p.label)}</label><span class="algo-field-val" data-val="${esc(p.key)}">${esc(val)}</span></div>
        <input id="${id}" type="range" data-key="${esc(p.key)}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${esc(val)}">
      </div>`;
    }
    if (p.type === 'select') {
      return `<div class="algo-field">
        <label class="algo-field-head" for="${id}">${esc(p.label)}</label>
        <select id="${id}" data-key="${esc(p.key)}">${p.options.map(([ov, ol]) => `<option value="${esc(ov)}"${String(ov) === String(val) ? ' selected' : ''}>${esc(ol)}</option>`).join('')}</select>
      </div>`;
    }
    if (p.type === 'toggle') {
      return `<label class="algo-toggle-label" for="${id}">
        <input id="${id}" type="checkbox" data-key="${esc(p.key)}"${val ? ' checked' : ''}>
        <span>${esc(p.label)}</span>
      </label>`;
    }
    return `<div class="algo-field">
      <label class="algo-field-head" for="${id}">${esc(p.label)}</label>
      <input id="${id}" type="text" data-key="${esc(p.key)}" value="${esc(val)}">
    </div>`;
  };

  const updateOutput = () => {
    const out = lab.run(state);
    const svgBox = root.querySelector('[data-algo-svg]');
    const metricsBox = root.querySelector('[data-algo-metrics]');
    const traceBox = root.querySelector('[data-algo-trace]');
    const jsonBox = root.querySelector('[data-algo-json]');
    if (svgBox) svgBox.innerHTML = out.svg;
    if (metricsBox) {
      metricsBox.innerHTML = out.metrics.map((m) => `<div class="algo-metric"><small>${esc(m.label)}</small><strong>${esc(m.value)}</strong></div>`).join('');
    }
    if (traceBox) {
      traceBox.innerHTML = out.trace.map((line) => `<li>${esc(line)}</li>`).join('');
    }
    if (jsonBox) {
      jsonBox.textContent = JSON.stringify({ algoId: lab.algoId, mode, params: state, metrics: out.metrics }, null, 2);
    }
    for (const p of lab.params) {
      const span = root.querySelector(`[data-val="${p.key}"]`);
      if (span) span.textContent = String(state[p.key]);
    }
  };

  const render = () => {
    const visibleParams = mode === 'advanced' ? lab.params : lab.params.filter((p) => !p.adv);
    const presetButtons = Object.entries(lab.presets || {}).map(([k, pr]) =>
      `<button type="button" class="algo-preset-btn" data-preset="${esc(k)}" aria-pressed="${activePreset === k}">${esc(pr.label)}</button>`
    ).join('');

    root.innerHTML = `
      <div class="algo-workbench" id="playground">
        <div class="algo-toolbar">
          <div class="algo-title-block">
            <h2>${esc(lab.algoTitle)}</h2>
            <p>${esc(lab.plainSummary)}</p>
            <span class="algo-formula-pill">${esc(lab.complexity)} · ${esc(lab.formula)}</span>
          </div>
          <div class="algo-mode-toggle" role="group" aria-label="Algorithm mode">
            <button type="button" class="algo-mode-btn" data-mode="basic" aria-pressed="${mode === 'basic'}">Basic</button>
            <button type="button" class="algo-mode-btn" data-mode="advanced" aria-pressed="${mode === 'advanced'}">Advanced</button>
          </div>
        </div>
        <div class="algo-presets" role="group" aria-label="Scenario presets">
          <strong style="font-size:.82rem">Presets:</strong>
          ${presetButtons}
        </div>
        <div class="algo-grid">
          <div class="algo-controls" aria-label="Algorithm parameters">
            ${visibleParams.map(renderControl).join('')}
          </div>
          <div class="algo-stage">
            <div class="algo-svg-wrap" data-algo-svg aria-live="polite"></div>
            <div class="algo-metrics" data-algo-metrics></div>
          </div>
        </div>
        <div class="algo-trace-box">
          <h3>Live Step-by-Step Execution Trace</h3>
          <ol class="algo-trace-list" data-algo-trace></ol>
        </div>
        ${mode === 'advanced' ? `<div class="algo-advanced-panel">
          <h3>Advanced Inspection · Pseudocode &amp; Live JSON State</h3>
          <pre>${esc(lab.pseudocode)}</pre>
          <pre data-algo-json></pre>
          <div class="algo-actions-row">
            <button type="button" class="btn" data-export-json>Copy JSON Snapshot</button>
            <span data-copy-status role="status" aria-live="polite" style="font-size:.82rem"></span>
          </div>
        </div>` : ''}
      </div>
    `;

    // Bind mode buttons
    root.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { mode = btn.dataset.mode; render(); });
    });
    // Bind presets
    root.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });
    // Bind inputs
    root.querySelectorAll('[data-key]').forEach((el) => {
      const handler = () => {
        const key = el.dataset.key;
        const spec = lab.params.find((p) => p.key === key);
        if (!spec) return;
        activePreset = 'custom';
        root.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        if (spec.type === 'checkbox' || spec.type === 'toggle') state[key] = el.checked;
        else if (spec.type === 'range') state[key] = Number(el.value);
        else if (spec.type === 'select' && typeof spec.value === 'number') state[key] = Number(el.value);
        else state[key] = el.value;
        updateOutput();
      };
      el.addEventListener(el.type === 'range' || el.type === 'text' ? 'input' : 'change', handler);
    });
    // Bind JSON export
    const copyBtn = root.querySelector('[data-export-json]');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const txt = root.querySelector('[data-algo-json]')?.textContent || '';
        const st = root.querySelector('[data-copy-status]');
        try { await navigator.clipboard.writeText(txt); if (st) st.textContent = 'Copied!'; }
        catch { if (st) st.textContent = 'Select JSON above to copy.'; }
      });
    }

    updateOutput();
  };

  // Wire sorted navigation dropdown
  const jumpSel = document.getElementById('algo-track-jump');
  if (jumpSel) {
    jumpSel.addEventListener('change', () => {
      if (jumpSel.value) window.location.href = jumpSel.value;
    });
  }

  // Upgrade static visual flow SVG if container exists
  const flowEl = document.getElementById('algo-flow-svg');
  if (flowEl && !flowEl.dataset.enhanced) {
    flowEl.innerHTML = flowGraph({ title: `${lab.algoTitle} — Pipeline Flow`, nodes: lab.flow });
    flowEl.dataset.enhanced = '1';
  }

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAlgoLab);
} else {
  initAlgoLab();
}
