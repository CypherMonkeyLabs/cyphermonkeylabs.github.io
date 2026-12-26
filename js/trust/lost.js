import { h, hiddenSpan } from './dom.js';
import { vendorLine } from './labs.js';

function card(lab) {
  const article = h('article', { class: 'lab-card' });
  article.append(h('h3', { text: lab.title }));
  const vendors = vendorLine(lab);
  if (vendors) article.append(h('p', { class: 'lab-card__note', text: `Not affiliated with ${vendors}.` }));
  const links = h('p', { class: 'lab-card__links' });
  const open = h('a', { href: lab.url, rel: 'noopener noreferrer', target: '_blank' });
  open.append('Open lab', hiddenSpan(`: ${lab.title} (opens new tab)`));
  links.append(open);
  if (lab.repo) {
    const repo = h('a', { href: lab.repo, rel: 'noopener noreferrer', target: '_blank' });
    repo.append('View repo', hiddenSpan(`: ${lab.title} (opens new tab)`));
    links.append(repo);
  }
  article.append(links);
  return article;
}

// Search only the links shipped in this document. A manifest superset
// cannot distinguish a new entry from one removed since it was cached.
function snapshot(root) {
  const links = root.querySelectorAll('ul[data-recovery="3"] a[href]');
  return Array.from(links, link => {
    const { id, launch, repo, vendors } = link.dataset;
    const title = link.textContent.trim();
    const url = launch || link.href;
    if (!id || !title) throw new Error('Incomplete 404 link');
    for (const value of [url, repo].filter(Boolean)) {
      const parsed = new URL(value);
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
        throw new Error('Invalid 404 link');
      }
    }
    return { id, title, url, repo, vendorsReferenced: [vendors] };
  });
}

export function mountLost(rootEl) {
  if (!rootEl) throw new Error('mountLost: root element is required');
  const search = h('div', { class: 'lost-search' });
  const input = h('input', { id: 'lost-search', type: 'search', autocomplete: 'off' });
  const status = h('p', { id: 'lost-status', class: 'hint', 'aria-live': 'polite' });
  search.append(h('label', { for: 'lost-search', text: 'Search labs' }), input, status);
  const list = h('div', { id: 'lost-labs', class: 'lab-list' });
  let labs;
  let destroyed = false;
  let mounted = false;
  let timer;

  function render(query) {
    const needle = query.trim().toLowerCase();
    const matched = labs.filter((lab) => !needle || `${lab.title} ${lab.id}`.toLowerCase().includes(needle));
    list.replaceChildren(...matched.map(card));
    status.textContent = matched.length === 1 ? '1 lab' : `${matched.length} labs`;
  }

  input.addEventListener('input', () => render(input.value));
  function onFocusOut() {
    // During focusout activeElement can temporarily be body, even on an
    // internal tab. Wait for the destination to settle before replacing links.
    clearTimeout(timer);
    timer = setTimeout(activate, 0);
  }

  function cancel() {
    clearTimeout(timer);
    rootEl.removeEventListener('focusout', onFocusOut);
  }

  function activate() {
    if (destroyed || mounted || rootEl.contains(document.activeElement)) return;
    cancel();
    mounted = true;
    rootEl.replaceChildren(search, list);
  }

  const ready = Promise.resolve().then(() => {
    if (destroyed) return;
    try {
      labs = snapshot(rootEl);
      if (!labs.length) return;
      render('');
    } catch {
      const notice = rootEl.querySelector('#lost-notice');
      if (notice) notice.textContent = 'Lab search is unavailable. Use the links below.';
      return;
    }
    rootEl.addEventListener('focusout', onFocusOut);
    activate();
  });

  return {
    ready,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancel();
      if (mounted) rootEl.replaceChildren();
    },
  };
}

export { mountLost as mountSnapshotDirectory };
