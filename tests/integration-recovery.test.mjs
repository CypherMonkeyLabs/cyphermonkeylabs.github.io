import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { catalogRoutes } from "../src/catalog-routes.js";

const source = name => readFileSync(new URL("../src/" + name + ".js", import.meta.url), "utf8");

function fixture({ legacyBoot = false, legacyShell = false, media, observer } = {}) {
  const nodes = {};
  const location = new URL("https://example.test/ecosystem/?keep=1#term-ack");
  const window = new EventTarget();
  window.matchMedia = () => media;
  window.MutationObserver = observer;
  const document = Object.assign(new EventTarget(), {
    readyState: "loading", baseURI: location.href,
    documentElement: { dataset: {}, style: {}, classList: { add() {} } },
    getElementById: id => nodes[id],
  });
  const storage = {
    data: { calm: true, visited: ["future"], bookmarks: ["unknown", "uc"] },
    getItem() {
      if (this.blockRead) throw Error("read");
      return JSON.stringify(this.data);
    },
    setItem(key, value) {
      if (this.blockWrite) throw Error("write");
      this.data = JSON.parse(value);
    },
  };
  const history = { replaceState(state, title, url) { location.href = url.href; } };
  const context = vm.createContext({
    URL, URLSearchParams, CustomEvent, window, document, history, location,
    localStorage: storage, catalogRoutes, clearTimeout,
  });
  const run = code => vm.runInContext(code, context);
  if (legacyBoot) document.documentElement.dataset.motion = "full";
  else run(source("boot"));
  // Supply the real routes above and initialize labs separately with synthetic markup.
  if (!legacyShell) run(source("shell").replace(/^import .*;$/gm, ""));
  return { run, nodes, window, document, location, storage, history, root: document.documentElement.dataset };
}

test("failed motion save survives via URL, retry cleans up, navigation restores precedence", () => {
  const { run, storage, location, root, window } = fixture();
  storage.blockWrite = true;
  run('writeStore({motion:"full"})');
  assert.equal(location.searchParams.get("motion"), "full");
  storage.blockWrite = false;
  run("writeStore({sound:true})");
  assert.equal(location.search, "?keep=1");
  assert.equal(location.hash, "#term-ack");
  assert.equal(storage.data.motionChoice, "full");
  location.searchParams.set("motion", "system");
  window.dispatchEvent(new Event("popstate"));
  assert.equal(root.motionSource, "system");
  location.searchParams.delete("motion");
  window.dispatchEvent(new Event("popstate"));
  assert.equal(root.motion, "full");
  assert.equal(root.calm, "on");
});

test("blocked storage and history keep the local choice until navigation", () => {
  const { run, storage, history, location, root, window } = fixture();
  location.search = "?motion=reduce&keep=1";
  storage.blockRead = true;
  history.replaceState = () => { throw Error("restricted"); };
  run('writeStore({motion:"full"}); readStore()');
  assert.equal(root.motion, "full");
  assert.equal(root.calm, "on");
  location.search = "?motion=system&keep=1";
  window.dispatchEvent(new Event("popstate"));
  assert.equal(root.motionSource, "system");
});

test("recover unseen IDs and retain an explicit removal across failed reads and writes", () => {
  const { run, storage } = fixture();
  storage.blockRead = true;
  run('progress.visited.set("uc", true); progress.bookmarks.set("new", true); writeStore({})');
  storage.blockRead = false;
  storage.blockWrite = true;
  run('progress.bookmarks.set("uc", false); writeStore({})');
  storage.data.bookmarks.push("other-tab");
  storage.blockWrite = false;
  run("writeStore({sound:true})");
  assert.deepEqual(storage.data.visited, ["future", "uc"]);
  assert.deepEqual(storage.data.bookmarks, ["unknown", "other-tab", "new"]);
});

test("catalog remains interactive when history is restricted", () => {
  const { run, nodes, history, location } = fixture();
  location.search = "?q=&keep=1";
  history.replaceState = () => { throw Error("restricted"); };
  nodes["lab-results"] = { children: [] };
  nodes["lab-count"] = {};
  const form = nodes["lab-filters"] = Object.assign(new EventTarget(), {
    hidden: true, dataset: {}, elements: { namedItem: () => ({ value: "" }) },
  });
  run(source("labs"));
  run("initLabs()");
  assert.equal(form.hidden, false);
  assert.equal(nodes["lab-count"].textContent, "0 of 0 results");
});

test("cached map instructions describe the available buttons", () => {
  const { run, nodes, document } = fixture();
  const hint = { matches: q => q === ".hint", textContent: "Hold Ctrl or Command and scroll to zoom. Each shape is a link." };
  nodes["map-scene"] = { ownerSVGElement: { style: {}, parentElement: { nextElementSibling: hint } } };
  document.querySelector = () => ({
    querySelector: q => q === "output" ? null : { addEventListener() {}, setAttribute() {} },
  });
  run("initMap()");
  assert.match(hint.textContent, /Zoom in, Zoom out or Reset/);
  assert.doesNotMatch(hint.textContent, /Ctrl/);
});

test("a repeated local fragment clears a filter hiding the target", () => {
  const { run, nodes, document } = fixture();
  const target = nodes["term-ack"] = {
    dataset: { term: "ack" }, closest() { return this.hidden && this; },
    scrollIntoView() { this.scrolled = true; },
  };
  const section = { contains: node => node === target, querySelectorAll: q => q === "[data-term]" ? [target] : [] };
  const input = Object.assign(new EventTarget(), {
    id: "glossary-search", value: "", closest: q => q === "section" ? section : null,
  });
  document.querySelectorAll = () => [input];
  run("initGlossary()");
  input.value = "other";
  input.dispatchEvent(new Event("input"));
  assert.equal(target.hidden, true);
  document.closest = () => ({ getAttribute: () => "#term-ack" });
  document.dispatchEvent(new Event("click"));
  assert.equal(target.hidden, false);
  assert.equal(target.scrolled, true);
});

test("cached boot gets query, stored choice, live system and checkbox support", () => {
  const media = Object.assign(new EventTarget(), { matches: true });
  const { run, root, nodes, storage, window, location } = fixture({ legacyBoot: true, media });
  const control = nodes["set-motion"] = Object.assign(new EventTarget(), { type: "checkbox" });
  storage.data.motionChoice = "full";
  location.search = "?motion=reduce";
  run("initSettings()");
  assert.equal(control.checked, true);
  location.search = "";
  window.dispatchEvent(new Event("popstate"));
  assert.equal(root.motion, "full");
  media.dispatchEvent(new Event("change"));
  assert.equal(root.motion, "full");
  control.checked = true;
  control.dispatchEvent(new Event("change"));
  assert.equal(root.motion, "reduce");
  run('writeStore({motion:"system"})');
  media.matches = false;
  media.dispatchEvent(new Event("change"));
  assert.equal(control.checked, false);
  assert.equal(root.motionSource, "system");
});

test("boot corrects cached shell writes while honoring explicit selection", () => {
  let notify;
  class Observer {
    constructor(callback) { notify = callback; }
    observe() {}
  }
  const { root, document, nodes } = fixture({ legacyShell: true, observer: Observer });
  const control = nodes["set-motion"] = { id: "set-motion", type: "select-one" };
  document.dispatchEvent(new Event("DOMContentLoaded"));
  root.motion = "full";
  notify();
  assert.equal(root.motion, "reduce");
  assert.equal(control.value, "system");
  control.value = "full";
  const event = new Event("change");
  Object.defineProperty(event, "target", { value: control });
  document.dispatchEvent(event);
  root.motion = "reduce";
  notify();
  assert.equal(root.motion, "full");
  assert.equal(root.motionSource, "user");
});

test("stale settings and Read cannot replay another tab's old values", () => {
  const { nodes, run, storage } = fixture();
  const sound = nodes["set-sound"] = new EventTarget();
  nodes["set-theme"] = new EventTarget();
  const read = nodes["set-read"] = new EventTarget();
  run("initSettings()");
  Object.assign(storage.data, { theme: "mint", voice: "fresh", rate: 2, text: "lg" });
  sound.checked = true;
  sound.dispatchEvent(new Event("change"));
  assert.equal(storage.data.sound, true);
  assert.equal(storage.data.theme, "mint");
  assert.equal(storage.data.voice, "fresh");
  assert.equal(storage.data.rate, 2);
  assert.equal(storage.data.text, "lg");
  const before = storage.data;
  read.dispatchEvent(new Event("click"));
  assert.equal(storage.data, before);
});

test("malformed bookmark containers survive visits and recover on explicit bookmark", () => {
  for (const bookmarks of [{ uc: true }, "u", 42]) {
    const { run, document, storage } = fixture();
    storage.data.bookmarks = bookmarks;
    document.body = { dataset: { lab: "u" } };
    const button = Object.assign(new EventTarget(), {
      setAttribute(key, value) { this[key] = value; },
      getAttribute(key) { return this[key]; },
    });
    document.querySelector = () => button;
    run("initProgress()");
    assert.equal(button["aria-pressed"], "false");
    assert.deepEqual(storage.data.bookmarks, bookmarks);
    button.dispatchEvent(new Event("click"));
    assert.deepEqual(storage.data.bookmarks, ["u"]);
    assert.deepEqual(storage.data.visited, ["future", "u"]);
  }
});

function paletteFixture() {
  const { run, nodes, document } = fixture();
  function element() {
    return Object.assign(new EventTarget(), {
      focus() { document.activeElement = this; },
      hasAttribute(key) { return Object.hasOwn(this, key); },
      children: [], append(child) { this.children.push(child); },
      replaceChildren() { this.children = []; },
      querySelectorAll() { return this.children.map(li => li.children[0]); },
      setAttribute(key, value) { this[key] = value; },
      removeAttribute(key) { delete this[key]; },
      scrollIntoView() { this.visible = true; },
    });
  }
  document.createElement = element;
  nodes.palette = element();
  const input = nodes["palette-input"] = element();
  const list = nodes["palette-list"] = element();
  const dialog = list.parentElement = element();
  const trigger = element();
  const background = element();
  const root = nodes.palette;
  root.id = "palette";
  root.parentElement = { children: [trigger, background, root] };
  root.querySelector = () => input;
  root.querySelectorAll = () => [input, ...dialog.children];
  document.querySelector = selector => selector.includes(":not([hidden])")
    ? (root.hidden ? null : root) : selector.includes("palette") ? trigger : null;
  return { run, input, list, dialog, trigger, background, root, document };
}

test("combobox exposes the first and wrapped option, then clears the reference", () => {
  const { run, input, list } = paletteFixture();
  run("pagefindPromise = Promise.resolve(null); initPalette()");
  input.value = "";
  input.dispatchEvent(new Event("input"));
  assert.equal(input.role, "combobox");
  assert.equal(input["aria-controls"], "palette-list");
  assert.equal(input["aria-activedescendant"], list.querySelectorAll()[0].id);
  input.dispatchEvent(Object.assign(new Event("keydown"), { key: "ArrowUp" }));
  const last = list.querySelectorAll().at(-1);
  assert.ok(last.id);
  assert.equal(last.visible, true);
  assert.equal(last["aria-selected"], "true");
  assert.equal(input["aria-activedescendant"], last.id);
  input.value = "unmatched";
  input.dispatchEvent(new Event("input"));
  assert.equal(input["aria-activedescendant"], undefined);
});

test("late Pagefind data cannot replace a newer empty search", async () => {
  const { run, input, list } = paletteFixture();
  run(`let finish;
    pagefindPromise = Promise.resolve({ search: query => query === "new-empty" ? { results: [] } : ({
      results: [{ data: () => new Promise(resolve => { finish = resolve; }) }]
    }) });
    initPalette();`);
  input.value = "unmatched";
  input.dispatchEvent(new Event("input"));
  await new Promise(resolve => setImmediate(resolve));
  // One valid stale result beats zero rows without the post-data generation check.
  assert.equal(run('catalog.resolve("/labs/")'), "/labs/");
  input.value = "new-empty";
  input.dispatchEvent(new Event("input"));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(list.children.length, 0);
  run('finish({url:"/labs/"})');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(list.children.length, 0);
});

test("palette cycles focus, suppresses background keys and restores the opener", () => {
  const { run, input, dialog, trigger, background, root, document } = paletteFixture();
  root.hidden = true;
  background.setAttribute("inert", "");
  run("initKeys(initPalette())");
  const key = (key, shiftKey = false) => document.dispatchEvent(
    Object.assign(new Event("keydown", { cancelable: true }), { key, shiftKey }));
  trigger.dispatchEvent(new Event("click"));
  assert.equal(document.activeElement, input);
  assert.equal(trigger.hasAttribute("inert"), true);
  assert.equal(input["aria-expanded"], "true");
  const close = dialog.children[0];
  for (const reverse of [true, false]) {
    assert.equal(key("Tab", reverse), false);
    assert.equal(document.activeElement, close);
    key("m");
    assert.equal(document.documentElement.dataset.motionSource, "system");
    key("Tab", reverse);
    assert.equal(document.activeElement, input);
  }
  key("Escape");
  assert.equal(document.activeElement, trigger);
  assert.equal(input["aria-expanded"], "false");
  assert.equal(input["aria-activedescendant"], undefined);
  assert.equal(trigger.hasAttribute("inert"), false);
  assert.equal(background.hasAttribute("inert"), true);
  const opener = { focus() { document.activeElement = this; } };
  opener.focus();
  document.dispatchEvent(Object.assign(new Event("keydown"), { key: "k", ctrlKey: true }));
  close.dispatchEvent(new Event("click"));
  assert.equal(document.activeElement, opener);
  assert.equal(root.hidden, true);
});

test("cached shell commands survive the guard only when the matching toggle happens", () => {
  let notify;
  class Observer {
    constructor(callback) { notify = callback; }
    observe() {}
  }
  const { document, nodes, root } = fixture({ legacyShell: true, observer: Observer });
  const option = { firstElementChild: { textContent: "Toggle motion" } };
  const palette = nodes.palette = { contains: el => el === option, querySelector: () => option };
  function dispatch(type, key, target) {
    palette.hidden = key === "m";
    document.addEventListener(type, () => {
      root.motion = root.motion === "reduce" ? "full" : "reduce";
      palette.hidden = true;
      notify();
    }, { once: true });
    const event = Object.assign(new Event(type), { key });
    Object.defineProperty(event, "target", { value: target });
    document.dispatchEvent(event);
    notify();
  }
  dispatch("keydown", "m", { tagName: "INPUT" });
  assert.equal(root.motionSource, "system");
  dispatch("keydown", "m", { tagName: "BODY" });
  assert.equal(root.motion, "full");
  assert.equal(root.motionSource, "user");
  dispatch("keydown", "Enter", { id: "palette-input" });
  assert.equal(root.motion, "reduce");
  dispatch("click", "", { closest: () => option });
  assert.equal(root.motion, "full");
  option.firstElementChild.textContent = "Toggle dock";
  dispatch("click", "", { closest: () => option });
  assert.equal(root.motion, "full");
});
