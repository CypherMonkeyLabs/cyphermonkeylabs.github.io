/* Canvas 2D lab garden. Pauses off-screen, when hidden, and when motion is reduced. */

const gardens = new Set();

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
  ctx.font = "14px Atkinson Hyperlegible Next, sans-serif";
  ctx.textBaseline = "middle";
  steps.forEach((label, index) => {
    if (index >= shown) return;
    const y = 28 + index * ((h - 40) / steps.length);
    ctx.fillStyle = fills[index];
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(24, y, Math.min(160, w * 0.46), 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.ink;
    ctx.fillText(label, 36, y + 14);
    ctx.beginPath();
    ctx.moveTo(190, y + 14);
    ctx.lineTo(w - 36, y + 14);
    ctx.stroke();
  });
}

function frameOf(canvas, time) {
  const kind = canvas.dataset.garden || "hero";
  const { w, h } = resize(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  const colors = palette();
  const seconds = (time || 0) / 1000;
  if (kind === "sip") drawSip(ctx, w, h, seconds, colors);
  else drawHero(ctx, w, h, seconds, colors);
}

function reduced() {
  const root = document.documentElement;
  if (root.dataset.calm === "on" || root.dataset.motion === "reduce") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches && root.dataset.motion !== "full";
}

function start(canvas) {
  if (gardens.has(canvas)) return;
  const state = { canvas, on: true, raf: 0, visible: true };
  gardens.add(canvas);
  const tick = (time) => {
    state.raf = 0;
    if (!state.on || !state.visible || reduced() || document.hidden) {
      frameOf(canvas, 0);
      return;
    }
    frameOf(canvas, time);
    state.raf = requestAnimationFrame(tick);
  };
  const play = () => {
    if (state.raf || !state.on || !state.visible || reduced() || document.hidden) {
      frameOf(canvas, 0);
      return;
    }
    state.raf = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver((entries) => {
    state.visible = entries.some((entry) => entry.isIntersecting);
    if (state.visible) play();
    else if (state.raf) cancelAnimationFrame(state.raf);
  }, { threshold: 0.05 });
  observer.observe(canvas);
  canvas.addEventListener("cml-pause", () => {
    state.on = !state.on;
    canvas.dataset.paused = state.on ? "false" : "true";
    if (state.on) play();
    else if (state.raf) cancelAnimationFrame(state.raf);
  });
  document.addEventListener("visibilitychange", play);
  window.addEventListener("resize", () => frameOf(canvas, 0));
  play();
}

function boot() {
  document.querySelectorAll("canvas[data-garden]").forEach(start);
  document.querySelectorAll("[data-garden-pause]").forEach((button) => {
    button.addEventListener("click", () => {
      const canvas = button.parentElement?.querySelector("canvas[data-garden]") || document.querySelector("canvas[data-garden='sip']");
      if (!canvas) return;
      canvas.dispatchEvent(new Event("cml-pause"));
      const paused = canvas.dataset.paused === "true";
      button.setAttribute("aria-pressed", paused ? "true" : "false");
      button.textContent = paused ? "Play demo" : "Pause demo";
    });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
