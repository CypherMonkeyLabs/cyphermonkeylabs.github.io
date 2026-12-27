import {
  PASTEL, PALETTE, clamp, round, fmt, softmax,
  lineChart, barChart, heatmap, treeDiagram, tokenRibbon, defineLab,
} from './core.js';

export const TRACK_06_HF = [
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
