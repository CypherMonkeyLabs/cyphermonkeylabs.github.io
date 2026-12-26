/* Pre-paint. Light presets only. No dark color scheme. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  root.style.colorScheme = "light";
  var themes = { meadow: 1, cream: 1, mint: 1, peach: 1 };
  var papers = { meadow: "#FFFDF7", cream: "#FFF8EE", mint: "#F4FBFA", peach: "#FFF6F3" };
  var stored = {};
  try {
    stored = JSON.parse(localStorage.getItem("cml.studio") || "{}") || {};
  } catch (error) {
    stored = {};
  }
  var params = new URLSearchParams(location.search);
  var theme = params.get("theme") || stored.theme || "meadow";
  if (!themes[theme]) theme = "meadow";
  root.dataset.theme = theme;
  var text = stored.text || "md";
  if (text === "sm" || text === "lg" || text === "xl") root.dataset.text = text;
  if (stored.calm) root.dataset.calm = "on";
  var media;
  try { media = window.matchMedia("(prefers-reduced-motion: reduce)"); } catch (error) { /* Reduce by default. */ }
  // Older settings snapshots wrote full even when motion was never touched.
  var saved = stored.motionChoice || (stored.motion === "reduce" ? "reduce" : "system");
  var current, currentSource;
  function setMotion(choice, source) {
    current = choice;
    currentSource = source;
    var explicit = choice === "full" || choice === "reduce";
    var nextSource = explicit ? source : "system";
    var next = explicit ? choice : (!media || media.matches ? "reduce" : "full");
    if (root.dataset.motionSource !== nextSource) root.dataset.motionSource = nextSource;
    if (root.dataset.motion !== next) root.dataset.motion = next;
    var control = document.getElementById("set-motion");
    if (control && control.type === "checkbox") control.checked = root.dataset.motion === "reduce";
    else if (control) control.value = explicit ? choice : "system";
  }
  function restoreMotion() {
    var query = new URLSearchParams(location.search).get("motion");
    if (query === "reduce" || query === "full" || query === "system") setMotion(query, "query");
    else setMotion(saved, "user");
  }
  restoreMotion();
  // Cached shells also write motion on unrelated settings changes.
  // Match the known command AND its synchronous toggle before adopting it.
  var modernShell = false;
  var command;
  function watchCommand(event) {
    if (modernShell || event.defaultPrevented) return;
    var target = event.target;
    var palette = document.getElementById("palette");
    if (event.type === "keydown" && event.key === "m") {
      if (event.metaKey || event.ctrlKey || event.altKey || target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      palette = null;
    } else {
      if (!palette || palette.hidden) return;
      var option;
      if (event.type === "click") option = target.closest?.("button[role=option]");
      else if (event.key === "Enter" && target.id === "palette-input")
        option = palette.querySelector("button[role=option][aria-selected=true]");
      if (!option || !palette.contains(option) || option.firstElementChild?.textContent !== "Toggle motion") return;
    }
    command = { event: event, palette: palette, next: root.dataset.motion === "reduce" ? "full" : "reduce", live: true };
    // Node's EventTarget reports eventPhase 0 after the first listener, so mark the
    // end of this dispatch with a bubble listener added now; it runs after the
    // cached shell's own bubble listeners on document.
    var pending = command;
    document.addEventListener(event.type, function () {
      if (command !== pending) return;
      acceptCommand();
      if (command === pending) command = null;
    }, { once: true });
  }
  function acceptCommand() {
    if (!command || !command.live || command.next !== root.dataset.motion ||
        (command.palette && !command.palette.hidden)) return;
    saved = command.next;
    command = null;
    setMotion(saved, "user");
  }
  function finishCommand(event) {
    if (command && command.event === event) {
      acceptCommand();
      command = null;
    }
  }
  ["keydown", "click"].forEach(function (type) {
    document.addEventListener(type, watchCommand, true);
    window.addEventListener(type, finishCommand);
  });
  var guard;
  if (window.MutationObserver) {
    guard = new window.MutationObserver(function () {
      if (modernShell) return;
      acceptCommand();
      setMotion(current, currentSource);
    });
    guard.observe(root, { attributes: true, attributeFilter: ["data-motion", "data-motion-source"] });
  }
  document.addEventListener("cml-motion-connect", function (event) {
    modernShell = true;
    if (guard) guard.disconnect();
    event.preventDefault();
  });
  document.addEventListener("DOMContentLoaded", function () {
    if (!modernShell) setMotion(current, currentSource);
  });
  document.addEventListener("change", function (event) {
    var control = event.target;
    if (modernShell || control.id !== "set-motion") return;
    saved = control.type === "checkbox" ? (control.checked ? "reduce" : "full") : control.value;
    setMotion(saved, "user");
  }, true);
  window.addEventListener("popstate", restoreMotion);
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) restoreMotion();
  });
  function followSystem() {
    if (root.dataset.motionSource === "system") setMotion("system");
  }
  if (media && media.addEventListener) media.addEventListener("change", followSystem);
  else if (media && media.addListener) media.addListener(followSystem);
  document.addEventListener("cml-motion", function (event) {
    saved = event.detail;
    setMotion(saved, "user");
  });
  document.addEventListener("cml-motion-restore", function (event) {
    saved = event.detail;
    restoreMotion();
  });
  var color = document.getElementById("theme-color");
  if (color) color.setAttribute("content", papers[theme]);
})();
