import {
  PASTEL, PALETTE, clamp, round, fmt,
  lineChart, barChart, heatmap, scatterPlot, timelineGantt, defineLab,
} from './core.js';

export const TRACK_07_NVIDIA = [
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
