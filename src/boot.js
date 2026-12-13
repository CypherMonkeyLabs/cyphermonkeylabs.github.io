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
  var reduce = false;
  try {
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (error) {
    reduce = false;
  }
  var motion = params.get("motion") || stored.motion || (reduce ? "reduce" : "full");
  if (motion !== "reduce" && motion !== "full") motion = reduce ? "reduce" : "full";
  root.dataset.motion = motion;
  var color = document.getElementById("theme-color");
  if (color) color.setAttribute("content", papers[theme]);
})();
