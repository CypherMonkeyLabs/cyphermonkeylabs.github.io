# Provisional integration · release blocked

Local base abaea60108b19e98c02e10466709f1728494aebe matched origin/main and the four proposal HEADs. No remote refresh. Only static file and diff inspection. Runtime behavior, generator parity and test outcomes are UNKNOWN.

## Decisions and remaining differences

- The site proposal supplies the hub, catalog validation, navigation and progress. The home-main proposal supplies the category view, stylesheet and garden source. Existing quick-start tracks keep #tracks-title and the community action stays in the hero. Discovery uses #topics-title.
- The Open Source proposal supplies the five cards, summaries and scoped terms. The hub proposal supplies the opt-in panel and data-project hooks. The previous automatic star loader and its MIT suffix are removed from source. Existing CSP_OSS and the matching HTML policy remain unchanged. The alternative CSP_PAGE substitution and policy deletion were excluded. The older tile styling was redundant.
- Both license and draft changes are present in js/trust/copy.js and privacy.html. The contact proposal includes Worker source and test changes only alongside the client changes. The proposed .github/workflows/ci.yml edit is excluded. Run the new suites separately under future authorization. The test helpers under .github/scripts are included.
- No outstanding source merge conflict identified. The separate proposal notes docs/LAB-HUB-RELEASE.md, docs/OPEN-SOURCE-REVIEW.md and docs/contact-bundle-sync.md were consolidated here. README.md and og.html still use the older tagline outside the proposed edits. Review those and social previews before release. Confirm each external project's terms independently.

## Source reconciliation · 25 Dec 2026 AZ

- Home motion now follows the OS until explicitly overridden. Boot, shell, garden, scaled headings, calm layout, SIP description and initially hidden controls belong together. The hub routes, progress, both section targets and scoped license wording stay in place.
- Security source now checks raw message length, consent, verification and delivery acknowledgments. Both languages warn about possible duplicates after uncertain delivery. Help and correction URLs point to Community. The form creates #contact with scripting enabled. The noscript paragraph supplies it otherwise. The blank issue link suppresses the referrer in both the active renderer and checked-in HTML.
- No test files were changed in this pass. The security sibling has newer tests/contact-privacy.test.mjs coverage. Reconcile it before relying on the suite. Retire the existing browse-trust harness before browser checks. It disables sandboxing and starts interception too late. Use a sandboxed disposable browser with synthetic data and pre-navigation isolation as proposed in the security sibling’s docs/contact-bundle-sync.md.
- Legacy proposal only. js/content/build-index.mjs already had a local license edit before this pass. Leave that diff intact. Its root index.html write can overwrite the hub. Retire that write or isolate output in a preview directory, route contact and correction links to Community and replace the legacy public form action with a blank issue link using noopener noreferrer. Keep scripts/render-site.mjs as the production renderer.
- Four untracked assets are listed below. Both CSS files are source. The labs and repo-stars JS copies currently match src byte for byte, as does tracked redirect.js. Preserve the untracked sources with the assets. Pagefind freshness is unverified.

## Independent review follow-up · 25 Dec 2026 AZ

- Source only. The cached shell has no motion handshake. Boot accepts the known unmodified lowercase m shortcut outside editing controls and the English Toggle motion button by click or selected Enter only when the expected toggle occurs during dispatch. Palette commands must also close the palette. Other shell writes remain guarded. Boot does not rewrite storage. A legacy full snapshot is indistinguishable from a default, and a stale motionChoice or URL can win again on reload. Unknown markup, delayed writes, missing observers and two cached scripts cannot guarantee parity. Refresh HTML, boot and shell together. Cached garden and shell code cannot acquire new behavior through boot alone.
- Palette and shortcut dialogs temporarily make siblings inert. Search starts in the input, with Tab and Shift+Tab cycling through it and Close search. Verify focus return after Escape, backdrop, button, commands, dialog switches and navigation in a real browser, including zoom and mobile dock states.
- The 404 keeps static links and scoped terms without scripts. Each static lab href must have a live or beta match. Use data-launch for an alternate campus URL when the manifests differ. IDs vary between catalogs. Extra labs in a complete manifest remain searchable. A partial or invalid primary falls through to /labs.json. The first complete manifest wins without merging snapshots. If neither qualifies, the links and a status message remain. Focus inside the directory prevents replacement. Contact loading is independent.
- Fresh 404 HTML loads lost-page.js directly. Its named recovery import prevents an old lost.js from clearing static links even when a cache ignores query strings. Missing imports leave static HTML. The footer checks for scoped license copy. Cached HTML still pointing to the old boot can load destructive old modules. A complete but outdated manifest can omit newer labs absent from the static list. Refresh HTML, trust modules and both manifests together. Refresh homepage HTML, boot and shell together for the three motion choices.
- Added isolated regression source in tests/integration-recovery.test.mjs and tests/lost-recovery.test.mjs. No execution, asset refresh, browser checks or network verification in this pass. Earlier inventory and test notes describe earlier passes.

## Blockers and required verification

1. In an authorized isolated copy with locked dependencies, refresh assets/js/boot.js and regenerate assets/js/shell.js, assets/js/garden.js and assets/js/community.js from source. The existing shell has hardcoded routes and can automatically request stars on old markup. Boot lacks motionSource. The garden bundle lacks the revised motion handling and pause controls may remain hidden. The community bundle can put draft text into an issue URL and open a popup, contradicting privacy.html, and has stale license copy. Do not use real drafts. Neither sibling bundle substitution was accepted.
2. Review scripts/build.mjs output including copied labs, repo-stars, boot and redirect assets. Confirm the Pagefind runtime import survives bundling. Compare regenerated HTML with every checked-in page below, including metadata, JSON-LD, script placement, lab-index, headings, links, CSP and footer. Verify data/labs.json, data/categories.json and data/repos.json against the output. Regenerate pagefind/ after rendering. Check search results, stale wording, canonical links, direct routes, redirects and offline fallback. Inspect all output changes before release.
3. Run tests/catalog-routes.test.mjs, tests/catalog-offline.mjs with tests/catalog-75.html, .github/scripts/trust.test.mjs, tests/contact-privacy.test.mjs and the replacement browser checks with outbound traffic blocked and delivery mocked. The offline harness has an absolute Playwright import and covers standalone filters only. Review runner prerequisites and isolation first.
4. Exercise real shell startup with 15 and 75 labs. Verify malformed/missing indexes, duplicate and invalid slugs, unknown paths, fixed routes, canonical trailing slashes, pointer and Enter through lab 75, the 12-result palette window, bookmarks and visited persistence across reloads and smaller catalogs. Preserve cml.studio, cm.settings and unseen IDs. Verify old lab-grid and new lab-results with old/new scripts, single initialization, no-JS links, filters, sort, reset, empty results, URL restoration, history and unrelated query parameters.
5. Check keyboard order, skip links, visible focus, status announcements, screen reader labels, contrast, zoom, mobile widths and dock states. Exercise every topic, shortcut, track, featured link and community action. Check both pause controls independently, reduced motion at startup and on change, calm mode, resize, offscreen pause, tab visibility and back/forward cache.
6. Intercept requests before navigation. Verify no automatic GitHub requests on new cards with either shell or old cards with rebuilt shell. Check five links, disclosure, click-only counts, failure, timeout, retry and unchanged summaries. Check scoped licenses, brand exclusion and English/Spanish text. Old HTML with old shell remains unsafe. Require refreshed caches.
7. Verify both languages, editable local draft, no popup or submission, email rejection, explicit blank issue link without fields or referrer, and no-JS alternatives. Verify mocked Worker success, consent, timing, honeypot, verification, rate limits, origin handling and retained input on failure. Check 4,000 UTF-16 units and 10,000 total bytes including Unicode, multipart overhead and verification data, missing or inaccurate lengths, stream failures, malformed forms and 413 recovery. Confirm Worker runtime compatibility.
8. Keep release blocked until a matching HTML, assets, Worker and search set passes all checks. Preserve the local diff and new files separately. Roll back only to a verified compatible set that passes privacy checks.

## File inventory

M marks edited paths. ?? marks new paths, including this report.

```
 M .github/scripts/browse-trust.mjs
 M .github/scripts/trust.test.mjs
 M about/index.html
 M assets/css/pages.css
 M community/index.html
 M ecosystem/index.html
 M index.html
 M js/cinema/dragbot.js
 M js/content/build-index.mjs
 M js/nav/routes.js
 M js/trust/contact.js
 M js/trust/copy.js
 M js/trust/issue-url.js
 M js/trust/message-rules.js
 M labs/ai-lab/index.html
 M labs/amazon-connect/index.html
 M labs/ba-lab/index.html
 M labs/cpaas/index.html
 M labs/five9/index.html
 M labs/gemini-gems/index.html
 M labs/genesys-cloud/index.html
 M labs/index.html
 M labs/microsoft-voice-cc/index.html
 M labs/nice-cxone/index.html
 M labs/python-lab/index.html
 M labs/sip-universe/index.html
 M labs/sutra-nexus/index.html
 M labs/uc/index.html
 M labs/webex/index.html
 M labs/zoom-talkdesk-avaya/index.html
 M open-source/index.html
 M privacy.html
 M scripts/build.mjs
 M scripts/render-site.mjs
 M site.json
 M src/boot.js
 M src/garden.js
 M src/shell.js
 M worker/contact/src/handler.js
?? assets/css/home.css
?? assets/css/open-source.css
?? assets/js/labs.js
?? assets/js/repo-stars.js
?? docs/INTEGRATION-REVIEW.md
?? src/catalog-routes.js
?? src/labs.js
?? src/repo-stars.js
?? tests/catalog-75.html
?? tests/catalog-offline.mjs
?? tests/catalog-routes.test.mjs
?? tests/contact-privacy.test.mjs
```
