const panel = document.querySelector(".repo-options");
const button = panel.querySelector("button");
const status = panel.querySelector('[role="status"]');
const cards = [...document.querySelectorAll(".project-list [data-project]")];

async function loadStars(card, signal) {
  const output = card.querySelector("[data-stars]");
  output.textContent = "";
  try {
    const id = encodeURIComponent(card.dataset.project);
    const response = await fetch(`https://api.github.com/repos/CypherMonkeyLabs/${id}`, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal,
    });
    if (!response.ok) throw new Error();
    const { stargazers_count: count } = await response.json();
    if (!Number.isSafeInteger(count) || count < 0) throw new Error();
    output.textContent = ` · ${count.toLocaleString()} ${count === 1 ? "star" : "stars"}`;
    return true;
  } catch {
    output.textContent = " · Stars unavailable";
    return false;
  }
}

button.addEventListener("click", async () => {
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = "Loading GitHub stars…";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const results = await Promise.all(cards.map(card => loadStars(card, controller.signal)));
    const loaded = results.filter(Boolean).length;
    status.textContent = loaded
      ? `Loaded stars for ${loaded} of ${cards.length} projects.`
      : "GitHub stars are unavailable. Try again later.";
  } finally {
    clearTimeout(timeout);
    button.textContent = "Refresh GitHub stars";
    button.disabled = false;
  }
});
panel.hidden = false;
