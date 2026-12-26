import test from "node:test";
import assert from "node:assert/strict";
import { catalogRoutes } from "../src/catalog-routes.js";

const original = [
  "uc", "amazon-connect", "microsoft-voice-cc", "webex", "five9",
  "genesys-cloud", "nice-cxone", "sip-universe", "ai-lab", "ba-lab",
  "sutra-nexus", "zoom-talkdesk-avaya", "cpaas", "python-lab", "gemini-gems",
];
const row = id => ({ id, title: "Lab " + id, href: "/labs/" + id + "/" });

for (const size of [15, 75]) {
  test(`palette, visited and bookmarks with ${size} labs`, () => {
    const ids = original.concat(Array.from({ length: size - 15 }, (_, i) => "future-" + (16 + i)));
    const catalog = catalogRoutes(JSON.stringify(ids.map(row)));
    const state = { visited: ids, bookmarks: [...ids].reverse() };
    for (const list of [state.visited, state.bookmarks]) {
      const saved = catalog.saved([...list, "unknown", "../uc", null]);
      assert.deepEqual(saved.map(item => item.href), list.map(id => row(id).href));
      for (const item of saved) {
        const anchor = {};
        assert.equal(catalog.navigate(anchor, item.href), true);
        assert.equal(anchor.href, item.href);
      }
    }
    assert.equal(catalog.commands.length, size);
    ids.forEach((id, i) => {
      const command = catalog.commands[i];
      assert.equal(command.title, row(id).title);
      for (const href of [command.href, command.href.slice(0, -1)]) {
        const location = {};
        assert.equal(catalog.navigate(location, href), true);
        assert.equal(location.href, row(id).href);
      }
    });
  });
}

test("only exact catalog pairs and fixed site routes can navigate", () => {
  const bad = ["../x", "a/b", "a--b", "UC", "%2e%2e", "x\\y", "a\nb", "a?b", "a#b", ["array"]];
  const catalog = catalogRoutes(JSON.stringify([
    null, ...bad.map(row), { ...row("uc"), href: "/labs/uc" },
    { ...row("alias"), href: "/labs/uc/" }, { ...row("evil"), href: "//example.invalid" },
    row("uc"), { ...row("empty"), title: "" },
  ]));
  assert.deepEqual(catalog.saved(["uc", "alias", "evil"]), catalog.commands);
  assert.equal(catalog.commands.length, 1);
  assert.equal(catalog.resolve("/labs/uc"), "/labs/uc/");
  for (const href of [...bad.map(id => row(id).href), "/labs/unknown/", "/labs/alias/",
    "/labs/evil/", "//example.invalid", "https://example.invalid", "javascript:alert(1)",
    "/labs/uc/?q", "/labs/uc/#x", "/labs/uc//", "/labs/%75c/", ["/labs/uc/"], null]) {
    const target = { href: "/" };
    assert.equal(catalog.resolve(href), undefined);
    assert.equal(catalog.navigate(target, href), false);
    assert.equal(target.href, "/");
  }
});

test("missing or broken cached index keeps fixed navigation only", () => {
  for (const json of [undefined, "{", "null", "{}"]) {
    const catalog = catalogRoutes(json);
    assert.deepEqual(catalog.commands, []);
    assert.equal(catalog.resolve("/labs/uc/"), undefined);
    for (const path of ["/labs", "/about", "/community", "/ecosystem", "/open-source"]) {
      assert.equal(catalog.resolve(path), path + "/");
    }
    assert.equal(catalog.resolve("/privacy.html"), "/privacy.html");
    assert.equal(catalog.resolve("/"), "/");
  }
});
