import {
  PASTEL, PALETTE, clamp, round, fmt,
  lineChart, barChart, heatmap, scatterPlot, polarOrBloch, treeDiagram, stateDiagram, defineLab,
} from './core.js';

export const TRACK_08_IBM = [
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
