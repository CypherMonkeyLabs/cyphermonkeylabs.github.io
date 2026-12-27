import {
  PASTEL, PALETTE, clamp, round, fmt,
  lineChart, barChart, heatmap, stateDiagram, timelineGantt, gaugeMulti, defineLab,
} from './core.js';

export const TRACK_10_AZURE = [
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
