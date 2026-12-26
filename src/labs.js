function initLabs() {
  // A cached shell owns #lab-grid and rewrites its URL on load.
  const grid = document.getElementById("lab-results") || document.getElementById("lab-grid");
  const form = document.getElementById("lab-filters");
  if (!grid || !form || form.dataset.labsReady) return;

  const normalize = value => value.toLowerCase().replace(/[-_]+/g, " ").trim();
  const rows = Array.from(grid.children, card => ({
    card,
    title: card.querySelector("a").textContent,
    text: normalize([
      ...Array.from(card.querySelectorAll("a, p:not(.meta), .meta span"), node => node.textContent),
      card.dataset.domain, card.dataset.tags
    ].join(" "))
  }));
  const facets = ["domain", "level", "time"];
  const control = name => form.elements.namedItem(name);
  const fields = ["q", ...facets, "sort"].filter(control);
  const count = document.getElementById("lab-count");
  const empty = document.getElementById("lab-empty");
  let order = "";
  let timer;

  function apply() {
    clearTimeout(timer);
    const words = normalize(control("q")?.value || "").split(/\s+/);
    const filters = facets.filter(name => control(name).value);
    const sort = control("sort")?.value || "";
    if (sort !== order) {
      const sorted = rows.slice();
      if (sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title, "en"));
      if (sort === "time") sorted.sort((a, b) => a.card.dataset.minutes - b.card.dataset.minutes);
      grid.replaceChildren(...sorted.map(row => row.card));
      order = sort;
    }
    let shown = 0;
    for (const { card, text } of rows) {
      card.hidden = !filters.every(name => card.dataset[name] === control(name).value)
        || !words.every(word => text.includes(word));
      if (!card.hidden) shown++;
    }
    count.textContent = shown + " of " + rows.length + " results";
    if (empty) empty.hidden = shown !== 0;
    if (location.protocol === "file:") return;
    const url = new URL(location.href);
    for (const name of fields) {
      const value = control(name).value.trim();
      const previous = url.searchParams.getAll(name);
      if (!value && previous.length) url.searchParams.delete(name);
      if (value && (previous.length !== 1 || previous[0] !== value)) {
        url.searchParams.set(name, value);
      }
    }
    if (url.href !== location.href) {
      try { history.replaceState(history.state, "", url); }
      catch { /* Filtering still works when history writes are blocked. */ }
    }
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const name of fields) {
      const field = control(name);
      field.value = params.get(name) || "";
      if (field.selectedIndex === -1) field.selectedIndex = 0;
    }
    apply();
  }

  form.dataset.labsReady = "true";
  form.addEventListener("input", event => {
    if (event.target.name === "q") {
      clearTimeout(timer);
      timer = setTimeout(apply, 160);
    }
  });
  form.addEventListener("change", () => apply());
  form.addEventListener("submit", event => { event.preventDefault(); apply(); });
  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const name of fields) control(name).value = "";
    control("q")?.focus();
    apply();
  });
  window.addEventListener("popstate", restore);
  restore();
  form.hidden = false;
}

// Both deferred modules can arrive independently during a cache transition.
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initLabs);
else initLabs();
