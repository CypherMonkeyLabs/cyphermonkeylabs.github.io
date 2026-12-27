function initLabs() {
  const grid = document.getElementById("lab-results") || document.getElementById("lab-grid");
  const form = document.getElementById("lab-filters");
  if (!grid || !form || form.dataset.labsReady) return;

  const normalize = value => String(value || "").toLowerCase().replace(/[-_]+/g, " ").trim();
  const rows = Array.from(grid.children, card => ({
    card,
    seq: Number(card.dataset.seq || 0),
    title: card.querySelector("h3 a, a")?.textContent?.trim() || "",
    text: normalize([
      card.textContent,
      card.dataset.domain,
      card.dataset.track,
      card.dataset.ecosystem,
      card.dataset.status,
      card.dataset.phase,
      card.dataset.tags,
      card.dataset.vendors
    ].join(" "))
  }));

  const control = name => form.elements.namedItem(name);
  const facets = ["domain", "status", "phase", "level", "time"].filter(control);
  const fields = ["q", ...facets, "sort"].filter(control);
  const count = document.getElementById("lab-count");
  const empty = document.getElementById("lab-empty");
  const statusPills = Array.from(document.querySelectorAll("[data-filter-status]"));
  const trackPills = Array.from(document.querySelectorAll("[data-filter-track]"));
  const phaseCards = Array.from(document.querySelectorAll("[data-filter-phase]"));
  const ecoCards = Array.from(document.querySelectorAll("[data-filter-eco]"));
  let order = "";
  let timer;

  function syncPressed() {
    const curStatus = control("status")?.value || "";
    const curDomain = control("domain")?.value || "";
    const curPhase = control("phase")?.value || "";
    for (const btn of statusPills) {
      btn.setAttribute("aria-pressed", String((btn.dataset.filterStatus || "") === curStatus));
    }
    for (const btn of trackPills) {
      btn.setAttribute("aria-pressed", String((btn.dataset.filterTrack || "") === curDomain));
    }
    for (const btn of ecoCards) {
      btn.setAttribute("aria-pressed", String((btn.dataset.filterEco || "") === curDomain));
    }
    for (const btn of phaseCards) {
      btn.setAttribute("aria-pressed", String((btn.dataset.filterPhase || "") === curPhase));
    }
  }

  function apply() {
    clearTimeout(timer);
    const words = normalize(control("q")?.value || "").split(/\s+/).filter(Boolean);
    const activeFacets = facets.filter(name => control(name)?.value);
    const sort = control("sort")?.value || "";

    if (sort !== order) {
      const sorted = [...rows];
      if (sort === "title") {
        sorted.sort((a, b) => a.title.localeCompare(b.title, "en"));
      } else if (sort === "time") {
        const rank = { short: 0, medium: 1, long: 2 };
        sorted.sort((a, b) => (rank[a.card.dataset.time] ?? 9) - (rank[b.card.dataset.time] ?? 9) || a.seq - b.seq);
      } else if (sort === "status") {
        const rank = { live: 0, "in-sprint": 1, "coming-soon": 2 };
        sorted.sort((a, b) => (rank[a.card.dataset.status] ?? 9) - (rank[b.card.dataset.status] ?? 9) || a.seq - b.seq);
      } else {
        sorted.sort((a, b) => a.seq - b.seq);
      }
      grid.append(...sorted.map(row => row.card));
      order = sort;
    }

    let shown = 0;
    for (const { card, text } of rows) {
      const matchFacets = activeFacets.every(name => {
        const expected = control(name).value;
        if (name === "domain") return card.dataset.domain === expected || card.dataset.track === expected || card.dataset.legacy === expected;
        return card.dataset[name] === expected;
      });
      const matchWords = words.every(word => text.includes(word));
      card.hidden = !matchFacets || !matchWords;
      if (!card.hidden) shown++;
    }

    if (count) count.textContent = "Showing " + shown + " of " + rows.length + " labs & topics";
    if (empty) empty.hidden = shown !== 0;
    syncPressed();

    if (location.protocol === "file:") return;
    const url = new URL(location.href);
    for (const name of fields) {
      const field = control(name);
      if (!field) continue;
      const value = field.value.trim();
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
      if (!field) continue;
      const val = params.get(name) || (name === "domain" ? params.get("track") || "" : "");
      field.value = val;
      if (field.tagName === "SELECT" && field.selectedIndex === -1) field.selectedIndex = 0;
    }
    apply();
  }

  function bindPill(btn, fieldName, attrValue, toggle = false) {
    btn.addEventListener("click", () => {
      const field = control(fieldName);
      if (!field) return;
      const next = toggle && field.value === attrValue ? "" : attrValue;
      field.value = next;
      if (field.tagName === "SELECT" && field.selectedIndex === -1) field.selectedIndex = 0;
      apply();
    });
  }

  for (const btn of statusPills) bindPill(btn, "status", btn.dataset.filterStatus || "", false);
  for (const btn of trackPills) bindPill(btn, "domain", btn.dataset.filterTrack || "", false);
  for (const btn of ecoCards) bindPill(btn, "domain", btn.dataset.filterEco || "", true);
  for (const btn of phaseCards) bindPill(btn, "phase", btn.dataset.filterPhase || "", true);

  form.dataset.labsReady = "true";
  form.addEventListener("input", event => {
    if (event.target.name === "q") {
      clearTimeout(timer);
      timer = setTimeout(apply, 120);
    }
  });
  form.addEventListener("change", () => apply());
  form.addEventListener("submit", event => { event.preventDefault(); apply(); });
  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const name of fields) {
      const field = control(name);
      if (field) field.value = "";
    }
    control("q")?.focus();
    apply();
  });
  window.addEventListener("popstate", restore);
  restore();
  form.hidden = false;
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initLabs);
else initLabs();
