import {
  PASTEL, PALETTE, clamp, round, fmt, hashStr,
  lineChart, barChart, seqDiagram, stateDiagram, timelineGantt, tokenRibbon, treeDiagram, gaugeMulti, defineLab,
} from './core.js';

export const TRACK_09_AWS = [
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
