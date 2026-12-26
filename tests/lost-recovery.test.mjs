import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { LINKS, strings } from "../js/trust/copy.js";
import { renderRecovery } from "../scripts/render-site.mjs";
import { vendorLine } from "../js/trust/labs.js";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

function loader(context) {
  return vm.runInContext(read("js/trust/lost.js")
    .replace(/^import .*;$/gm, "").replace(/^export \{.*$/gm, "")
    .replace("export function mountLost", "function mountLost") + "\nmountLost", context);
}

test("static 404 covers the catalog and shared license scope", () => {
  const html = read("404.html");
  const directory = html.split('id="lost-root"')[1].split("</main>")[0];
  assert.doesNotMatch(directory, /<noscript/);
  const { labs } = JSON.parse(read("data/labs.json"));
  assert.equal(renderRecovery(html, labs), html);
  for (const lab of labs.filter(row => ["live", "beta"].includes(row.status))) {
    assert.ok(directory.includes('data-id="' + lab.id + '"'), lab.id);
    assert.ok(directory.includes('data-launch="' + lab.url + '"') ||
      directory.includes('href="' + lab.url + '"'), lab.id);
  }
  const copy = strings("en");
  const footer = html.split('id="footer-root"')[1].replace(/<[^>]+>/g, "");
  for (const [key, value] of Object.entries(copy)) {
    if (key.startsWith("license")) assert.ok(footer.includes(value), key);
  }
  assert.deepEqual([LINKS.labs, LINKS.gems, LINKS.about], ["/labs/", "/labs/gemini-gems/", "/about/"]);
  assert.doesNotMatch(read("js/trust/footer.js"), /LINKS\.timeline/);
});

test("404 requires a recovery-aware module and home uses the rendered motion selector", () => {
  const html = read("404.html");
  assert.doesNotMatch(html, /data-trust-boot|src="\/js\/trust\/boot\.js"/);
  assert.ok(html.includes('src="/js/trust/lost-page.js?recovery=3"'));
  assert.match(read("js/trust/lost-page.js"), /import \{ mountSnapshotDirectory \}/);
  assert.match(read("js/trust/lost.js"), /export \{ mountLost as mountSnapshotDirectory \}/);
  const control = read("scripts/render-site.mjs").match(/<label>Motion <select id="set-motion".*?<\/label>/)[0];
  assert.ok(read("index.html").includes(control));
});

test("rendering removes retired links and accepts new exact routes at any size", () => {
  const html = read("404.html");
  const { labs } = JSON.parse(read("data/labs.json"));
  const fresh = { id: "fresh", title: "A & B", status: "beta", url: "https://example.org/new/campus/" };
  const next = renderRecovery(html, [{ ...labs[0], status: "soon" }, fresh]);
  assert.doesNotMatch(next, /uc-lab-free-university|data-id="sip-universe"/);
  assert.ok(next.includes('href="' + fresh.url + '"'));
  assert.ok(next.includes("A &amp; B"));
  assert.doesNotMatch(renderRecovery(next, []), /data-id="fresh"/);
  assert.throws(() => renderRecovery(html, [{ ...fresh, url: "javascript:void(0)" }]));
});

function fixture() {
  const links = ["one", "fresh"].map(id => ({
    textContent: id, href: "https://example.org/" + id,
    dataset: { id, launch: "https://example.org/" + id + "/campus/" },
  }));
  const document = { activeElement: links[0] };
  const requests = [];
  const root = {
    changes: 0,
    querySelectorAll(selector) {
      assert.equal(selector, 'ul[data-recovery="3"] a[href]');
      return links;
    },
    contains: node => links.includes(node),
    addEventListener(type, fn) { this[type] = fn; },
    removeEventListener(type, fn) { if (this[type] === fn) delete this[type]; },
    replaceChildren(search, list) { this.changes++; this.list = list; this.search = search; },
  };
  const mount = loader(vm.createContext({
    URL, document, vendorLine, hiddenSpan: text => text, setTimeout, clearTimeout,
    fetch: async path => {
      requests.push(path);
      const stale = path === "/labs.json" ? ["one", "fresh", "removed"] : ["one"];
      return { ok: true, json: async () => stale.map(id => ({
        id, status: "live", url: "https://example.org/" + id,
      })) };
    },
    h: (tag, attrs) => ({
      ...attrs, children: [],
      append(...items) { this.children.push(...items); },
      addEventListener(type, fn) { this[type] = fn; },
      replaceChildren(...items) { this.children = items; },
    }),
  }));
  return { root, document, links, requests, instance: mount(root) };
}

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

test("internal tabbing defers search until exit, ignoring partial and stale manifests", async () => {
  const { root, document, links, requests, instance } = fixture();
  await instance.ready;
  assert.equal(root.changes, 0);
  document.activeElement = null;
  root.focusout();
  document.activeElement = links[1];
  await tick();
  assert.equal(root.changes, 0);
  const outside = {};
  document.activeElement = outside;
  root.focusout();
  await tick();
  assert.equal(root.changes, 1);
  assert.equal(document.activeElement, outside);
  assert.equal(root.focusout, undefined);
  assert.deepEqual(requests, []);
  assert.equal(root.list.children.length, links.length);
  const input = root.search.children[1];
  input.value = "fresh";
  input.input();
  assert.equal(root.list.children.length, 1);
  assert.equal(root.list.children[0].children.at(-1).children[0].href, links[1].dataset.launch);
  input.value = "removed";
  input.input();
  assert.equal(root.list.children.length, 0);
});

test("destroy cancels queued enhancement without clearing the static directory", async () => {
  const { root, document, instance } = fixture();
  await instance.ready;
  document.activeElement = null;
  root.focusout();
  instance.destroy();
  await tick();
  assert.equal(root.focusout, undefined);
  assert.equal(root.changes, 0);
});

test("unfocused directory enhances immediately", async () => {
  const { root, document, instance } = fixture();
  document.activeElement = null;
  await instance.ready;
  assert.equal(root.changes, 1);
  assert.equal(root.focusout, undefined);
});
