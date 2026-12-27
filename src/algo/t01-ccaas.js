import {
  PASTEL, PALETTE, clamp, round, fmt, erlangC, normCdf,
  lineChart, barChart, heatmap, seqDiagram, stateDiagram, treeDiagram,
  timelineGantt, gaugeMulti, scatterPlot, defineLab,
} from './core.js';

export const TRACK_01_CCAAS = [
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
