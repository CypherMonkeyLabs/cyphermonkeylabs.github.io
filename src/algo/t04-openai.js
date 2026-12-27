import {
  PASTEL, PALETTE, clamp, round, fmt, softmax,
  lineChart, barChart, seqDiagram, stateDiagram, tokenRibbon, treeDiagram, defineLab,
} from './core.js';

export const TRACK_04_OPENAI = [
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
