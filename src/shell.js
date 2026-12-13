const KEY = "cml.studio";
const THEMES = ["meadow", "cream", "mint", "peach"];
const THEME_NAMES = {
  meadow: "Rainbow Meadow",
  cream: "Warm Cream Studio",
  mint: "Mint Sky Lab",
  peach: "Peach Blossom",
};

function readStore() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "{}");
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function writeStore(patch) {
  const next = { ...readStore(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

function typingTarget(event) {
  const el = event.target;
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

function beep(state) {
  if (!state.sound) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = beep.ctx || (beep.ctx = new AudioCtx());
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 640;
  gain.gain.value = 0.03;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.05);
}

function applyChrome(state) {
  const root = document.documentElement;
  root.dataset.theme = THEMES.includes(state.theme) ? state.theme : "meadow";
  root.dataset.text = state.text || "md";
  root.dataset.calm = state.calm ? "on" : "off";
  root.dataset.motion = state.motion === "reduce" ? "reduce" : "full";
  const color = document.getElementById("theme-color");
  const papers = { meadow: "#FFFDF7", cream: "#FFF8EE", mint: "#F4FBFA", peach: "#FFF6F3" };
  if (color) color.setAttribute("content", papers[root.dataset.theme] || papers.meadow);
}

let pagefindPromise;

function loadPagefind() {
  if (!pagefindPromise) {
    pagefindPromise = import("/pagefind/pagefind.js").then(async (mod) => {
      const api = mod.default && typeof mod.default.search === "function" ? mod.default : mod;
      if (typeof api.init === "function") await api.init();
      return api;
    }).catch(() => null);
  }
  return pagefindPromise;
}

function labIndex() {
  const node = document.getElementById("lab-index");
  if (!node) return [];
  try {
    const rows = JSON.parse(node.textContent || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function commands() {
  return [
    { title: "Labs", href: "/labs/", hint: "g l" },
    { title: "Ecosystem", href: "/ecosystem/", hint: "g e" },
    { title: "Open Source", href: "/open-source/", hint: "g o" },
    { title: "Community", href: "/community/" },
    { title: "About", href: "/about/" },
    { title: "Privacy", href: "/privacy.html" },
    ...THEMES.map((id) => ({ title: THEME_NAMES[id], theme: id, hint: "t" })),
    { title: "Toggle dock", run: "dock", hint: "." },
    { title: "Toggle motion", run: "motion", hint: "m" },
    { title: "Keyboard shortcuts", run: "help", hint: "?" },
    ...labIndex().map((lab) => ({ title: lab.title, href: lab.href, hint: lab.track || "lab" })),
  ];
}

function openLayer(node) {
  if (!node) return;
  node.hidden = false;
  const focusable = node.querySelector("input, button, a");
  focusable?.focus();
}

function closeLayer(node) {
  if (!node) return;
  node.hidden = true;
}

function setKnownHref(el, href) {
  if (href === "/") { el.href = "/"; return true; }
  if (href === "/labs/" || href === "/labs") { el.href = "/labs/"; return true; }
  if (href === "/ecosystem/" || href === "/ecosystem") { el.href = "/ecosystem/"; return true; }
  if (href === "/open-source/" || href === "/open-source") { el.href = "/open-source/"; return true; }
  if (href === "/community/" || href === "/community") { el.href = "/community/"; return true; }
  if (href === "/about/" || href === "/about") { el.href = "/about/"; return true; }
  if (href === "/privacy.html") { el.href = "/privacy.html"; return true; }
  if (href === "/labs/uc/" || href === "/labs/uc") { el.href = "/labs/uc/"; return true; }
  if (href === "/labs/amazon-connect/" || href === "/labs/amazon-connect") { el.href = "/labs/amazon-connect/"; return true; }
  if (href === "/labs/microsoft-voice-cc/" || href === "/labs/microsoft-voice-cc") { el.href = "/labs/microsoft-voice-cc/"; return true; }
  if (href === "/labs/webex/" || href === "/labs/webex") { el.href = "/labs/webex/"; return true; }
  if (href === "/labs/five9/" || href === "/labs/five9") { el.href = "/labs/five9/"; return true; }
  if (href === "/labs/genesys-cloud/" || href === "/labs/genesys-cloud") { el.href = "/labs/genesys-cloud/"; return true; }
  if (href === "/labs/nice-cxone/" || href === "/labs/nice-cxone") { el.href = "/labs/nice-cxone/"; return true; }
  if (href === "/labs/sip-universe/" || href === "/labs/sip-universe") { el.href = "/labs/sip-universe/"; return true; }
  if (href === "/labs/ai-lab/" || href === "/labs/ai-lab") { el.href = "/labs/ai-lab/"; return true; }
  if (href === "/labs/ba-lab/" || href === "/labs/ba-lab") { el.href = "/labs/ba-lab/"; return true; }
  if (href === "/labs/sutra-nexus/" || href === "/labs/sutra-nexus") { el.href = "/labs/sutra-nexus/"; return true; }
  if (href === "/labs/zoom-talkdesk-avaya/" || href === "/labs/zoom-talkdesk-avaya") { el.href = "/labs/zoom-talkdesk-avaya/"; return true; }
  if (href === "/labs/cpaas/" || href === "/labs/cpaas") { el.href = "/labs/cpaas/"; return true; }
  if (href === "/labs/python-lab/" || href === "/labs/python-lab") { el.href = "/labs/python-lab/"; return true; }
  if (href === "/labs/gemini-gems/" || href === "/labs/gemini-gems") { el.href = "/labs/gemini-gems/"; return true; }
  return false;
}

function goKnown(href) {
  if (href === "/") { window.location.href = "/"; return true; }
  if (href === "/labs/" || href === "/labs") { window.location.href = "/labs/"; return true; }
  if (href === "/ecosystem/" || href === "/ecosystem") { window.location.href = "/ecosystem/"; return true; }
  if (href === "/open-source/" || href === "/open-source") { window.location.href = "/open-source/"; return true; }
  if (href === "/community/" || href === "/community") { window.location.href = "/community/"; return true; }
  if (href === "/about/" || href === "/about") { window.location.href = "/about/"; return true; }
  if (href === "/privacy.html") { window.location.href = "/privacy.html"; return true; }
  if (href === "/labs/uc/" || href === "/labs/uc") { window.location.href = "/labs/uc/"; return true; }
  if (href === "/labs/amazon-connect/" || href === "/labs/amazon-connect") { window.location.href = "/labs/amazon-connect/"; return true; }
  if (href === "/labs/microsoft-voice-cc/" || href === "/labs/microsoft-voice-cc") { window.location.href = "/labs/microsoft-voice-cc/"; return true; }
  if (href === "/labs/webex/" || href === "/labs/webex") { window.location.href = "/labs/webex/"; return true; }
  if (href === "/labs/five9/" || href === "/labs/five9") { window.location.href = "/labs/five9/"; return true; }
  if (href === "/labs/genesys-cloud/" || href === "/labs/genesys-cloud") { window.location.href = "/labs/genesys-cloud/"; return true; }
  if (href === "/labs/nice-cxone/" || href === "/labs/nice-cxone") { window.location.href = "/labs/nice-cxone/"; return true; }
  if (href === "/labs/sip-universe/" || href === "/labs/sip-universe") { window.location.href = "/labs/sip-universe/"; return true; }
  if (href === "/labs/ai-lab/" || href === "/labs/ai-lab") { window.location.href = "/labs/ai-lab/"; return true; }
  if (href === "/labs/ba-lab/" || href === "/labs/ba-lab") { window.location.href = "/labs/ba-lab/"; return true; }
  if (href === "/labs/sutra-nexus/" || href === "/labs/sutra-nexus") { window.location.href = "/labs/sutra-nexus/"; return true; }
  if (href === "/labs/zoom-talkdesk-avaya/" || href === "/labs/zoom-talkdesk-avaya") { window.location.href = "/labs/zoom-talkdesk-avaya/"; return true; }
  if (href === "/labs/cpaas/" || href === "/labs/cpaas") { window.location.href = "/labs/cpaas/"; return true; }
  if (href === "/labs/python-lab/" || href === "/labs/python-lab") { window.location.href = "/labs/python-lab/"; return true; }
  if (href === "/labs/gemini-gems/" || href === "/labs/gemini-gems") { window.location.href = "/labs/gemini-gems/"; return true; }
  return false;
}

function initPalette(state) {
  const root = document.getElementById("palette");
  const input = document.getElementById("palette-input");
  const list = document.getElementById("palette-list");
  if (!root || !input || !list) return { open() {}, close() {} };
  let items = [];
  let active = 0;

  function paint(rows) {
    items = rows;
    active = 0;
    list.replaceChildren();
    rows.forEach((row, index) => {
      const li = document.createElement("li");
      const anchor = document.createElement("a");
      const known = setKnownHref(anchor, row.href);
      const el = known ? anchor : document.createElement("button");
      if (!known) el.type = "button";
      el.setAttribute("role", "option");
      el.setAttribute("aria-selected", index === 0 ? "true" : "false");
      const label = document.createElement("span");
      label.textContent = row.title;
      el.append(label);
      if (row.hint) {
        const hint = document.createElement("span");
        hint.textContent = row.hint;
        el.append(hint);
      }
      el.addEventListener("click", (event) => {
        if (!row.href) {
          event.preventDefault();
          runCommand(row);
        }
      });
      li.append(el);
      list.append(li);
    });
  }

  function runCommand(row) {
    if (row.theme) {
      applyChrome(writeStore({ theme: row.theme }));
      beep(readStore());
    }
    if (row.run === "dock") toggleDock();
    if (row.run === "motion") {
      const motion = document.documentElement.dataset.motion === "reduce" ? "full" : "reduce";
      applyChrome(writeStore({ motion }));
    }
    if (row.run === "help") openLayer(document.getElementById("shortcuts"));
    closeLayer(root);
  }

  async function search(query) {
    const q = query.trim().toLowerCase();
    const local = commands().filter((row) => !q || row.title.toLowerCase().includes(q));
    if (!q) {
      paint(local.slice(0, 12));
      return;
    }
    const api = await loadPagefind();
    if (!api) {
      paint(local.slice(0, 12));
      return;
    }
    try {
      const found = await api.search(query);
      const remote = [];
      for (const result of (found.results || []).slice(0, 8)) {
        const data = await result.data();
        remote.push({ title: data.meta?.title || data.url, href: data.url, hint: "page" });
      }
      const seen = new Set();
      paint([...local, ...remote].filter((row) => {
        const key = row.href || row.title;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, 12));
    } catch {
      paint(local.slice(0, 12));
    }
  }

  function move(delta) {
    if (!items.length) return;
    active = (active + delta + items.length) % items.length;
    [...list.querySelectorAll("[role='option']")].forEach((el, index) => {
      el.setAttribute("aria-selected", index === active ? "true" : "false");
    });
  }

  function choose() {
    const row = items[active];
    if (!row) return;
    if (!goKnown(row.href)) runCommand(row);
  }

  input.addEventListener("input", () => { void search(input.value); });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Enter") { event.preventDefault(); choose(); }
    else if (event.key === "Escape") closeLayer(root);
  });
  root.addEventListener("click", (event) => { if (event.target === root) closeLayer(root); });

  return {
    open() {
      openLayer(root);
      input.value = "";
      void search("");
      beep(readStore());
    },
    close() { closeLayer(root); },
  };
}

function toggleDock() {
  const root = document.documentElement;
  const wide = window.matchMedia("(min-width: 1280px)").matches;
  const open = wide ? root.dataset.dock !== "closed" : root.dataset.dock === "open";
  root.dataset.dock = open ? (wide ? "closed" : "") : "open";
  if (!wide && root.dataset.dock !== "open") delete root.dataset.dock;
  const button = document.querySelector("[data-cmd='dock']");
  const isOpen = wide ? root.dataset.dock !== "closed" : root.dataset.dock === "open";
  button?.setAttribute("aria-pressed", isOpen ? "true" : "false");
  writeStore({ dock: root.dataset.dock || "" });
}

function initDock() {
  const tabs = [...document.querySelectorAll("[data-dock-tab]")];
  const panels = [...document.querySelectorAll("[data-dock-panel]")];
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.getAttribute("data-dock-tab");
      tabs.forEach((item) => item.setAttribute("aria-selected", item === tab ? "true" : "false"));
      panels.forEach((panel) => { panel.hidden = panel.getAttribute("data-dock-panel") !== id; });
    });
  });
  document.querySelector("[data-cmd='dock']")?.addEventListener("click", toggleDock);
  document.querySelector("[data-dock-backdrop]")?.addEventListener("click", () => {
    document.documentElement.dataset.dock = "";
    document.querySelector("[data-cmd='dock']")?.setAttribute("aria-pressed", "false");
  });
  const stored = readStore();
  if (stored.dock === "closed") document.documentElement.dataset.dock = "closed";
  if (stored.dock === "open" && !window.matchMedia("(min-width: 1280px)").matches) {
    document.documentElement.dataset.dock = "open";
  }
}

function initSettings() {
  const state = readStore();
  const theme = document.getElementById("set-theme");
  const text = document.getElementById("set-text");
  const calm = document.getElementById("set-calm");
  const motion = document.getElementById("set-motion");
  const sound = document.getElementById("set-sound");
  const narration = document.getElementById("set-narration");
  const voice = document.getElementById("set-voice");
  const rate = document.getElementById("set-rate");
  if (theme) theme.value = THEMES.includes(state.theme) ? state.theme : "meadow";
  if (text) text.value = state.text || "md";
  if (calm) calm.checked = Boolean(state.calm);
  if (motion) motion.checked = state.motion === "reduce" || document.documentElement.dataset.motion === "reduce";
  if (sound) sound.checked = Boolean(state.sound);
  if (narration) narration.checked = Boolean(state.narration);
  if (rate) rate.value = String(state.rate || 1);

  function fillVoices() {
    if (!voice || !window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    const current = voice.value || state.voice || "";
    voice.replaceChildren();
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = "Browser default";
    voice.append(empty);
    voices.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.name;
      option.textContent = item.name;
      voice.append(option);
    });
    if ([...voice.options].some((option) => option.value === current)) voice.value = current;
  }
  fillVoices();
  window.speechSynthesis?.addEventListener("voiceschanged", fillVoices);

  function snapshot() {
    return writeStore({
      theme: theme?.value || "meadow",
      text: text?.value || "md",
      calm: Boolean(calm?.checked),
      motion: motion?.checked ? "reduce" : "full",
      sound: Boolean(sound?.checked),
      narration: Boolean(narration?.checked),
      voice: voice?.value || "",
      rate: Number(rate?.value || 1),
    });
  }

  [theme, text, calm, motion, sound, narration, voice, rate].forEach((el) => {
    el?.addEventListener("change", () => {
      const next = snapshot();
      applyChrome(next);
      if (el === sound) beep(next);
    });
  });

  document.getElementById("set-read")?.addEventListener("click", () => {
    const next = snapshot();
    if (!next.narration || !window.speechSynthesis) return;
    const main = document.getElementById("main");
    const utterance = new SpeechSynthesisUtterance((main?.innerText || "").slice(0, 3500));
    utterance.rate = Number(next.rate) || 1;
    const picked = window.speechSynthesis.getVoices().find((item) => item.name === next.voice);
    if (picked) utterance.voice = picked;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}

function renderProgress() {
  const box = document.getElementById("progress-box");
  if (!box) return;
  const state = readStore();
  const labs = labIndex();
  const byId = new Map(labs.map((item) => [item.id, item]));
  box.replaceChildren();
  const add = (title, ids) => {
    const heading = document.createElement("p");
    heading.textContent = title;
    const list = document.createElement("ul");
    list.className = "mini-list";
    if (!ids.length) {
      const item = document.createElement("li");
      item.textContent = "None yet.";
      list.append(item);
    } else {
      ids.forEach((id) => {
        if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) return;
        const lab = byId.get(id);
        if (!lab) return;
        const item = document.createElement("li");
        const link = document.createElement("a");
        if (!setKnownHref(link, `/labs/${id}/`)) return;
        link.textContent = lab.title;
        item.append(link);
        list.append(item);
      });
    }
    box.append(heading, list);
  };
  add("Visited", state.visited || []);
  add("Bookmarks", state.bookmarks || []);
}

function initProgress() {
  const lab = document.body.dataset.lab;
  if (lab) {
    const state = readStore();
    const visited = new Set(state.visited || []);
    visited.add(lab);
    writeStore({ visited: [...visited] });
  }
  const button = document.querySelector("[data-bookmark]");
  if (button && lab) {
    const saved = new Set(readStore().bookmarks || []).has(lab);
    button.setAttribute("aria-pressed", saved ? "true" : "false");
    button.textContent = saved ? "Bookmarked" : "Bookmark";
    button.addEventListener("click", () => {
      const current = new Set(readStore().bookmarks || []);
      if (current.has(lab)) current.delete(lab);
      else current.add(lab);
      writeStore({ bookmarks: [...current] });
      const on = current.has(lab);
      button.setAttribute("aria-pressed", on ? "true" : "false");
      button.textContent = on ? "Bookmarked" : "Bookmark";
      renderProgress();
    });
  }
  renderProgress();
}

function initLabs() {
  const grid = document.getElementById("lab-grid");
  if (!grid) return;
  const form = document.getElementById("lab-filters");
  const cards = [...grid.querySelectorAll("[data-domain]")];
  const params = new URLSearchParams(location.search);
  const fields = ["domain", "level", "time"];
  fields.forEach((name) => {
    const el = form?.elements.namedItem(name);
    if (el && params.get(name)) el.value = params.get(name);
  });
  const apply = () => {
    const domain = form?.elements.namedItem("domain")?.value || "";
    const level = form?.elements.namedItem("level")?.value || "";
    const time = form?.elements.namedItem("time")?.value || "";
    let shown = 0;
    cards.forEach((card) => {
      const ok = (!domain || card.dataset.domain === domain)
        && (!level || card.dataset.level === level)
        && (!time || card.dataset.time === time);
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    const count = document.getElementById("lab-count");
    if (count) count.textContent = `${shown} labs`;
    const next = new URLSearchParams();
    if (domain) next.set("domain", domain);
    if (level) next.set("level", level);
    if (time) next.set("time", time);
    const query = next.toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  };
  form?.addEventListener("change", apply);
  form?.addEventListener("submit", (event) => { event.preventDefault(); apply(); });
  apply();
}

function initMap() {
  const scene = document.getElementById("map-scene");
  if (!scene) return;
  let scale = 1;
  const draw = () => { scene.setAttribute("transform", `translate(40 20) scale(${scale})`); };
  const setScale = (value) => { scale = Math.min(2.4, Math.max(0.7, value)); draw(); };
  document.getElementById("map-in")?.addEventListener("click", () => setScale(scale + 0.2));
  document.getElementById("map-out")?.addEventListener("click", () => setScale(scale - 0.2));
  document.getElementById("map-reset")?.addEventListener("click", () => setScale(1));
  const svg = scene.ownerSVGElement;
  svg?.addEventListener("wheel", (event) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    setScale(scale + (event.deltaY < 0 ? 0.1 : -0.1));
  }, { passive: false });
}

function initGlossary() {
  const input = document.getElementById("glossary-search");
  const cards = [...document.querySelectorAll("[data-term]")];
  if (!input || !cards.length) return;
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    cards.forEach((card) => {
      const hay = card.getAttribute("data-term") || "";
      card.hidden = q ? !hay.includes(q) : false;
    });
  });
}

async function initRepos() {
  const tiles = [...document.querySelectorAll("[data-repo]")];
  if (!tiles.length) return;
  await Promise.all(tiles.map(async (tile) => {
    const name = tile.getAttribute("data-repo");
    try {
      const response = await fetch(`https://api.github.com/repos/CypherMonkeyLabs/${name}`, {
        headers: { accept: "application/vnd.github+json" },
      });
      if (!response.ok) return;
      const data = await response.json();
      const desc = tile.querySelector("[data-repo-desc]");
      const stars = tile.querySelector("[data-repo-stars]");
      if (desc && data.description) desc.textContent = data.description;
      if (stars) stars.textContent = `${data.stargazers_count || 0} stars · MIT`;
    } catch {
      /* Static copy stays when the network is unavailable. */
    }
  }));
}

function initKeys(palette) {
  let chord = "";
  let timer = 0;
  const routes = { l: "/labs/", e: "/ecosystem/", o: "/open-source/" };
  document.addEventListener("keydown", (event) => {
    const key = event.key;
    if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "k") {
      event.preventDefault();
      palette.open();
      return;
    }
    if (key === "Escape") {
      closeLayer(document.getElementById("palette"));
      closeLayer(document.getElementById("shortcuts"));
      return;
    }
    if (typingTarget(event)) return;
    if (key === ".") { event.preventDefault(); toggleDock(); return; }
    if (key === "/") { event.preventDefault(); palette.open(); return; }
    if (key === "?") { event.preventDefault(); openLayer(document.getElementById("shortcuts")); return; }
    if (key === "t" && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const current = document.documentElement.dataset.theme || "meadow";
      const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
      applyChrome(writeStore({ theme: next }));
      const select = document.getElementById("set-theme");
      if (select) select.value = next;
      return;
    }
    if (key === "m" && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const motion = document.documentElement.dataset.motion === "reduce" ? "full" : "reduce";
      applyChrome(writeStore({ motion }));
      const box = document.getElementById("set-motion");
      if (box) box.checked = motion === "reduce";
      return;
    }
    if (key === "g" && !event.metaKey && !event.ctrlKey) {
      chord = "g";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { chord = ""; }, 900);
      return;
    }
    if (chord === "g" && routes[key]) {
      chord = "";
      window.location.href = routes[key];
    }
  });
  document.querySelector("[data-cmd='palette']")?.addEventListener("click", () => palette.open());
  document.querySelector("[data-shortcuts]")?.addEventListener("click", () => openLayer(document.getElementById("shortcuts")));
  document.getElementById("shortcuts")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget || event.target.closest("[data-close]")) closeLayer(document.getElementById("shortcuts"));
  });
}

function boot() {
  initDock();
  initSettings();
  initProgress();
  initLabs();
  initMap();
  initGlossary();
  void initRepos();
  const palette = initPalette(readStore());
  initKeys(palette);
  document.querySelectorAll("[data-theme-name]").forEach((node) => {
    node.textContent = THEME_NAMES[document.documentElement.dataset.theme] || "Rainbow Meadow";
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
