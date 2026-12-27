import {
  PASTEL, PALETTE, clamp, round, fmt, rng, normalSample, normCdf,
  lineChart, barChart, heatmap, scatterPlot, stateDiagram, timelineGantt, defineLab,
} from './core.js';

export const TRACK_02_FDE = [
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
