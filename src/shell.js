import "./labs.js";
import { catalogRoutes } from "./catalog-routes.js";

const KEY = "cml.studio";
const THEMES = ["meadow", "cream", "mint", "peach"];
const THEME_NAMES = {
  meadow: "Rainbow Meadow",
  cream: "Warm Cream Studio",
  mint: "Mint Sky Lab",
  peach: "Peach Blossom",
};

let lastState = { calm: document.documentElement.dataset.calm === "on" };
let pending = {};
let readable = false;
let motionOverride;
const progress = { visited: new Map(), bookmarks: new Map() };

// A cached pre-paint script may have no motion event handlers.
const legacyBoot = document.dispatchEvent(new CustomEvent("cml-motion-connect", { cancelable: true }));
if (legacyBoot) {
  let media;
  try { media = window.matchMedia("(prefers-reduced-motion: reduce)"); } catch { /* Reduce by default. */ }
  const root = document.documentElement.dataset;
  function applyMotion(choice, source) {
    const explicit = choice === "reduce" || choice === "full";
    const value = explicit ? choice : (!media || media.matches ? "reduce" : "full");
    root.motionSource = explicit ? source : "system";
    root.motion = value;
    const control = document.getElementById("set-motion");
    if (control?.type === "checkbox") control.checked = value === "reduce";
    else if (control) control.value = explicit ? choice : "system";
  }
  document.addEventListener("cml-motion", event => applyMotion(event.detail, "user"));
  document.addEventListener("cml-motion-restore", event => {
    const query = new URLSearchParams(location.search).get("motion");
    if (["reduce", "full", "system"].includes(query)) applyMotion(query, "query");
    else applyMotion(event.detail, "user");
  });
  const follow = () => {
    if (root.motionSource === "system") applyMotion("system");
  };
  if (media?.addEventListener) media.addEventListener("change", follow);
  else media?.addListener?.(follow);
}

function mergeProgress(state) {
  for (const [key, changes] of Object.entries(progress)) {
    if (!changes.size) continue;
    const ids = new Set(Array.isArray(state[key]) ? state[key] : []);
    for (const [id, present] of changes) {
      if (present) ids.add(id);
      else ids.delete(id);
    }
    state[key] = [...ids];
  }
}

function readStore(navigating = false) {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new TypeError();
    lastState = { ...data, ...pending };
    mergeProgress(lastState);
    readable = true;
  } catch {
    // Never overwrite progress if the current stored record couldn't be read.
    readable = false;
  }
  if (readable) {
    const calm = Boolean(lastState.calm);
    const root = document.documentElement;
    if ((root.dataset.calm === "on") !== calm) root.dataset.calm = calm ? "on" : "off";
    const control = document.getElementById("set-calm");
    if (control) control.checked = calm;
  }
  if (!motionOverride && (readable || (legacyBoot && (navigating || !document.documentElement.dataset.motionSource)))) {
    const detail = lastState.motionChoice || (lastState.motion === "reduce" ? "reduce" : "system");
    document.dispatchEvent(new CustomEvent("cml-motion-restore", { detail }));
  }
  return lastState;
}

function restorePreferences() {
  motionOverride = undefined;
  readStore(true);
}
window.addEventListener("popstate", restorePreferences);
window.addEventListener("pageshow", event => {
  if (event.persisted) restorePreferences();
});

function writeStore(patch) {
  readStore();
  Object.assign(pending, patch);
  if (patch.motion) {
    motionOverride = patch.motion;
    pending.motion = undefined;
    pending.motionChoice = patch.motion === "system" ? undefined : patch.motion;
    document.dispatchEvent(new CustomEvent("cml-motion", { detail: patch.motion }));
  }
  lastState = { ...lastState, ...pending };
  const calm = document.getElementById("set-calm");
  if (calm && "calm" in patch) calm.checked = patch.calm;
  mergeProgress(lastState);
  if (readable) {
    try {
      localStorage.setItem(KEY, JSON.stringify(lastState));
      pending = {};
      progress.visited.clear();
      progress.bookmarks.clear();
    } catch { /* Keep unsaved changes in this tab. */ }
  }
  if (motionOverride) {
    const url = new URL(location.href);
    const unsaved = "motion" in pending;
    if (unsaved) url.searchParams.set("motion", motionOverride);
    else if (url.searchParams.has("motion")) url.searchParams.delete("motion");
    try {
      if (url.href !== location.href) history.replaceState(history.state, "", url);
      if (!unsaved) motionOverride = undefined;
    } catch { /* Retain the local override until navigation or a successful retry. */ }
  }
  return lastState;
}

function initAnnouncements() {
  const status = document.createElement("div");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  status.setAttribute("aria-atomic", "true");
  document.body.append(status);
  document.addEventListener("cml-demo-status", event => { status.textContent = event.detail; });
  const root = document.documentElement;
  function describe() {
    const { motion, motionSource, calm } = root.dataset;
    const mode = motion === "full" ? "Full motion" : "Reduced motion";
    const source = motionSource === "system" ? "following system" :
      motionSource === "query" ? "from URL" : "selected";
    if (calm === "on") return "Calm mode on. Demos stay static. Preference: " + mode + ", " + source + ".";
    return mode + ", " + source + ". Calm mode off.";
  }
  let previous = describe();
  new MutationObserver(() => {
    const message = describe();
    if (message !== previous) status.textContent = message;
    previous = message;
  }).observe(root, { attributeFilter: ["data-motion", "data-motion-source", "data-calm"] });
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

// Module scripts run after parsing, including on cached pages.
const catalog = catalogRoutes(document.getElementById("lab-index")?.textContent);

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
    ...catalog.commands,
  ];
}

const openers = new WeakMap();
const blocked = new Set();
function openLayer(node, trigger) {
  if (!node) return;
  if (node.hidden) {
    const other = document.getElementById(node.id === "palette" ? "shortcuts" : "palette");
    closeLayer(other);
    openers.set(node, trigger || document.activeElement);
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.hasAttribute("inert")) continue;
      sibling.setAttribute("inert", "");
      blocked.add(sibling);
    }
  }
  node.hidden = false;
  const focusable = node.id === "palette" ? document.getElementById("palette-input") : node.querySelector("button");
  focusable?.focus();
}

function closeLayer(node) {
  if (!node || node.hidden) return;
  node.hidden = true;
  if (node === document.getElementById("palette")) {
    const input = document.getElementById("palette-input");
    input?.setAttribute("aria-expanded", "false");
    input?.removeAttribute("aria-activedescendant");
  }
  for (const sibling of blocked) sibling.removeAttribute("inert");
  blocked.clear();
  const opener = openers.get(node);
  opener?.focus?.();
  if (!opener || document.activeElement !== opener || opener === document.body) {
    document.querySelector("[data-cmd='palette']")?.focus();
  }
  openers.delete(node);
}

function initPalette(state) {
  const root = document.getElementById("palette");
  const input = document.getElementById("palette-input");
  const list = document.getElementById("palette-list");
  if (!root || !input || !list) return { open() {}, close() {} };
  let items = [];
  let active = 0;
  let generation = 0;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-controls", "palette-list");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", String(!root.hidden));

  function paint(rows) {
    items = rows;
    active = 0;
    input.removeAttribute("aria-activedescendant");
    list.replaceChildren();
    list.scrollTop = 0;
    rows.forEach((row, index) => {
      const li = document.createElement("li");
      li.setAttribute("role", "presentation");
      const anchor = document.createElement("a");
      const known = catalog.navigate(anchor, row.href);
      const el = known ? anchor : document.createElement("button");
      if (!known) el.type = "button";
      el.setAttribute("role", "option");
      el.id = "palette-option-" + index;
      el.tabIndex = -1;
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
        if (known) closeLayer(root);
        else if (!row.href) {
          event.preventDefault();
          runCommand(row);
        }
      });
      li.append(el);
      list.append(li);
      if (!index) input.setAttribute("aria-activedescendant", el.id);
    });
  }

  function runCommand(row) {
    if (row.theme) {
      applyChrome(writeStore({ theme: row.theme }));
      beep(readStore());
    }
    closeLayer(root);
    if (row.run === "dock") toggleDock();
    if (row.run === "motion") {
      const motion = document.documentElement.dataset.motion === "reduce" ? "full" : "reduce";
      writeStore({ motion });
    }
    if (row.run === "help") openLayer(document.getElementById("shortcuts"));
  }

  async function search(query) {
    const request = ++generation;
    const q = query.trim().toLowerCase();
    const local = commands().filter((row) => !q || row.title.toLowerCase().includes(q));
    paint(local.slice(0, 12));
    if (!q) return;
    const api = await loadPagefind();
    if (!api || request !== generation || root.hidden) return;
    try {
      const found = await api.search(query);
      if (request !== generation || root.hidden) return;
      const remote = [];
      for (const result of (found.results || []).slice(0, 8)) {
        const data = await result.data();
        if (request !== generation || root.hidden) return;
        const href = catalog.resolve(data.url);
        if (href) remote.push({ title: data.meta?.title || href, href, hint: "page" });
      }
      const seen = new Set();
      const rows = [...local, ...remote].filter((row) => {
        const key = row.href || row.title;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, 12);
      if (rows.length > items.length) {
        const selected = active;
        paint(rows);
        move(selected);
      }
    } catch { /* Keep the local results and keyboard selection. */ }
  }

  function move(delta) {
    if (!items.length) return;
    active = (active + delta + items.length) % items.length;
    [...list.querySelectorAll("[role='option']")].forEach((el, index) => {
      el.setAttribute("aria-selected", index === active ? "true" : "false");
      if (index === active) {
        input.setAttribute("aria-activedescendant", el.id);
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
  }

  function choose() {
    const row = items[active];
    if (!row) return;
    if (catalog.navigate(window.location, row.href)) closeLayer(root);
    else runCommand(row);
  }

  input.addEventListener("input", () => { void search(input.value); });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Enter") { event.preventDefault(); choose(); }
  });
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn-quiet";
  close.textContent = "Close search";
  close.addEventListener("click", () => closeLayer(root));
  list.parentElement.append(close);
  root.addEventListener("click", (event) => { if (event.target === root) closeLayer(root); });

  return {
    open(trigger) {
      input.setAttribute("aria-expanded", "true");
      openLayer(root, trigger);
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
  if (!isOpen) button?.focus();
  if (isOpen && !wide) document.querySelector("[data-dock-tab][aria-selected=true]")?.focus();
  writeStore({ dock: root.dataset.dock || "" });
}

function initDock() {
  const tabs = [...document.querySelectorAll("[data-dock-tab]")];
  const panels = [...document.querySelectorAll("[data-dock-panel]")];
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn dock-close";
  close.textContent = "Close dock";
  close.addEventListener("click", toggleDock);
  document.getElementById("dock")?.prepend(close);
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.getAttribute("data-dock-tab");
      tabs.forEach((item) => item.setAttribute("aria-selected", item === tab ? "true" : "false"));
      panels.forEach((panel) => { panel.hidden = panel.getAttribute("data-dock-panel") !== id; });
    });
  });
  document.querySelector("[data-cmd='dock']")?.addEventListener("click", toggleDock);
  document.querySelector("[data-dock-backdrop]")?.addEventListener("click", toggleDock);
  const stored = readStore();
  if (stored.dock === "closed") document.documentElement.dataset.dock = "closed";
  if (stored.dock === "open" && !window.matchMedia("(min-width: 1280px)").matches) {
    document.documentElement.dataset.dock = "open";
  }
  const wide = window.matchMedia("(min-width: 1280px)");
  function syncDock() {
    const dock = document.documentElement.dataset.dock;
    const open = wide.matches ? dock !== "closed" : dock === "open";
    const button = document.querySelector("[data-cmd='dock']");
    button?.setAttribute("aria-pressed", String(open));
    if (!open && document.activeElement.closest(".dock")) button?.focus();
  }
  wide.addEventListener?.("change", syncDock);
  syncDock();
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
  const { motionSource, motion: effective } = document.documentElement.dataset;
  if (motion?.type === "checkbox") motion.checked = effective === "reduce";
  else if (motion) motion.value = motionSource === "system" ? "system" : effective;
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

  const fields = { theme, text, calm, motion, sound, narration, voice, rate };
  Object.entries(fields).forEach(([key, el]) => {
    el?.addEventListener("change", () => {
      let value = el.value;
      if (el === calm || el === sound || el === narration) value = el.checked;
      if (el === rate) value = Number(value || 1);
      if (el === motion && el.type === "checkbox") value = el.checked ? "reduce" : "full";
      const next = writeStore({ [key]: value });
      applyChrome(next);
      if (el === sound) beep(next);
    });
  });

  document.getElementById("set-read")?.addEventListener("click", () => {
    const next = readStore();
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
  box.replaceChildren();
  const add = (title, ids) => {
    const heading = document.createElement("p");
    heading.textContent = title;
    const list = document.createElement("ul");
    list.className = "mini-list";
    const rows = catalog.saved(ids);
    if (!rows.length) {
      const item = document.createElement("li");
      item.textContent = "None yet.";
      list.append(item);
    } else {
      rows.forEach((lab) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        if (!catalog.navigate(link, lab.href)) return;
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
    progress.visited.set(lab, true);
    writeStore({});
  }
  const button = document.querySelector("[data-bookmark]");
  if (button && lab) {
    const { bookmarks } = readStore();
    const saved = Array.isArray(bookmarks) && bookmarks.includes(lab);
    button.setAttribute("aria-pressed", saved ? "true" : "false");
    button.textContent = saved ? "Bookmarked" : "Bookmark";
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-pressed") !== "true";
      progress.bookmarks.set(lab, on);
      writeStore({});
      button.setAttribute("aria-pressed", on ? "true" : "false");
      button.textContent = on ? "Bookmarked" : "Bookmark";
      renderProgress();
    });
  }
  renderProgress();
}

function initMap() {
  const svg = document.getElementById("map-scene")?.ownerSVGElement;
  const bar = document.querySelector(".zoom-bar");
  if (!svg || !bar) return;
  const frame = svg.parentElement;
  const plus = bar.querySelector("#map-in");
  const minus = bar.querySelector("#map-out");
  const reset = bar.querySelector("#map-reset");
  const output = bar.querySelector("output");
  if (!plus || !minus || !reset) return;
  const hint = frame.nextElementSibling;
  if (hint?.matches(".hint") && hint.textContent.includes("Ctrl or Command and scroll")) {
    hint.textContent = "Use Zoom in, Zoom out or Reset. Scroll within the map. Each shape is a link.";
  }
  let percent = 100;
  function resize(value) {
    percent = Math.max(80, Math.min(240, value));
    svg.style.width = "calc(" + percent + "% * var(--text-scale, 1))";
    svg.style.minWidth = "calc(52.5rem * " + (percent / 100) + " * var(--text-scale, 1))";
    if (output) output.textContent = percent + "%";
    plus.setAttribute("aria-disabled", String(percent === 240));
    minus.setAttribute("aria-disabled", String(percent === 80));
  }
  plus.addEventListener("click", () => {
    if (percent < 240) resize(percent + 20);
  });
  minus.addEventListener("click", () => {
    if (percent > 80) resize(percent - 20);
  });
  reset.addEventListener("click", () => {
    resize(100);
    frame.scrollLeft = frame.scrollTop = 0;
  });
  resize(100);
  bar.hidden = false;
}

function initGlossary() {
  for (const input of document.querySelectorAll("#glossary-search, #lab-search")) {
    const controls = input.closest(".eco-filter");
    const section = input.closest("section");
    if (!section) continue;
    const status = controls?.querySelector('[role="status"]');
    const glossary = input.id === "glossary-search";
    const noun = glossary ? "term" : "lab";
    const items = [...section.querySelectorAll(glossary ? "[data-term]" : ".eco-labs li")];
    const letters = [...section.querySelectorAll(".alpha a")];
    function filter() {
      const query = input.value.trim().toLowerCase();
      let count = 0;
      for (const item of items) {
        item.hidden = !(item.dataset.term || item.textContent).toLowerCase().includes(query);
        if (!item.hidden) count++;
      }
      for (const link of letters) {
        const group = document.getElementById(link.hash.slice(1))?.closest("section");
        if (!group) continue;
        link.hidden = group.hidden = !group.querySelector("[data-term]:not([hidden])");
      }
      if (status) status.textContent = count
        ? count + " of " + items.length + " " + noun + "s"
        : "No matching " + noun + "s. Try another search or clear the filter.";
    }
    function clear() {
      input.value = "";
      filter();
    }
    controls?.querySelector("button")?.addEventListener("click", () => {
      clear();
      input.focus();
    });
    input.addEventListener("input", filter);
    if (controls) controls.hidden = false;
    filter();
    if (glossary) {
      const reveal = (hash) => {
        let id;
        try { id = decodeURIComponent(hash.slice(1)); }
        catch { return; }
        const target = document.getElementById(id);
        if (target && section.contains(target) && target.closest("[hidden]")) {
          clear();
          target.scrollIntoView();
        }
      };
      window.addEventListener("hashchange", () => reveal(location.hash));
      document.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const href = event.target.closest("a")?.getAttribute("href");
        if (!href) return;
        let url;
        try { url = new URL(href, document.baseURI); }
        catch { return; }
        if (url.origin === location.origin && url.pathname === location.pathname && url.hash) reveal(url.hash);
      });
      reveal(location.hash);
    }
  }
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
      if (document.querySelector(".palette:not([hidden]), .shortcuts:not([hidden])")) event.preventDefault();
      if (document.documentElement.dataset.dock === "open" &&
          !document.querySelector(".palette:not([hidden]), .shortcuts:not([hidden])") &&
          !window.matchMedia("(min-width: 1280px)").matches) {
        toggleDock();
        return;
      }
      closeLayer(document.getElementById("palette"));
      closeLayer(document.getElementById("shortcuts"));
      return;
    }
    const modal = document.querySelector(".palette:not([hidden]), .shortcuts:not([hidden])");
    if (modal) {
      if (key === "Tab") {
        event.preventDefault();
        const stops = [...modal.querySelectorAll("input, button:not([role=option])")];
        const index = stops.indexOf(document.activeElement);
        const next = index < 0 ? (event.shiftKey ? stops.length - 1 : 0)
          : (index + (event.shiftKey ? -1 : 1) + stops.length) % stops.length;
        stops[next]?.focus();
      }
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
      if (event.repeat) return;
      const motion = document.documentElement.dataset.motion === "reduce" ? "full" : "reduce";
      writeStore({ motion });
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
  document.querySelector("[data-cmd='palette']")?.addEventListener("click", event => palette.open(event.currentTarget));
  document.querySelector("[data-shortcuts]")?.addEventListener("click", event => openLayer(document.getElementById("shortcuts"), event.currentTarget));
  document.getElementById("shortcuts")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget || event.target.closest("[data-close]")) closeLayer(document.getElementById("shortcuts"));
  });
}

function boot() {
  initAnnouncements();
  initDock();
  initSettings();
  initProgress();
  initMap();
  initGlossary();
  const palette = initPalette(readStore());
  initKeys(palette);
  document.querySelectorAll("[data-theme-name]").forEach((node) => {
    node.textContent = THEME_NAMES[document.documentElement.dataset.theme] || "Rainbow Meadow";
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
