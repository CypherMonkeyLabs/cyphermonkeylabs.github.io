(function () {
  "use strict";

  var KEY = "cml-ccaas-mastery-hub-v2";
  var stage = document.getElementById("stage");
  var switcher = document.getElementById("switcher");
  var filters = document.getElementById("filters");
  var focusBox = document.getElementById("focus");
  var mediaInput = document.getElementById("media-base");
  var trackSearch = document.getElementById("track-search");
  var data = null;

  function blank() {
    return { trackId: "amazon-connect", checked: {}, mediaBase: "", query: "", trackQuery: "", category: "all", focus: [] };
  }

  function loadState() {
    var state = blank();
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      if (!raw) {
        var older = JSON.parse(localStorage.getItem("cml-ccaas-mastery-hub-v1") || "null");
        if (older) {
          parsed.checked = older.checked || {};
          parsed.mediaBase = older.mediaBase || "";
          parsed.trackId = older.trackId || state.trackId;
          parsed.query = older.query || "";
        }
      }
      state.trackId = parsed.trackId || state.trackId;
      state.checked = parsed.checked || {};
      state.mediaBase = parsed.mediaBase || "";
      state.query = parsed.query || "";
      state.trackQuery = parsed.trackQuery || "";
      state.category = parsed.category || "all";
      state.focus = Array.isArray(parsed.focus) ? parsed.focus : [];
    } catch (err) {
      return blank();
    }
    return state;
  }

  function saveState() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      return;
    }
  }

  function hoursOf(track) {
    return track.modules.reduce(function (sum, mod) { return sum + mod.hours; }, 0);
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function playHref(base, localPath) {
    if (!base || !localPath || localPath.charAt(0) !== "/") return "";
    var root = base.replace(/\/$/, "");
    return root + "/" + localPath.replace(/^\//, "").split("/").map(function (part) {
      return encodeURIComponent(part);
    }).join("/");
  }

  function current() {
    var found = data.tracks.find(function (track) { return track.id === state.trackId; });
    return found || data.tracks[0];
  }

  function visibleTracks() {
    var q = state.trackQuery.trim().toLowerCase();
    return data.tracks.filter(function (track) {
      if (state.category !== "all" && track.category !== state.category) return false;
      if (!q) return true;
      var hay = [track.title, track.blurb, track.emoji, track.category].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function addLink(parent, href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    parent.appendChild(a);
  }

  function applyTheme(track) {
    document.documentElement.dataset.theme = track.id;
    document.documentElement.style.setProperty("--accent", track.theme.ink);
    document.documentElement.style.setProperty("--accent-soft", track.theme.bg);
    document.documentElement.style.setProperty("--accent-deep", track.theme.ink);
  }

  var state = loadState();
  if (mediaInput) mediaInput.value = state.mediaBase;
  trackSearch.value = state.trackQuery;

  function renderFilters() {
    filters.replaceChildren();
    data.categories.forEach(function (cat) {
      var btn = el("button", "pill" + (state.category === cat.id ? " active" : ""));
      btn.type = "button";
      btn.dataset.cat = cat.id;
      btn.textContent = cat.id === "all" ? "All " + data.tracks.length : cat.label;
      filters.appendChild(btn);
    });
  }

  function renderFocus() {
    focusBox.replaceChildren();
    focusBox.appendChild(el("p", "", "⭐ This Week's Focus"));
    if (!state.focus.length) {
      focusBox.appendChild(el("p", "hint", "Star a track to pin it here."));
      return;
    }
    state.focus.forEach(function (id) {
      var track = data.tracks.find(function (item) { return item.id === id; });
      if (!track) return;
      var chip = el("button", "focus-chip", track.emoji + " " + track.title);
      chip.type = "button";
      chip.dataset.track = track.id;
      focusBox.appendChild(chip);
    });
  }

  function renderSwitcher() {
    switcher.replaceChildren();
    var list = visibleTracks();
    if (!list.length) {
      switcher.appendChild(el("p", "empty", "No track matches that search."));
      return;
    }
    list.forEach(function (track) {
      var card = el("article", "track-card" + (track.id === state.trackId ? " active" : ""));
      card.style.setProperty("--wash", track.theme.bg);
      var open = el("button", "track-open");
      open.type = "button";
      open.dataset.track = track.id;
      open.appendChild(el("strong", "", track.emoji + " " + track.title));
      open.appendChild(el("span", "", round2(track.sprintHours).toFixed(2) + " h sprint"));
      open.appendChild(el("small", "", track.stats.pages + " Pages links · " + track.stats.videos + " own videos · " + track.stats.pdfs + " PDFs"));
      var star = el("button", "star", state.focus.indexOf(track.id) === -1 ? "☆" : "★");
      star.type = "button";
      star.dataset.pin = track.id;
      star.setAttribute("aria-pressed", state.focus.indexOf(track.id) === -1 ? "false" : "true");
      star.setAttribute("aria-label", "Pin " + track.title);
      card.appendChild(open);
      card.appendChild(star);
      switcher.appendChild(card);
    });
  }

  function minutesText(min) {
    var total = Math.round(min);
    if (total < 60) return total + " min";
    var h = Math.floor(total / 60);
    var rest = total % 60;
    return h + " h" + (rest ? " " + rest + " min" : "");
  }

  function renderVideo(mod) {
    var box = el("div", "video-card");
    box.dataset.videoFor = mod.id;
    var frame = el("div", "video-frame");
    var video = document.createElement("video");
    video.controls = true;
    video.setAttribute("preload", "none");
    video.setAttribute("playsinline", "");
    video.setAttribute("src", mod.videoUrl);
    video.setAttribute("aria-label", mod.title + " 1080p study video");
    video.dataset.module = mod.id;
    frame.appendChild(video);
    box.appendChild(frame);
    var meta = el("ul", "video-meta");
    meta.appendChild(el("li", "", "⏱️ " + minutesText(mod.videoDurationMin)));
    meta.appendChild(el("li", "", "💾 " + round2(mod.videoSizeMB).toFixed(1) + " MB"));
    meta.appendChild(el("li", "", "🎞️ 1080p MP4"));
    if (mod.videoSourceCount > 1) meta.appendChild(el("li", "", "🧩 " + mod.videoSourceCount + " parts in one lesson"));
    box.appendChild(meta);
    var links = el("div", "tools");
    addLink(links, mod.videoUrl, "⬇️ Download / Open MP4");
    box.appendChild(links);
    return box;
  }

  function renderModule(mod) {
    var row = el("article", "module");
    var box = document.createElement("input");
    box.type = "checkbox";
    box.id = "mod-" + mod.id;
    box.checked = !!state.checked[mod.id];
    box.dataset.mod = mod.id;
    var body = el("div");
    var title = el("h3");
    var label = document.createElement("label");
    label.htmlFor = box.id;
    label.textContent = mod.title + (mod.hours ? " · " + round2(mod.hours).toFixed(2) + " h" : " · outside the sprint hours");
    title.appendChild(label);
    body.appendChild(title);
    body.appendChild(el("p", "basis", mod.kind + " · " + mod.basis));
    if (mod.note) body.appendChild(el("p", "", mod.note));
    if (mod.videoUrl) body.appendChild(renderVideo(mod));
    var tools = el("div", "tools");
    if (mod.href) {
      addLink(tools, mod.href, mod.verify === "browser-verify" ? "🌐 Open and verify in a browser" : "🔗 Open lesson");
      if (mod.verify === "http-200") tools.appendChild(el("span", "", "✅ Verified reachable"));
      if (mod.verify === "browser-verify") tools.appendChild(el("span", "tag", "Browser-verify"));
    }
    if (mod.localPath) {
      tools.appendChild(el("span", "", "📁 " + mod.localPath));
      var play = playHref(state.mediaBase, mod.localPath);
      if (play) addLink(tools, play, "▶️ Play from media base");
    }
    if (tools.childNodes.length) body.appendChild(tools);
    row.appendChild(box);
    row.appendChild(body);
    return row;
  }

  function renderCards(list, emptyText) {
    var grid = el("div", "grid");
    if (!list.length) {
      grid.appendChild(el("p", "empty", emptyText));
      return grid;
    }
    list.forEach(function (item) {
      var card = el("article", "card");
      card.appendChild(el("h3", "", item.title));
      if (item.note) card.appendChild(el("p", "", item.note));
      if (item.hours) card.appendChild(el("p", "basis", "About " + item.hours + " h · outside this sprint"));
      if (item.href) {
        var tools = el("div", "tools");
        addLink(tools, item.href, item.verify === "browser-verify" ? "🌐 Open and verify in a browser" : "🔗 Open");
        if (item.verify === "http-200") tools.appendChild(el("span", "", "✅ Verified reachable"));
        if (item.verify === "browser-verify") tools.appendChild(el("span", "tag", "Browser-verify"));
        card.appendChild(tools);
      }
      grid.appendChild(card);
    });
    return grid;
  }

  function renderShare(track) {
    var box = el("div", "share");
    if (track.pages && track.pages.length) {
      box.appendChild(el("strong", "", "GitHub Pages Ready"));
      box.appendChild(el("p", "", "This track has a public learning campus:"));
      track.pages.forEach(function (href) {
        var tools = el("div", "tools");
        addLink(tools, href, href);
        box.appendChild(tools);
      });
    } else if (track.status === "live-on-github-pages") {
      box.appendChild(el("strong", "", "GitHub Pages Ready"));
      box.appendChild(el("p", "", "No public campus link is listed for this track yet."));
    } else {
      box.appendChild(el("strong", "", "Study track"));
      box.appendChild(el("p", "", "No public campus yet."));
    }
    box.appendChild(el("p", "", track.publish));
    return box;
  }

  function render() {
    var track = current();
    applyTheme(track);
    renderFilters();
    renderFocus();
    renderSwitcher();
    stage.replaceChildren();

    var intro = el("section", "panel");
    intro.appendChild(el("p", "framing", "🫶 " + track.framing));
    intro.appendChild(el("h2", "", track.emoji + " " + track.title));
    intro.appendChild(el("p", "", track.blurb));
    var stats = el("ul", "stats");
    stats.appendChild(el("li", "", "⏱️ " + round2(track.sprintHours).toFixed(2) + " h sprint"));
    stats.appendChild(el("li", "", "🧪 " + track.stats.pages + " Pages links"));
    stats.appendChild(el("li", "", "🎬 " + track.stats.videos + " own videos"));
    stats.appendChild(el("li", "", "📄 " + track.stats.pdfs + " PDFs"));
    intro.appendChild(stats);
    intro.appendChild(renderShare(track));
    stage.appendChild(intro);

    var total = hoursOf(track);
    var done = track.modules.reduce(function (sum, mod) {
      return sum + (state.checked[mod.id] ? mod.hours : 0);
    }, 0);
    var left = round2(total - done);
    var progress = el("section", "panel");
    progress.appendChild(el("h2", "", "🌱 Sprint progress"));
    var bar = el("div", "bar");
    var fill = document.createElement("span");
    fill.style.width = (total ? Math.min(100, (done / total) * 100) : 0) + "%";
    bar.appendChild(fill);
    progress.appendChild(bar);
    progress.appendChild(el("p", "remain", left.toFixed(2) + " h remaining of " + round2(total).toFixed(2) + " h"));
    stage.appendChild(progress);

    var map = el("section", "panel");
    map.appendChild(el("h2", "", "🗺️ Concept-first flow"));
    var flow = el("div", "flow");
    track.concepts.forEach(function (step) {
      var card = el("article", "card");
      card.appendChild(el("h3", "", step.emoji + " " + step.title));
      card.appendChild(el("p", "", step.text));
      flow.appendChild(card);
    });
    map.appendChild(flow);
    stage.appendChild(map);

    var list = el("section", "panel");
    list.appendChild(el("h2", "", "✅ Module checklist"));
    track.modules.forEach(function (mod) { list.appendChild(renderModule(mod)); });
    stage.appendChild(list);

    var labs = el("section", "panel");
    labs.appendChild(el("h2", "", "🔗 Free courses, notes, and live labs"));
    var courseCards = track.modules.filter(function (mod) { return mod.href; }).map(function (mod) {
      return { title: mod.title, href: mod.href, note: mod.note, verify: mod.verify };
    });
    labs.appendChild(el("h3", "", "In this sprint"));
    labs.appendChild(renderCards(courseCards, "The linked lessons for this sprint are listed once their addresses are known."));
    labs.appendChild(el("h3", "", "Live labs"));
    labs.appendChild(renderCards(track.labs, "No separate public lab was listed for this track."));
    if (track.later && track.later.length) {
      labs.appendChild(el("h3", "", "Outside this sprint"));
      labs.appendChild(renderCards(track.later, ""));
    }
    stage.appendChild(labs);

    var vault = el("section", "panel");
    vault.appendChild(el("h2", "", "🗃️ Videos, shorts, and notes"));
    var search = document.createElement("input");
    search.className = "search";
    search.id = "vault-search";
    search.type = "search";
    search.placeholder = "Search titles and notes";
    search.value = state.query;
    search.setAttribute("aria-label", "Search the vault");
    vault.appendChild(search);
    var q = state.query.trim().toLowerCase();
    var matches = track.vault.filter(function (item) {
      if (!q) return true;
      return [item.title, item.kind, item.localPath, item.note].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var vaultList = el("div", "vault-list");
    if (!matches.length) vaultList.appendChild(el("p", "empty", "Nothing in this track matches that search."));
    matches.forEach(function (item) {
      var card = el("article", "card");
      var mark = item.kind === "pdf" ? "📄 " : item.kind === "video" ? "🎬 " : "📁 ";
      card.appendChild(el("h3", "", mark + item.title));
      if (item.localPath) card.appendChild(el("p", "", item.localPath));
      if (item.note) card.appendChild(el("p", "", item.note));
      var play = playHref(state.mediaBase, item.localPath);
      if (play) {
        var tools = el("div", "tools");
        addLink(tools, play, "▶️ Play from media base");
        card.appendChild(tools);
      }
      vaultList.appendChild(card);
    });
    vault.appendChild(vaultList);
    stage.appendChild(vault);
  }

  filters.addEventListener("click", function (event) {
    var btn = event.target.closest("button");
    if (!btn || !btn.dataset.cat) return;
    state.category = btn.dataset.cat;
    saveState();
    renderFilters();
    renderSwitcher();
  });

  switcher.addEventListener("click", function (event) {
    var pin = event.target.closest("[data-pin]");
    if (pin) {
      var id = pin.dataset.pin;
      var at = state.focus.indexOf(id);
      if (at === -1) state.focus.push(id);
      else state.focus.splice(at, 1);
      saveState();
      renderFocus();
      renderSwitcher();
      return;
    }
    var open = event.target.closest("[data-track]");
    if (!open) return;
    state.trackId = open.dataset.track;
    saveState();
    render();
  });

  focusBox.addEventListener("click", function (event) {
    var chip = event.target.closest("[data-track]");
    if (!chip) return;
    state.trackId = chip.dataset.track;
    saveState();
    render();
  });

  stage.addEventListener("change", function (event) {
    if (!event.target.dataset || !event.target.dataset.mod) return;
    state.checked[event.target.dataset.mod] = event.target.checked;
    saveState();
    render();
  });

  stage.addEventListener("input", function (event) {
    if (event.target.id !== "vault-search") return;
    state.query = event.target.value;
    saveState();
    var list = stage.querySelector(".vault-list");
    if (!list) return;
    var track = current();
    var q = state.query.trim().toLowerCase();
    list.replaceChildren();
    var matches = track.vault.filter(function (item) {
      if (!q) return true;
      return [item.title, item.kind, item.localPath, item.note].join(" ").toLowerCase().indexOf(q) !== -1;
    });
    if (!matches.length) {
      list.appendChild(el("p", "empty", "Nothing in this track matches that search."));
      return;
    }
    matches.forEach(function (item) {
      var card = el("article", "card");
      var mark = item.kind === "pdf" ? "📄 " : item.kind === "video" ? "🎬 " : "📁 ";
      card.appendChild(el("h3", "", mark + item.title));
      if (item.localPath) card.appendChild(el("p", "", item.localPath));
      if (item.note) card.appendChild(el("p", "", item.note));
      var play = playHref(state.mediaBase, item.localPath);
      if (play) {
        var tools = el("div", "tools");
        addLink(tools, play, "▶️ Play from media base");
        card.appendChild(tools);
      }
      list.appendChild(card);
    });
  });

  trackSearch.addEventListener("input", function () {
    state.trackQuery = trackSearch.value;
    saveState();
    renderSwitcher();
  });

  if (mediaInput) mediaInput.addEventListener("input", function () {
    state.mediaBase = mediaInput.value.trim();
    saveState();
  });
  if (mediaInput) mediaInput.addEventListener("change", function () {
    render();
  });

  document.getElementById("print").addEventListener("click", function () {
    window.print();
  });

  fetch("data/tracks.json")
    .then(function (res) {
      if (!res.ok) throw new Error("catalog");
      return res.json();
    })
    .then(function (json) {
      data = json;
      if (!data.tracks.some(function (track) { return track.id === state.trackId; })) state.trackId = data.tracks[0].id;
      state.focus = state.focus.filter(function (id) {
        return data.tracks.some(function (track) { return track.id === id; });
      });
      render();
    })
    .catch(function () {
      stage.textContent = "The track file did not load. Serve this folder over http so the catalog can be read.";
    });
})();
