import {
  PASTEL, PALETTE, clamp, round, fmt, softmax, hashStr,
  lineChart, barChart, heatmap, seqDiagram, stateDiagram, timelineGantt, tokenRibbon, treeDiagram, defineLab,
} from './core.js';

export const TRACK_03_ANTHROPIC = [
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
