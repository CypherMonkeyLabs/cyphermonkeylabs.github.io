import {
  PASTEL, PALETTE, clamp, round, fmt, rng, normalSample,
  lineChart, barChart, heatmap, scatterPlot, stateDiagram, timelineGantt, tokenRibbon, gaugeMulti, defineLab,
} from './core.js';

export const TRACK_05_XAI = [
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
