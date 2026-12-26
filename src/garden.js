/* Canvas 2D lab garden. Pauses off-screen, when hidden, and when motion is reduced. */

const gardens = new WeakSet();

function cssVar(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function palette() {
  return {
    paper: cssVar("--paper", "#FFFDF7"),
    ink: cssVar("--ink", "#1F2A44"),
    blush: cssVar("--blush", "#FFB3C7"),
    peach: cssVar("--peach", "#FFD3A8"),
    lemon: cssVar("--lemon", "#FFF1A6"),
    mint: cssVar("--mint", "#B8F0D2"),
    sky: cssVar("--sky", "#B5DEFF"),
    lilac: cssVar("--lilac", "#D9C8FF"),
    primary: cssVar("--primary", "#5B4BDB"),
  };
}

function resize(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { dpr, w: rect.width, h: rect.height };
}

function plant(ctx, x, y, r, fill, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, r * 0.2);
  ctx.lineTo(0, r * 1.7);
  ctx.stroke();
  ctx.restore();
}

function drawHero(ctx, w, h, t, colors) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.ink;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.05, h * 0.72);
  for (let i = 0; i <= 24; i += 1) {
    const x = (w * 0.05) + ((w * 0.9) * i) / 24;
    const y = h * 0.72 + Math.sin(i * 0.55 + t) * h * 0.06;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  const spots = [
    [0.18, 0.48, colors.blush],
    [0.34, 0.58, colors.peach],
    [0.5, 0.42, colors.lemon],
    [0.66, 0.55, colors.mint],
    [0.8, 0.4, colors.sky],
  ];
  spots.forEach((spot, index) => {
    const sway = Math.sin(t + index) * 4;
    plant(ctx, spot[0] * w, spot[1] * h + sway, 16 + (index % 3) * 4, spot[2], colors.ink);
  });
  ctx.fillStyle = colors.lilac;
  ctx.strokeStyle = colors.ink;
  ctx.beginPath();
  ctx.arc(w * 0.12, h * 0.22, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawSip(ctx, w, h, t, colors) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, w, h);
  const steps = ["INVITE", "100", "180", "200", "ACK"];
  const fills = [colors.sky, colors.lemon, colors.peach, colors.mint, colors.lilac];
  const shown = Math.max(1, Math.floor((t % 5) + 1));
  const scale = Number(cssVar("--text-scale", "1"));
  ctx.font = (14 * scale) + "px Atkinson Hyperlegible Next, sans-serif";
  ctx.textBaseline = "middle";
  const inset = Math.min(24, w * 0.08);
  const boxWidth = Math.min(160, Math.max(84 * scale, w * 0.46), w - 2 * inset);
  const startX = inset + boxWidth + 6;
  const endX = w - inset;
  steps.forEach((label, index) => {
    if (index >= shown) return;
    const y = 28 + index * ((h - 40) / steps.length);
    ctx.fillStyle = fills[index];
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(inset, y, boxWidth, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.ink;
    const pad = Math.min(12, boxWidth * 0.15);
    ctx.fillText(label, inset + pad, y + 14, boxWidth - 2 * pad);
    if (endX <= startX) return;
    ctx.beginPath();
    ctx.moveTo(startX, y + 14);
    ctx.lineTo(endX, y + 14);
    ctx.stroke();
  });
}

function frameOf(canvas, time) {
  const kind = canvas.dataset.garden || "hero";
  const { w, h } = resize(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx || !w || !h) return;
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  const colors = palette();
  const seconds = (time || 0) / 1000;
  if (kind === "sip") drawSip(ctx, w, h, seconds, colors);
  else drawHero(ctx, w, h, seconds, colors);
}

function start(canvas) {
  if (gardens.has(canvas)) return;
  gardens.add(canvas);
  const button = canvas.parentElement.querySelector("[data-garden-pause]");
  const sip = canvas.dataset.garden === "sip";
  const name = sip ? "SIP demo" : "garden demo";
  let visible = false;
  let active = true;
  let paused = false;
  let raf = null;
  let previous = null;
  let elapsed = 0;

  function reduced() {
    const { calm, motion, motionSource } = document.documentElement.dataset;
    return calm === "on" || !motionSource || motion !== "full";
  }

  function canRun() {
    return active && visible && !document.hidden && !paused && !reduced();
  }

  function tick(time) {
    raf = null;
    if (!canRun()) return sync();
    if (previous !== null) elapsed += time - previous;
    previous = time;
    frameOf(canvas, elapsed);
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    const still = reduced();
    if (button) {
      if (still && document.activeElement === button) {
        const target = canvas.closest("section")?.querySelector(sip ? "h3 a" : ".hero-actions a");
        (target || document.getElementById("main"))?.focus();
      }
      if (button.hidden !== still) button.hidden = still;
      const label = (paused ? "Play " : "Pause ") + name;
      if (button.textContent !== label) button.textContent = label;
    }
    if (canRun()) {
      if (raf === null) raf = requestAnimationFrame(tick);
      return;
    }
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    previous = null;
    // Show the complete handshake when motion is disabled.
    if (active && visible && !document.hidden) frameOf(canvas, still && sip ? 4000 : elapsed);
  }

  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(canvas);
  button?.addEventListener("click", () => canvas.dispatchEvent(new Event("cml-pause")));
  canvas.addEventListener("cml-pause", () => {
    if (reduced()) return;
    paused = !paused;
    canvas.dataset.paused = String(paused);
    sync();
    document.dispatchEvent(new CustomEvent("cml-demo-status", {
      detail: name + (paused ? " paused." : " resumed."),
    }));
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", () => { active = false; sync(); });
  window.addEventListener("pageshow", () => { active = true; sync(); });
  new MutationObserver(sync).observe(document.documentElement, {
    attributeFilter: ["data-motion", "data-motion-source", "data-calm", "data-theme", "data-text"],
  });
  new ResizeObserver(sync).observe(canvas);
  sync();
}

function boot() {
  document.querySelectorAll("canvas[data-garden]").forEach(start);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
