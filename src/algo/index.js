import { esc, flowGraph } from './core.js';
import { getAlgoLab } from './registry.js';

function initAlgoLab() {
  const root = document.getElementById('algo-lab-root');
  const cfgEl = document.getElementById('algo-lab-config');
  if (!root || !cfgEl) return;

  let cfg = {};
  try { cfg = JSON.parse(cfgEl.textContent || '{}'); } catch { return; }
  const lab = getAlgoLab(cfg.labId);
  if (!lab) return;

  let mode = 'basic';
  let activePreset = 'basic';
  const state = {};
  for (const p of lab.params) state[p.key] = p.value;

  const applyPreset = (presetKey) => {
    const preset = lab.presets?.[presetKey];
    if (!preset) return;
    activePreset = presetKey;
    Object.assign(state, preset.values);
    render();
  };

  const renderControl = (p) => {
    const val = state[p.key];
    const id = `algo-in-${p.key}`;
    if (p.type === 'range') {
      return `<div class="algo-field">
        <div class="algo-field-head"><label for="${id}">${esc(p.label)}</label><span class="algo-field-val" data-val="${esc(p.key)}">${esc(val)}</span></div>
        <input id="${id}" type="range" data-key="${esc(p.key)}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${esc(val)}">
      </div>`;
    }
    if (p.type === 'select') {
      return `<div class="algo-field">
        <label class="algo-field-head" for="${id}">${esc(p.label)}</label>
        <select id="${id}" data-key="${esc(p.key)}">${p.options.map(([ov, ol]) => `<option value="${esc(ov)}"${String(ov) === String(val) ? ' selected' : ''}>${esc(ol)}</option>`).join('')}</select>
      </div>`;
    }
    if (p.type === 'toggle') {
      return `<label class="algo-toggle-label" for="${id}">
        <input id="${id}" type="checkbox" data-key="${esc(p.key)}"${val ? ' checked' : ''}>
        <span>${esc(p.label)}</span>
      </label>`;
    }
    return `<div class="algo-field">
      <label class="algo-field-head" for="${id}">${esc(p.label)}</label>
      <input id="${id}" type="text" data-key="${esc(p.key)}" value="${esc(val)}">
    </div>`;
  };

  const updateOutput = () => {
    const out = lab.run(state);
    const svgBox = root.querySelector('[data-algo-svg]');
    const metricsBox = root.querySelector('[data-algo-metrics]');
    const traceBox = root.querySelector('[data-algo-trace]');
    const jsonBox = root.querySelector('[data-algo-json]');
    if (svgBox) svgBox.innerHTML = out.svg;
    if (metricsBox) {
      metricsBox.innerHTML = out.metrics.map((m) => `<div class="algo-metric"><small>${esc(m.label)}</small><strong>${esc(m.value)}</strong></div>`).join('');
    }
    if (traceBox) {
      traceBox.innerHTML = out.trace.map((line) => `<li>${esc(line)}</li>`).join('');
    }
    if (jsonBox) {
      jsonBox.textContent = JSON.stringify({ algoId: lab.algoId, mode, params: state, metrics: out.metrics }, null, 2);
    }
    for (const p of lab.params) {
      const span = root.querySelector(`[data-val="${p.key}"]`);
      if (span) span.textContent = String(state[p.key]);
    }
  };

  const render = () => {
    const visibleParams = mode === 'advanced' ? lab.params : lab.params.filter((p) => !p.adv);
    const presetButtons = Object.entries(lab.presets || {}).map(([k, pr]) =>
      `<button type="button" class="algo-preset-btn" data-preset="${esc(k)}" aria-pressed="${activePreset === k}">${esc(pr.label)}</button>`
    ).join('');

    root.innerHTML = `
      <div class="algo-workbench" id="playground">
        <div class="algo-toolbar">
          <div class="algo-title-block">
            <h2>${esc(lab.algoTitle)}</h2>
            <p>${esc(lab.plainSummary)}</p>
            <span class="algo-formula-pill">${esc(lab.complexity)} · ${esc(lab.formula)}</span>
          </div>
          <div class="algo-mode-toggle" role="group" aria-label="Algorithm mode">
            <button type="button" class="algo-mode-btn" data-mode="basic" aria-pressed="${mode === 'basic'}">Basic</button>
            <button type="button" class="algo-mode-btn" data-mode="advanced" aria-pressed="${mode === 'advanced'}">Advanced</button>
          </div>
        </div>
        <div class="algo-presets" role="group" aria-label="Scenario presets">
          <strong style="font-size:.82rem">Presets:</strong>
          ${presetButtons}
        </div>
        <div class="algo-grid">
          <div class="algo-controls" aria-label="Algorithm parameters">
            ${visibleParams.map(renderControl).join('')}
          </div>
          <div class="algo-stage">
            <div class="algo-svg-wrap" data-algo-svg aria-live="polite"></div>
            <div class="algo-metrics" data-algo-metrics></div>
          </div>
        </div>
        <div class="algo-trace-box">
          <h3>Live Step-by-Step Execution Trace</h3>
          <ol class="algo-trace-list" data-algo-trace></ol>
        </div>
        ${mode === 'advanced' ? `<div class="algo-advanced-panel">
          <h3>Advanced Inspection · Pseudocode &amp; Live JSON State</h3>
          <pre>${esc(lab.pseudocode)}</pre>
          <pre data-algo-json></pre>
          <div class="algo-actions-row">
            <button type="button" class="btn" data-export-json>Copy JSON Snapshot</button>
            <span data-copy-status role="status" aria-live="polite" style="font-size:.82rem"></span>
          </div>
        </div>` : ''}
      </div>
    `;

    // Bind mode buttons
    root.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { mode = btn.dataset.mode; render(); });
    });
    // Bind presets
    root.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });
    // Bind inputs
    root.querySelectorAll('[data-key]').forEach((el) => {
      const handler = () => {
        const key = el.dataset.key;
        const spec = lab.params.find((p) => p.key === key);
        if (!spec) return;
        activePreset = 'custom';
        root.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        if (spec.type === 'checkbox' || spec.type === 'toggle') state[key] = el.checked;
        else if (spec.type === 'range') state[key] = Number(el.value);
        else if (spec.type === 'select' && typeof spec.value === 'number') state[key] = Number(el.value);
        else state[key] = el.value;
        updateOutput();
      };
      el.addEventListener(el.type === 'range' || el.type === 'text' ? 'input' : 'change', handler);
    });
    // Bind JSON export
    const copyBtn = root.querySelector('[data-export-json]');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const txt = root.querySelector('[data-algo-json]')?.textContent || '';
        const st = root.querySelector('[data-copy-status]');
        try { await navigator.clipboard.writeText(txt); if (st) st.textContent = 'Copied!'; }
        catch { if (st) st.textContent = 'Select JSON above to copy.'; }
      });
    }

    updateOutput();
  };

  // Wire sorted navigation dropdown
  const jumpSel = document.getElementById('algo-track-jump');
  if (jumpSel) {
    jumpSel.addEventListener('change', () => {
      if (jumpSel.value) window.location.href = jumpSel.value;
    });
  }

  // Upgrade static visual flow SVG if container exists
  const flowEl = document.getElementById('algo-flow-svg');
  if (flowEl && !flowEl.dataset.enhanced) {
    flowEl.innerHTML = flowGraph({ title: `${lab.algoTitle} — Pipeline Flow`, nodes: lab.flow });
    flowEl.dataset.enhanced = '1';
  }

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAlgoLab);
} else {
  initAlgoLab();
}
