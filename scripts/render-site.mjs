import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { labPath } from '../src/catalog-routes.js';

const ORIGIN = 'https://cyphermonkeylabs.com';
const TODAY = '2026-12-13';
const FREE = 'Always free. No fees, no services, no sales.';
const TAGLINE = 'Free labs and tools for the community.';
const DISCLAIMER = 'CypherMonkey Labs is a free, independent learning project. It is not affiliated with, sponsored by, or endorsed by Amazon Web Services, Microsoft, Cisco (Webex), Five9, Genesys, NICE, Google, or any other company named on this site. Product names belong to their owners and are used so a learner can tell the labs apart.';
const MOTTO = 'Not just fun, also good work.';
const SITEKEY = '0x4AAAAAAFX-0D95hXYzwVx-';

const CSP_INDEX = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self' data:; connect-src 'self' https://contact.cyphermonkeylabs.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'";
const CSP_COMMUNITY = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self' data:; connect-src 'self' https://contact.cyphermonkeylabs.com https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' https://contact.cyphermonkeylabs.com";
const CSP_OSS = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self' data:; connect-src 'self' https://api.github.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'";
const CSP_PAGE = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self' data:; connect-src 'self'; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'";

const ICONS = {
  handset: '<path d="M8 4h2.2c.4 0 .7.3.8.7l.6 2.4a1 1 0 0 1-.5 1.1L9.6 9.8a10 10 0 0 0 4.6 4.6l1.6-1.5a1 1 0 0 1 1.1-.2l2.4.8c.4.1.7.5.7.9V17a2 2 0 0 1-2 2A13 13 0 0 1 5 8a2 2 0 0 1 2-2z"/>',
  headset: '<path d="M4 13a8 8 0 0 1 16 0"/><path d="M4 13v3.5A1.5 1.5 0 0 0 5.5 18H7v-5"/><path d="M20 13v3.5A1.5 1.5 0 0 1 18.5 18H17v-5"/>',
  'cloud-phone': '<path d="M7 17h10a4 4 0 0 0 .4-8 5 5 0 0 0-9.6-1.5A3.5 3.5 0 0 0 7 17z"/><path d="M12 13v3M10.5 14.5h3"/>',
  waveform: '<path d="M4 12h2M8 8v8M12 5v14M16 8v8M20 12h2"/>',
  nodes: '<circle cx="6" cy="12" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="18" cy="17" r="2"/><path d="M8 12h8M16.2 8.2 8.6 11M16.2 15.8 8.6 13"/>',
  chat: '<path d="M5 6h14v9H8l-3 3z"/>',
  spark: '<path d="M12 3.2 13.2 8.4 18.5 9.6 13.2 10.8 12 16l-1.2-5.2L5.5 9.6l5.3-1.2z"/>',
  gem: '<path d="M7 4h10l3 5-8 11L4 9z"/><path d="M4 9h16M9 4l3 5 3-5"/>',
  video: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>',
  route: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 7c6 0 4 10 8 10"/>',
  book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 5.5V21"/>',
  shield: '<path d="M12 3.5 19 6v6.2c0 4-2.8 6.6-7 8.3-4.2-1.7-7-4.3-7-8.3V6z"/>',
};

const SWATCHES = ['blush', 'peach', 'lemon', 'mint', 'sky', 'lilac'];

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function timeBucket(time) {
  const amount = Number.parseInt(time, 10);
  if (/min/i.test(time)) return amount <= 90 ? 'short' : 'medium';
  if (amount >= 4) return 'long';
  return 'medium';
}

function emblem(icon, index) {
  const swatch = SWATCHES[index % SWATCHES.length];
  const body = ICONS[icon] || ICONS.spark;
  return `<svg class="emblem swatch-${swatch}" viewBox="0 0 24 24" aria-hidden="true"><circle class="swatch" cx="12" cy="12" r="11"></circle>${body}</svg>`;
}

function slug(term) {
  return term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function labIndex(labs) {
  return labs.map((lab) => ({
    id: lab.id,
    title: lab.title,
    href: labPath(lab.id),
    track: lab.track,
  }));
}

function layout({
  title, description, canonical, body, current, labId, scripts, csp, jsonLd, robots,
}) {
  const index = JSON.stringify(labIndex(globalThis.__labs)).replace(/</g, '\\u003c');
  const nav = [
    ['/labs/', 'Labs', 'labs'],
    ['/ecosystem/', 'Ecosystem', 'ecosystem'],
    ['/open-source/', 'Open Source', 'oss'],
    ['/community/', 'Community', 'community'],
  ];
  const tabs = [['/', 'Home', 'home'], ...nav];
  const link = (href, label, id) => `<a href="${href}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
  const switcher = globalThis.__labs.map((lab) => `<li><a href="/labs/${lab.id}/">${esc(lab.shortTitle || lab.title)}<span>${esc(lab.difficulty || '')}</span></a></li>`).join('');
  return `<!doctype html>
<html lang="en" data-theme="meadow" data-motion="full">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" id="theme-color" content="#FFFDF7">
<meta name="color-scheme" content="light">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="cml-contact-mode" content="worker">
<meta name="cml-contact-endpoint" content="https://contact.cyphermonkeylabs.com">
<meta name="cml-turnstile-sitekey" content="${SITEKEY}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ORIGIN}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ORIGIN}/og.png">
${robots ? `<meta name="robots" content="${robots}">` : ''}
<meta http-equiv="Content-Security-Policy" content="${csp}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/tokens.css">
<link rel="stylesheet" href="/assets/css/shell.css">
<link rel="stylesheet" href="/assets/css/pages.css">${current === 'home' ? '\n<link rel="stylesheet" href="/assets/css/home.css">' : ''}
<script src="/assets/js/boot.js"></script>
${jsonLd || ''}
</head>
<body data-page="${esc(current)}"${labId ? ` data-lab="${esc(labId)}"` : ''}>
<a class="skip" href="#main">Skip to main content</a>
<header class="topbar">
  <a class="logo" href="/"><span class="logo-mark" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24"><circle class="swatch swatch-lemon" cx="12" cy="12" r="10"></circle><path d="M8 14c1.2 1.4 6.8 1.4 8 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
  </span>CypherMonkey Labs</a>
  <nav class="topnav" aria-label="Primary">${nav.map(([href, label, id]) => link(href, label, id)).join('')}</nav>
  <div class="top-actions">
    <button type="button" class="icon-btn" data-cmd="palette" aria-keyshortcuts="Meta+K Control+K">Search <kbd class="kbd-desktop">⌘K</kbd></button>
    <button type="button" class="icon-btn" data-cmd="dock" aria-pressed="true" aria-keyshortcuts=".">Dock</button>
  </div>
</header>
<div class="frame">
  <main id="main" class="page-main" tabindex="-1" data-pagefind-body>${body}</main>
  <aside class="dock" id="dock" aria-label="Utility dock" data-pagefind-ignore>
    <div class="dock-tabs" role="tablist" aria-label="Dock">
      <button type="button" role="tab" data-dock-tab="switcher" aria-selected="true">Labs</button>
      <button type="button" role="tab" data-dock-tab="settings" aria-selected="false">Settings</button>
      <button type="button" role="tab" data-dock-tab="keys" aria-selected="false">Keys</button>
      <button type="button" role="tab" data-dock-tab="progress" aria-selected="false">Progress</button>
      <button type="button" role="tab" data-dock-tab="map" aria-selected="false">Map</button>
    </div>
    <div class="dock-panel" data-dock-panel="switcher" role="tabpanel">
      <h2>Quick lab switcher</h2>
      <ul class="switcher">${switcher}</ul>
    </div>
    <div class="dock-panel" data-dock-panel="settings" role="tabpanel" hidden>
      <h2>Settings</h2>
      <div class="settings-grid">
        <label>Theme <select id="set-theme">${['meadow', 'cream', 'mint', 'peach'].map((id) => `<option value="${id}">${id === 'meadow' ? 'Rainbow Meadow' : id === 'cream' ? 'Warm Cream Studio' : id === 'mint' ? 'Mint Sky Lab' : 'Peach Blossom'}</option>`).join('')}</select></label>
        <label>Text size <select id="set-text"><option value="sm">Small</option><option value="md" selected>Medium</option><option value="lg">Large</option><option value="xl">Extra large</option></select></label>
        <label class="checkline"><input id="set-calm" type="checkbox"> Calm mode</label>
        <label>Motion <select id="set-motion"><option value="system">Follow system</option><option value="reduce">Reduce motion</option><option value="full">Full motion</option></select></label>
        <label class="checkline"><input id="set-sound" type="checkbox"> UI sounds</label>
        <label class="checkline"><input id="set-narration" type="checkbox"> Narration</label>
        <label>Voice <select id="set-voice"></select></label>
        <label>Speed <input id="set-rate" type="range" min="0.6" max="1.4" step="0.1" value="1"></label>
        <button type="button" class="btn" id="set-read">Read this page</button>
        <p class="hint">Narration uses the browser speech API only when you press Read. Nothing speaks on its own.</p>
      </div>
    </div>
    <div class="dock-panel" data-dock-panel="keys" role="tabpanel" hidden>
      <h2>Shortcuts</h2>
      <ul class="shortcut-list">
        <li><kbd>⌘K</kbd> Search</li>
        <li><kbd>/</kbd> Search</li>
        <li><kbd>.</kbd> Dock</li>
        <li><kbd>g</kbd> then <kbd>l</kbd> Labs</li>
        <li><kbd>g</kbd> then <kbd>e</kbd> Ecosystem</li>
        <li><kbd>g</kbd> then <kbd>o</kbd> Open Source</li>
        <li><kbd>t</kbd> Next theme</li>
        <li><kbd>m</kbd> Motion</li>
        <li><kbd>?</kbd> This list</li>
      </ul>
      <button type="button" class="btn-quiet" data-shortcuts>Open shortcut dialog</button>
    </div>
    <div class="dock-panel" data-dock-panel="progress" role="tabpanel" hidden>
      <h2>Progress and bookmarks</h2>
      <p class="hint">Stored in this browser under cml.studio.</p>
      <div id="progress-box"></div>
    </div>
    <div class="dock-panel" data-dock-panel="map" role="tabpanel" hidden>
      <h2>Ecosystem mini-map</h2>
      <ul class="mini-list">
        <li><a href="/labs/?domain=protocols">Voice</a></li>
        <li><a href="/labs/?domain=unified-comms">UC</a></li>
        <li><a href="/labs/?domain=contact-center">Contact center</a></li>
        <li><a href="/labs/?domain=ai">AI</a></li>
        <li><a href="/ecosystem/">Full map</a></li>
      </ul>
    </div>
  </aside>
</div>
<nav class="tabbar" aria-label="Mobile">${tabs.map(([href, label, id]) => link(href, label, id)).join('')}</nav>
<button type="button" class="dock-backdrop" data-dock-backdrop aria-label="Close dock"></button>
<div id="palette" class="palette" hidden>
  <div class="palette-dialog" role="dialog" aria-modal="true" aria-labelledby="palette-title">
    <h2 id="palette-title">Search</h2>
    <input id="palette-input" type="search" placeholder="Labs, pages, and notes" aria-label="Search" autocomplete="off">
    <ul id="palette-list" class="palette-list" role="listbox"></ul>
  </div>
</div>
<div id="shortcuts" class="shortcuts" hidden>
  <div class="shortcuts-card" role="dialog" aria-modal="true" aria-labelledby="shortcut-title">
    <h2 id="shortcut-title">Keyboard shortcuts</h2>
    <ul class="shortcut-list">
      <li><kbd>⌘K</kbd> or <kbd>/</kbd> open search</li>
      <li><kbd>.</kbd> toggle the dock</li>
      <li><kbd>g</kbd> then <kbd>l</kbd>, <kbd>e</kbd>, or <kbd>o</kbd> jump to Labs, Ecosystem, or Open Source</li>
      <li><kbd>t</kbd> cycle the light theme</li>
      <li><kbd>m</kbd> reduce or restore motion</li>
      <li><kbd>?</kbd> show this dialog</li>
      <li><kbd>Esc</kbd> close</li>
    </ul>
    <button type="button" class="btn" data-close>Close</button>
  </div>
</div>
<footer class="site-footer" data-pagefind-ignore>
  <div class="footer-links">
    <a href="/labs/">Labs</a>
    <a href="/ecosystem/">Ecosystem</a>
    <a href="/open-source/">Open Source</a>
    <a href="/community/">Bring a lab to your community</a>
    <a href="/about/">About</a>
    <a href="/privacy.html">Privacy</a>
    <a class="linktree" href="https://linktr.ee/CypherMonkey">Community links</a>
    <a href="https://github.com/CypherMonkeyLabs">GitHub</a>
  </div>
  <p>${esc(TAGLINE)} ${esc(FREE)}</p>
  <p>${esc(DISCLAIMER)}</p>
  <p><strong>${esc(MOTTO)}</strong> See <a href="/privacy.html#licenses">which site code and text the MIT and CC BY-NC-SA 4.0 licenses cover</a>. Check each repository’s license before reuse.</p>
</footer>
<script type="application/json" id="lab-index">${index}</script>
<script type="module" src="/assets/js/shell.js"></script>
${scripts || ''}
</body>
</html>
`;
}

function card(lab, index, featured = false) {
  const bucket = timeBucket(lab.time);
  return `<article class="card${featured ? ' featured' : ''}" data-tags="${esc((lab.tags || []).join(' '))}" data-minutes="${Number.parseFloat(lab.time) * (/min/i.test(lab.time) ? 1 : 60)}" data-domain="${esc(lab.category)}" data-level="${esc(lab.difficulty)}" data-time="${bucket}" data-track="${esc(lab.track)}">
    ${emblem(lab.icon, index)}
    <h2><a href="/labs/${lab.id}/">${esc(lab.title)}</a></h2>
    <p>${esc(lab.tagline)}</p>
    <p class="meta"><span>${esc(lab.difficulty)}</span><span>${esc(lab.time)}</span><span>${esc(lab.track)}</span></p>
  </article>`;
}

function home(labs, repos, categories) {
  const featured = labs.find((lab) => lab.id === 'sip-universe') || labs[0];
  const tracks = [
    ['/labs/?domain=protocols&level=starter', 'Start with voice', 'SIP first, then trunks and calling APIs.'],
    ['/labs/?domain=contact-center', 'Contact center path', 'Queues, menus, and agent desks you can study for free.'],
    ['/labs/?domain=ai', 'AI and code', 'Prompts, Python, and Gem desks with the sources left in view.'],
    ['/labs/?domain=unified-comms', 'UC campus', 'Calling, meetings, and the admin surfaces around them.'],
  ];
  const groups = new Map();
  for (const lab of labs) {
    if (!groups.has(lab.category)) groups.set(lab.category, []);
    groups.get(lab.category).push(lab);
  }
  const topics = [...groups].map(([id, items]) => {
    const category = categories.find((entry) => entry.id === id);
    return {
      id, items,
      label: category?.label || id.replaceAll('-', ' '),
      icon: category?.glyph || items[0].icon,
      order: category?.order ?? Infinity,
    };
  }).sort((a, b) => a.order - b.order);
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'CypherMonkey Labs',
        url: `${ORIGIN}/`,
        description: TAGLINE,
      },
      {
        '@type': 'ItemList',
        name: 'CypherMonkey labs',
        itemListElement: labs.map((lab, position) => ({
          '@type': 'ListItem',
          position: position + 1,
          item: {
            '@type': 'LearningResource',
            name: lab.title,
            description: lab.summary,
            url: lab.url,
          },
        })),
      },
    ],
  };
  const body = `
    <section class="hero">
      <div>
        <p class="eyebrow">Community studio · <span data-theme-name>Rainbow Meadow</span></p>
        <h1>${esc(TAGLINE)}</h1>
        <p class="lede">Trace a voice call, explore a contact center, or practice Python. Choose a topic and learn at your own pace.</p>
        <p class="free-line">${esc(FREE)}</p>
        <div class="hero-actions">
          <a class="btn-primary" href="/labs/">Browse all labs</a>
          <a class="btn" href="#topics-title">Explore by topic ↓</a>
          <a class="btn" href="/community/">Bring a lab to your community</a>
        </div>
      </div>
      <div class="garden-wrap">
        <canvas data-garden="hero" aria-hidden="true"></canvas>
        <button type="button" class="btn" data-garden-pause hidden>Pause garden demo</button>
        <p class="visually-hidden">A decorative canvas garden of pastel paths and geometric plants. It pauses when it is off screen or when motion is reduced.</p>
      </div>
    </section>
    <section class="section discovery" aria-labelledby="topics-title">
      <h2 id="topics-title" tabindex="-1">What would you like to explore?</h2>
      <p>Choose a shortcut to the lab hub or expand a topic to see individual lessons.</p>
      <div class="chip-row">
        <a class="btn" href="/labs/?level=starter">First steps</a>
        <a class="btn" href="/labs/?time=short">90 minutes or less</a>
        <a class="btn" href="/labs/?domain=protocols&amp;level=starter">Start with voice</a>
      </div>
      <div class="topics">
        ${topics.map(({ id, label, icon, items }, index) => `<details class="topic swatch-${SWATCHES[index % SWATCHES.length]}">
          <summary>${emblem(icon, index)}<span>${esc(label)}<small>${items.length} ${items.length === 1 ? 'resource' : 'resources'}</small></span></summary>
          <ul>${items.map((lab) => `<li><a href="/labs/${esc(lab.id)}/">${esc(lab.title)}<small>${esc(lab.difficulty)} · ${esc(lab.time)}</small></a></li>`).join('')}</ul>
          <a href="/labs/?domain=${encodeURIComponent(id)}">Browse ${esc(label)} →</a>
        </details>`).join('')}
      </div>
    </section>
    <section class="section" aria-labelledby="featured-title">
      <h2 id="featured-title">Featured lab</h2>
      <div class="card featured spotlight">
        ${emblem(featured.icon, 4)}
        <h3><a href="/labs/${featured.id}/">${esc(featured.title)}</a></h3>
        <p>${esc(featured.summary)}</p>
        <p class="meta"><span>${esc(featured.difficulty)}</span><span>${esc(featured.time)}</span><span>${esc(featured.track)}</span></p>
        <div class="demo-wrap">
          <canvas data-garden="sip" role="img" aria-label="SIP call setup in order: INVITE (start the call), 100 Trying, 180 Ringing, 200 OK (answered), ACK (acknowledge the answer)."></canvas>
          <button type="button" class="btn" data-garden-pause hidden>Pause SIP demo</button>
        </div>
        <p><a class="btn-primary" href="${esc(featured.url)}">Open the free lab</a></p>
      </div>
    </section>
    <section class="section" aria-labelledby="shelf-title">
      <h2 id="shelf-title">Open source tool shelf</h2>
      <p>Explore five practice projects. Check each repository’s license before reuse.</p>
      <div class="shelf">
        ${repos.map((repo) => `<article class="repo-tile"><h3><a href="${esc(repo.href)}">${esc(repo.name)}</a></h3><p>${esc(repo.summary)}</p></article>`).join('')}
      </div>
      <p><a href="/open-source/">See license notes</a></p>
    </section>
    <section class="section" aria-labelledby="tracks-title">
      <h2 id="tracks-title">Quick-start tracks</h2>
      <div class="track-grid">
        ${tracks.map(([href, title, text]) => `<a class="track" href="${href}"><h3>${title}</h3><p>${text}</p></a>`).join('')}
      </div>
    </section>
    <section class="section" aria-labelledby="community-title">
      <h2 id="community-title">Bring a lab to your community</h2>
      <p>Schools, libraries, and neighbor groups can use these labs for free. Tell us the language you need and the content you want learners to see. ${esc(FREE)}</p>
      <p><a class="btn" href="/community/">Write to the studio</a></p>
    </section>`;
  return layout({
    title: 'CypherMonkey Labs',
    description: TAGLINE,
    canonical: `${ORIGIN}/`,
    body,
    current: 'home',
    csp: CSP_INDEX,
    scripts: '<script type="module" src="/assets/js/garden.js"></script>',
    jsonLd: `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`,
  });
}

function labsPage(labs) {
  const domains = [...new Set(labs.map((lab) => lab.category))];
  const body = `
    <header class="hub-intro">
      <p class="eyebrow">Free learning library</p>
      <h1>Lab hub</h1>
      <p>Explore hands-on labs and the gallery. Share a filtered view by copying the address.</p>
    </header>
    <form hidden id="lab-filters" role="search" aria-label="Lab library" action="/labs/" method="get">
      <label>Find a lab<input type="search" name="q" placeholder="Try SIP or Python" autocomplete="off"></label>
      <label>Domain<select name="domain"><option value="">Any</option>${domains.map((id) => `<option value="${esc(id)}">${esc(id === 'ai' ? 'AI' : id.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase()))}</option>`).join('')}</select></label>
      <label>Level<select name="level"><option value="">Any</option><option value="starter">Starter</option><option value="explorer">Explorer</option><option value="navigator">Navigator</option></select></label>
      <label>Time<select name="time"><option value="">Any</option><option value="short">Short</option><option value="medium">Medium</option><option value="long">Long</option></select></label>
      <label>Sort by<select name="sort"><option value="">Default</option><option value="title">Title A–Z</option><option value="time">Shortest first</option></select></label>
      <button class="btn" type="reset">Clear all</button>
    </form>
    <p id="lab-count" role="status" aria-atomic="true">${labs.length} results</p>
    <div id="lab-empty" hidden>
      <h2>No matches</h2>
      <p>Try fewer words or select Any for a filter.</p>
      <button class="btn" form="lab-filters" type="reset">Show everything</button>
    </div>
    <div class="bento" id="lab-results">${labs.map((lab, index) => card(lab, index, lab.id === 'sip-universe')).join('')}</div>`;
  return layout({
    title: 'Labs · CypherMonkey Labs',
    description: 'Filter free community labs by domain, level, and time.',
    canonical: `${ORIGIN}/labs/`,
    body,
    current: 'labs',
    scripts: '<script type="module" src="/assets/js/labs.js"></script>',
    csp: CSP_PAGE,
  });
}

function labPage(lab, index, labs) {
  const related = labs.filter((item) => item.track === lab.track && item.id !== lab.id).slice(0, 3);
  const sources = (lab.sources || []).map((source) => `<li><a href="${esc(source.url)}">${esc(source.title)}</a></li>`).join('');
  const vendors = (lab.vendorsReferenced || []).join(', ');
  const body = `
    <article class="prose">
      ${emblem(lab.icon, index)}
      <p class="eyebrow">${esc(lab.track)} · ${esc(lab.kind)}</p>
      <h1>${esc(lab.title)}</h1>
      <p class="lede">${esc(lab.tagline)}</p>
      <p class="meta"><span>Level ${esc(lab.difficulty)}</span><span>${esc(lab.time)}</span><span>${esc(lab.category)}</span></p>
      <p>${esc(lab.summary)}</p>
      <p><a class="btn-primary" href="${esc(lab.url)}">Open the free lab</a> <a class="btn" href="${esc(lab.repo)}">Source repository</a></p>
      <p><button type="button" class="btn" data-bookmark="${esc(lab.id)}" aria-pressed="false">Bookmark</button></p>
      <h2>What you practice</h2>
      <ul>${(lab.tags || []).map((tag) => `<li>${esc(tag.replaceAll('-', ' '))}</li>`).join('')}</ul>
      <h2>Sources</h2>
      <ul>${sources}</ul>
      ${vendors ? `<p>Names you will meet: ${esc(vendors)}. ${esc(DISCLAIMER)}</p>` : `<p>${esc(DISCLAIMER)}</p>`}
      <p>This is practice, not official training. ${esc(FREE)}</p>
      ${related.length ? `<h2>More on this track</h2><ul>${related.map((item) => `<li><a href="/labs/${item.id}/">${esc(item.title)}</a></li>`).join('')}</ul>` : ''}
    </article>`;
  return layout({
    title: `${lab.title} · CypherMonkey Labs`,
    description: lab.tagline,
    canonical: `${ORIGIN}/labs/${lab.id}/`,
    body,
    current: 'labs',
    labId: lab.id,
    csp: CSP_PAGE,
  });
}

function ecosystem(glossary, labs) {
  const byLetter = new Map();
  glossary.forEach((term) => {
    const letter = /^[A-Za-z]/.test(term.term) ? term.term[0].toUpperCase() : '#';
    if (!byLetter.has(letter)) byLetter.set(letter, []);
    byLetter.get(letter).push(term);
  });
  const letters = [...byLetter.keys()].sort();
  const labName = new Map(labs.map((lab) => [lab.id, lab.title]));
  const cards = letters.map((letter) => {
    const items = byLetter.get(letter).map((term) => {
      const id = slug(term.term);
      const links = (term.labs || []).filter((labId) => labName.has(labId)).map((labId) => `<a href="/labs/${labId}/">${esc(labName.get(labId))}</a>`).join(', ');
      return `<article class="glossary-card" id="term-${id}" data-term="${esc(`${term.term} ${term.full} ${term.summary}`.toLowerCase())}">
        <h3>${esc(term.term)}</h3>
        <p><strong>${esc(term.full)}</strong></p>
        <p>${esc(term.summary)}</p>
        ${links ? `<p class="meta">Labs: ${links}</p>` : ''}
      </article>`;
    }).join('');
    return `<section aria-labelledby="letter-${letter}"><h2 id="letter-${letter}">${letter}</h2><div class="glossary-list">${items}</div></section>`;
  }).join('');
  const columns = [
    ['Voice', 'sky', [['SIP', 'sip-universe'], ['RTP', 'sip-universe'], ['SBC', 'uc'], ['CPaaS', 'cpaas']]],
    ['UC', 'mint', [['UC', 'uc'], ['Webex', 'webex'], ['Teams Phone', 'microsoft-voice-cc'], ['Dial plan', 'uc']]],
    ['Contact center', 'peach', [['Queue', 'amazon-connect'], ['IVR', 'five9'], ['ACD', 'genesys-cloud'], ['CCaaS', 'nice-cxone']]],
    ['AI', 'lilac', [['Prompt', 'ai-lab'], ['RAG', 'ai-lab'], ['Python', 'python-lab'], ['Gem', 'gemini-gems']]],
  ];
  const mapNodes = columns.map((col, colIndex) => {
    const x = 20 + colIndex * 200;
    const head = `<a href="/ecosystem/#letter-${col[0][0]}"><rect x="${x}" y="8" width="170" height="36" rx="12" class="swatch swatch-${col[1]}"></rect><text x="${x + 12}" y="32">${esc(col[0])}</text></a>`;
    const kids = col[2].map((node, row) => {
      const y = 70 + row * 64;
      return `<a href="/labs/${node[1]}/"><rect x="${x}" y="${y}" width="170" height="48" rx="12"></rect><text x="${x + 12}" y="${y + 30}">${esc(node[0])}</text></a>`;
    }).join('');
    return head + kids;
  }).join('');
  const directory = [...labs].sort((a, b) => a.title.localeCompare(b.title, 'en'))
    .map((lab) => `<li><a href="/labs/${esc(lab.id)}/">${esc(lab.title)}</a></li>`).join('');
  const topics = columns.map(([title, , nodes]) => {
    const links = nodes.map(([label, id]) => `<li><a href="/labs/${esc(id)}/">${esc(label)}</a></li>`).join('');
    return `<div><a href="/ecosystem/#letter-${title[0]}">${esc(title)}</a><ul>${links}</ul></div>`;
  }).join('');
  const sisters = [
    ['WFM', 'Forecasts and schedules that match people to expected volume.', 'wfm'],
    ['Call recording', 'Saving a contact so a team can review it, with consent left visible.', 'call-recording'],
    ['E911', 'Emergency calling that carries a location. Read the official rule beside the lesson.', 'e911'],
    ['CRM', 'The record a screen pop may open when a contact arrives.', 'crm'],
    ['Analytics', 'Reports on paths and outcomes. A lab cites a number before it treats it as fact.', 'analytics'],
  ];
  const body = `
    <header class="prose">
      <p class="eyebrow">Ecosystem</p>
      <h1>From a phone call to an AI handoff</h1>
      <p>Follow a call through the map, open a practice lab or look up a term.</p>
      <nav class="eco-jumps" aria-label="Explore the ecosystem">
        <a href="#map-title">Mind map</a>
        <a href="#map-links">Topic list</a>
        <a href="#lab-directory">All labs (${labs.length})</a>
        <a href="#sister-title">Sister technologies</a>
        <a href="#sketch-title">Sketches</a>
        <a href="#glossary-title">Glossary</a>
      </nav>
    </header>
    <section class="section" aria-labelledby="map-title">
      <h2 id="map-title">Mind map</h2>
      <div class="zoom-bar" hidden>
        <output aria-label="Map zoom">100%</output>
        <button type="button" class="btn" id="map-in">Zoom in</button>
        <button type="button" class="btn" id="map-out">Zoom out</button>
        <button type="button" class="btn" id="map-reset">Reset</button>
      </div>
      <div class="mindmap-wrap" tabindex="0" role="region" aria-labelledby="map-title">
        <svg viewBox="0 0 840 340" role="group" aria-label="Mind map from voice to AI">
          <g id="map-scene">${mapNodes}</g>
        </svg>
      </div>
      <p class="hint">Scroll within the map or use the same links below. Topic headings jump to glossary letters.</p>
      <h3 id="map-links">Map by topic</h3>
      <nav class="eco-topics" aria-labelledby="map-links">${topics}</nav>
    </section>
    <section class="section" aria-labelledby="lab-directory">
      <h2 id="lab-directory">All labs</h2>
      <div class="eco-filter" hidden>
        <label>Find a lab <input id="lab-search" type="search"></label>
        <button class="btn" type="button">Clear<span class="visually-hidden"> lab search</span></button>
        <span role="status" aria-atomic="true"></span>
      </div>
      <ul class="eco-labs">${directory}</ul>
    </section>
    <section class="section" aria-labelledby="sister-title">
      <h2 id="sister-title">Sister technologies</h2>
      <div class="sister-grid">
        ${sisters.map(([title, text, id]) => `<article class="sister"><h3><a href="#term-${id}">${title}</a></h3><p>${text}</p></article>`).join('')}
      </div>
    </section>
    <section class="section" aria-labelledby="sketch-title">
      <h2 id="sketch-title">Integration maps</h2>
      <div class="sketch-wrap" tabindex="0">
        <svg class="sketch" viewBox="0 0 760 180" role="img" aria-label="Sketch of a call moving from the caller through a border, a UC server, a queue, and an agent">
          <path d="M40 90 C 120 70, 150 110, 200 90 S 300 60, 360 90 S 500 120, 580 90 S 680 70, 720 90"/>
          <circle cx="40" cy="90" r="16" class="swatch swatch-sky"></circle>
          <circle cx="200" cy="90" r="16" class="swatch swatch-mint"></circle>
          <circle cx="360" cy="90" r="16" class="swatch swatch-lemon"></circle>
          <circle cx="520" cy="90" r="16" class="swatch swatch-peach"></circle>
          <circle cx="700" cy="90" r="16" class="swatch swatch-lilac"></circle>
          <text x="20" y="130">Caller</text>
          <text x="176" y="130">SBC</text>
          <text x="340" y="130">UC</text>
          <text x="496" y="130">Queue</text>
          <text x="676" y="130">Agent</text>
        </svg>
      </div>
      <div class="sketch-wrap" tabindex="0">
        <svg class="sketch" viewBox="0 0 760 200" role="img" aria-label="Sketch of a menu handing off to a person or a model, with a record and a schedule beside them">
          <path d="M80 40 C 160 40, 180 100, 250 100"/>
          <path d="M250 100 C 340 100, 360 50, 460 50"/>
          <path d="M250 100 C 340 110, 360 160, 460 160"/>
          <rect x="40" y="24" width="90" height="36" rx="10" class="swatch swatch-sky"></rect>
          <rect x="210" y="82" width="90" height="36" rx="10" class="swatch swatch-lemon"></rect>
          <rect x="450" y="32" width="120" height="36" rx="10" class="swatch swatch-mint"></rect>
          <rect x="450" y="142" width="120" height="36" rx="10" class="swatch swatch-lilac"></rect>
          <text x="58" y="48">Menu</text>
          <text x="230" y="106">Intent</text>
          <text x="470" y="56">Person</text>
          <text x="486" y="166">Model</text>
        </svg>
      </div>
    </section>
    <section class="section" aria-labelledby="glossary-title">
      <h2 id="glossary-title">Glossary</h2>
      <p>${glossary.length} terms across voice, UC, contact centers, and AI. Each one points at a lab when a lab teaches it.</p>
      <div class="eco-filter" hidden>
        <label>Find a term <input id="glossary-search" type="search"></label>
        <button class="btn" type="button">Clear<span class="visually-hidden"> glossary search</span></button>
        <span role="status" aria-atomic="true"></span>
      </div>
      <nav class="alpha" aria-label="Letters">${letters.map((letter) => `<a href="#letter-${letter}">${letter}</a>`).join('')}</nav>
      ${cards}
    </section>`;
  return layout({
    title: 'Ecosystem · CypherMonkey Labs',
    description: 'A free glossary and map of voice, UC, contact center, and AI ideas.',
    canonical: `${ORIGIN}/ecosystem/`,
    body,
    current: 'ecosystem',
    csp: CSP_PAGE,
  });
}

function openSource(repos) {
  const topics = {
    'hot-seat': 'Billing practice',
    'ivr-test-kit-mcp': 'Phone menu testing',
    'migration-copilot': 'Migration planning',
    'signoff': 'Release review',
    'ucce-sandbox': 'Call routing',
  };
  const body = `
    <link rel="stylesheet" href="/assets/css/open-source.css">
    <div class="oss">
      <header class="oss-intro">
        <p class="oss-label">Open source</p>
        <h1>Contact center and testing tools</h1>
        <p>Practice a billing conversation, trace a call through a queue, or plan a migration. Explore the projects below and follow each link to the source on GitHub.</p>
      </header>
      <div class="repo-options" data-pagefind-ignore hidden>
        <p id="stars-info">Loading stars sends one request per project to GitHub’s API. GitHub receives your IP address and browser information. The summaries stay unchanged.</p>
        <button type="button" class="btn" aria-describedby="stars-info">Load GitHub stars</button>
        <p role="status" aria-atomic="true"></p>
      </div>
      <div class="oss-grid project-list">
        ${repos.map((repo) => `<article class="oss-card" data-project="${esc(repo.id)}">
          <p class="oss-label">${esc(topics[repo.id] || 'Project')}</p>
          <h2>${esc(repo.name)}</h2>
          <p>${esc(repo.summary)}</p>
          <small data-pagefind-ignore>GitHub<span data-stars></span></small>
          <a href="${esc(repo.href)}" aria-label="View on GitHub — ${esc(repo.name)}">View on GitHub <span aria-hidden="true">↗</span></a>
        </article>`).join('\n        ')}
      </div>
      <section class="oss-notes" aria-labelledby="reuse">
        <h2 id="reuse">Before you reuse a project</h2>
        <p>Check the license in each GitHub repository for permission to use, modify, or share its code. If the terms are missing or unclear, ask the maintainer.</p>
        <p>The <a href="/docs/MIT-LICENSE.md">MIT license</a> lists <code>/js/trust</code>, <code>/css/trust.css</code>, <code>/worker</code>, and <code>/.github</code>.</p>
        <p>CypherMonkey Labs shares the wording of its disclaimer, its privacy notice, and the documents in its <code>docs/</code> folder under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Credit CypherMonkey Labs, link to the license, use the material only for noncommercial purposes, and share adaptations under the same license.</p>
        <p>The name, logo, and mascot are excluded from this grant. All rights reserved for those brand assets.</p>
      </section>
    </div>`;
  return layout({
    title: 'Open Source · CypherMonkey Labs',
    description: 'Explore tools for billing practice, phone menu testing, contact center migration, release review, and call routing. Check each project license before reuse.',
    canonical: `${ORIGIN}/open-source/`,
    body,
    current: 'oss',
    scripts: '<script type="module" src="/assets/js/repo-stars.js"></script>',
    csp: CSP_OSS,
  });
}

function community() {
  const body = `
    <div class="community-layout">
    <header class="prose">
      <p class="eyebrow">Community</p>
      <h1>Bring a lab to your community</h1>
      <p>Schools, libraries, and neighbor groups can use these labs for free. Tell us the language you need and the content you want learners to see. The form does not publish your address.</p>
      <p class="free-line">${esc(FREE)}</p>
      <p>${esc(DISCLAIMER)}</p>
    </header>
    <div id="contact-root"></div>
    <noscript><p id="contact">JavaScript is off, so the form cannot run the spam check. You can open a public GitHub issue instead. Do not put an email address in a public issue.</p><p><a href="https://github.com/CypherMonkeyLabs/cyphermonkeylabs.github.io/issues/new" rel="noopener noreferrer">Open a public issue</a></p></noscript>
    </div>`;
  return layout({
    title: 'Community · CypherMonkey Labs',
    description: 'Bring a free lab to your community. Always free. No fees, no services, no sales.',
    canonical: `${ORIGIN}/community/`,
    body,
    current: 'community',
    csp: CSP_COMMUNITY,
    scripts: '<script type="module" src="/assets/js/community.js"></script>',
  });
}

function about() {
  const body = `
    <link rel="stylesheet" href="/css/about-lost.css">
    <article class="studio-about">
      <header class="studio-intro">
      <p class="eyebrow">About</p>
      <h1>Learning in public</h1>
      <p class="lede">${esc(TAGLINE)}</p>
      <p class="free-line">Always free. No fees, no services, no sales.</p>
      </header>
      <section>
      <h2>Inside the studio</h2>
      <p>CypherMonkey Labs is a free community studio. The labs grow from a background in voice, video, and contact centers, and they now reach into AI and coding. They are practice rooms. They are not official training, and they do not speak for any company.</p>
      <p><strong>${esc(MOTTO)}</strong></p>
      </section>
      <section>
      <h2>Independence</h2>
      <p>${esc(DISCLAIMER)}</p>
      </section>
      <section class="studio-license">
      <h2>Code and content licenses</h2>
      <p>Before reusing code or learning materials, check the project’s LICENSE file and any notices for the specific material.</p>
      <p>This site’s MIT license covers code in <code>/js/trust</code>, <code>/css/trust.css</code>, <code>/worker</code>, and <code>/.github</code>.</p>
      <p>CC BY-NC-SA 4.0 covers the text of the disclaimer, the privacy notice, and the documents in <code>/docs</code>. The name, logo, and mascot are excluded from this grant.</p>
      <p><a href="/privacy.html#licenses">Read the license notes</a></p>
      </section>
    </article>`;
  return layout({
    title: 'About · CypherMonkey Labs',
    description: 'A free, independent community studio for voice, contact center, and AI labs.',
    canonical: `${ORIGIN}/about/`,
    body,
    current: 'about',
    csp: CSP_PAGE,
  });
}

function stub(title) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="canonical" href="${ORIGIN}/">
<meta http-equiv="refresh" content="0; url=/">
<title>${esc(title)} · CypherMonkey Labs</title>
<script src="/assets/js/redirect.js"></script>
<link rel="stylesheet" href="/assets/css/tokens.css">
</head>
<body style="background:#FFFDF7;color:#1F2A44;font-family:sans-serif;padding:24px">
<p>This page has moved. <a href="/">Continue to the studio</a>.</p>
<p>CypherMonkey Labs is not affiliated with, sponsored by, or endorsed by any company named in the labs.</p>
<p>Not just fun, also good work.</p>
</body>
</html>
`;
}

function sitemap(urls) {
  const body = urls.map((loc) => `  <url><loc>${loc}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function write(file, text) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
}

// Only these exact campus routes have an established no-JS root alternative.
const recoveryRoots = new Map([
  ['https://cyphermonkeylabs.com/uc-lab-free-university-mesmerizing/campus/uc-lab-free-university.html', 'https://cyphermonkeylabs.com/uc-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/amazon-connect-lab-free-university-mesmerizing/campus/', 'https://cyphermonkeylabs.com/amazon-connect-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/microsoft-voice-cc-lab-free-university-mesmerizing/campus/', 'https://cyphermonkeylabs.com/microsoft-voice-cc-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/five9-lab-free-university-mesmerizing/campus/', 'https://cyphermonkeylabs.com/five9-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/genesys-cloud-lab-free-university-mesmerizing/campus/', 'https://cyphermonkeylabs.com/genesys-cloud-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/nice-cxone-lab-free-university-mesmerizing/campus/', 'https://cyphermonkeylabs.com/nice-cxone-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/sip-universe-lab-free-university-mesmerizing/campus/', 'https://cyphermonkeylabs.com/sip-universe-lab-free-university-mesmerizing/'],
  ['https://cyphermonkeylabs.com/ai-lab-free-university-mesmerizing/campus/ai-lab-university.html', 'https://cyphermonkeylabs.com/ai-lab-free-university-mesmerizing/'],
]);

// The HTML is the release snapshot. Publish it with catalog changes. Already
// cached HTML can still show old links until revalidation, and old HTML paired
// with old JS can still fetch stale manifests. New JS cannot revoke those copies.
export function renderRecovery(html, labs) {
  const marker = /<ul role="list" data-recovery="3">[\s\S]*?<\/ul>/g;
  if (html.match(marker)?.length !== 1) throw new Error('Missing or ambiguous 404 directory');
  const rows = labs.filter(lab => ['live', 'beta'].includes(lab.status)).map(lab => {
    for (const value of [lab.url, ...(lab.repo ? [lab.repo] : [])]) {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid recovery URL');
    }
    const root = recoveryRoots.get(lab.url);
    const launch = root ? ` data-launch="${esc(lab.url)}"` : '';
    const vendors = (lab.vendorsReferenced || []).join(', ');
    return `            <li><a data-id="${esc(lab.id)}" data-repo="${esc(lab.repo)}" data-vendors="${esc(vendors)}"${launch} href="${esc(root || lab.url)}" rel="noopener noreferrer">${esc(lab.title)}</a></li>`;
  });
  return html.replace(marker, () => ['<ul role="list" data-recovery="3">', ...rows, '          </ul>'].join('\n'));
}

export async function renderSite() {
  const labsDoc = JSON.parse(await readFile('data/labs.json', 'utf8'));
  const labs = labsDoc.labs;
  const ids = new Set();
  for (const lab of labs) {
    if (!labPath(lab?.id) || ids.has(lab.id) || typeof lab.title !== 'string' || !lab.title.trim()) {
      throw new Error('Expected unique lab slugs and nonempty titles in data/labs.json');
    }
    ids.add(lab.id);
  }
  const glossary = JSON.parse(await readFile('data/glossary.json', 'utf8')).terms;
  const repos = JSON.parse(await readFile('data/repos.json', 'utf8'));
  globalThis.__labs = labs;
  await write('404.html', renderRecovery(await readFile('404.html', 'utf8'), labs));
  const categories = JSON.parse(await readFile('data/categories.json', 'utf8'));
  await write('index.html', home(labs, repos, categories));
  await write('labs/index.html', labsPage(labs));
  for (const [index, lab] of labs.entries()) {
    await write(`labs/${lab.id}/index.html`, labPage(lab, index, labs));
  }
  await write('ecosystem/index.html', ecosystem(glossary, labs));
  await write('open-source/index.html', openSource(repos));
  await write('community/index.html', community());
  await write('about/index.html', about());
  const stubs = [
    ['v1/index.html', 'Version 1'],
    ['v2/index.html', 'Version 2'],
    ['nav-preview.html', 'Preview'],
    ['nav-demo.html', 'Demo'],
    ['trust-demo.html', 'Trust demo'],
    ['universe-demo.html', 'Universe demo'],
  ];
  for (const [file, title] of stubs) await write(file, stub(title));
  const urls = [
    `${ORIGIN}/`,
    `${ORIGIN}/labs/`,
    ...labs.map((lab) => `${ORIGIN}/labs/${lab.id}/`),
    `${ORIGIN}/ecosystem/`,
    `${ORIGIN}/open-source/`,
    `${ORIGIN}/community/`,
    `${ORIGIN}/about/`,
    `${ORIGIN}/privacy.html`,
  ];
  await write('sitemap.xml', sitemap(urls));
  await write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: https://cyphermonkeylabs.com/sitemap.xml\n');
  console.log(`rendered ${urls.length} sitemap urls, ${labs.length} labs, ${glossary.length} terms`);
}

if (import.meta.url === new URL(process.argv[1], 'file:').href || process.argv[1]?.endsWith('render-site.mjs')) {
  await renderSite();
}
