export function labPath(id) {
  return typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)
    ? `/labs/${id}/` : null;
}

export function catalogRoutes(json) {
  const paths = new Map([["/", "/"], ["/privacy.html", "/privacy.html"]]);
  function directory(path) {
    paths.set(path, path);
    paths.set(path.slice(0, -1), path);
  }
  for (const path of ["/labs/", "/ecosystem/", "/open-source/", "/community/", "/about/"]) {
    directory(path);
  }

  let rows;
  try {
    rows = JSON.parse(json || "[]");
  } catch {
    rows = [];
  }
  const byId = new Map();
  for (const row of Array.isArray(rows) ? rows : []) {
    const href = labPath(row?.id);
    if (!href || byId.has(row.id) || typeof row.title !== "string" || !row.title.trim()) continue;
    if (row.href !== href && row.href !== href.slice(0, -1)) continue;
    directory(href);
    byId.set(row.id, {
      title: row.title, href,
      hint: typeof row.track === "string" && row.track || "lab",
    });
  }
  return {
    commands: [...byId.values()],
    resolve: href => paths.get(href),
    navigate(target, href) {
      const path = paths.get(href);
      if (!path) return false;
      target.href = path;
      return true;
    },
    saved: ids => Array.isArray(ids) ? ids.map(id => byId.get(id)).filter(Boolean) : [],
  };
}
