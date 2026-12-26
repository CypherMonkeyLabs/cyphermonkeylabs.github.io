import { spawn } from 'node:child_process';
import { EventEmitter, once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = process.env.SHOT_DIR || '/tmp/trust-shots';
const root = await realpath(fileURLToPath(new URL('../..', import.meta.url)));
await mkdir(outDir, { recursive: true });

// Browser routing only. The only listener is a sink, also used as the
// document origin. Fixture responses come exclusively from Fetch.fulfillRequest.
const denyProxy = createServer((socket) => socket.destroy());
denyProxy.listen(0, '127.0.0.1');
await once(denyProxy, 'listening');
denyProxy.unref();
const site = `http://127.0.0.1:${denyProxy.address().port}`;
const profile = await mkdtemp(join(tmpdir(), 'chrome-trust-'));
const chrome = spawn('google-chrome', [
  '--headless=new',
  '--disable-gpu',
  '--disable-background-networking',
  `--proxy-server=${site}`,
  '--proxy-bypass-list=<-loopback>',
  '--remote-debugging-pipe',
  `--user-data-dir=${profile}`,
  'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

const failures = [];
const violations = new Set();
const events = new EventEmitter();
const pending = new Map();
let nextId = 0;
let page;
let opening = false;
let stopping = false;
let broken = false;

function killChrome() {
  if (chrome.exitCode === null && chrome.signalCode === null) chrome.kill('SIGKILL');
}
process.once('exit', killChrome);
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(1));

function abort() {
  if (broken) return;
  broken = true;
  killChrome();
  for (const command of pending.values()) {
    clearTimeout(command.timer);
    command.reject(new Error(`Failed ${command.method}`));
  }
  pending.clear();
  if (events.listenerCount('error')) events.emit('error', new Error('Debugger interrupted'));
}

// Chrome's inherited descriptors carry NUL-delimited CDP messages. Bind
// replies to their session as well as their command ID.
function rpc(sessionId, method, params = {}) {
  if (broken) return Promise.reject(new Error('Debugger unavailable'));
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(abort, 20_000);
    pending.set(id, { resolve, reject, timer, method, sessionId });
    chrome.stdio[3].write(JSON.stringify({ id, sessionId, method, params }) + '\0');
  });
}

function receive({ id, sessionId, method, params, result, error }) {
  if (id !== undefined) {
    const command = pending.get(id);
    if (!command || command.sessionId !== sessionId) return abort();
    clearTimeout(command.timer);
    pending.delete(id);
    if (error) command.reject(new Error(`Failed ${command.method}`));
    else command.resolve(result);
    return;
  }
  if (method === 'Target.targetCreated' && params.targetInfo.type === 'page') {
    const { targetId, url } = params.targetInfo;
    if (startupId || (url && url !== 'about:blank')) return abort();
    startupId = targetId;
    events.emit('startup');
  } else if (method === 'Target.attachedToTarget') {
    // Do not resume popups, workers, or other unexpected child targets.
    const { targetInfo } = params;
    if (sessionId || targetInfo.type !== 'page' || targetInfo.openerId ||
        (targetInfo.url && targetInfo.url !== 'about:blank')) return abort();
    if (targetInfo.targetId === startupId) return;
    if (!opening || !params.waitingForDebugger) return abort();
    opening = false;
    events.emit('attached', params);
  } else if (method === 'Target.detachedFromTarget' && params.sessionId === page?.sessionId) {
    if (!page.closing) return abort();
    events.emit('detached');
  } else if (method === 'Target.targetCrashed' || method === 'Inspector.targetCrashed') {
    abort();
  } else if (sessionId && sessionId === page?.sessionId) {
    observe(page, method, params);
  }
}

let buffer = '';
chrome.stdio[4].setEncoding('utf8');
chrome.stdio[4].on('data', (chunk) => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf('\0')) !== -1) {
    try {
      receive(JSON.parse(buffer.slice(0, end)));
    } catch {
      abort();
    }
    buffer = buffer.slice(end + 1);
  }
});
for (const source of [chrome, chrome.stdio[3], chrome.stdio[4], denyProxy]) {
  source.on('error', abort);
}
chrome.stdio[4].on('end', () => { if (!stopping) abort(); });
chrome.once('exit', () => { if (!stopping) abort(); });

const autoAttach = { autoAttach: true, waitForDebuggerOnStart: true, flatten: true };
let startupId;
async function connect() {
  // The pipe can become ready before Chrome has created its startup tab.
  await Promise.all([
    waitFor('startup'),
    rpc(undefined, 'Target.setDiscoverTargets', { discover: true }),
  ]);
  await rpc(undefined, 'Target.setDiscoverTargets', { discover: false });
  await rpc(undefined, 'Target.setAutoAttach', autoAttach);
}

const types = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp',
  '.avif': 'image/avif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain',
}));

async function fixture(url) {
  const path = decodeURIComponent(url.pathname);
  if (path.includes('\0') || path.split('/').some(part => part.startsWith('.'))) return;
  const file = resolve(root, '.' + path, path.endsWith('/') ? 'index.html' : '');
  const mime = types.get(extname(file).toLowerCase());
  if (!mime || !file.startsWith(root + sep)) return;
  try {
    const actual = await realpath(file);
    if (!actual.startsWith(root + sep) || actual !== file) return;
    return { mime, body: (await readFile(actual)).toString('base64') };
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) throw new Error('Fixture read failed');
  }
}

// Each fresh target gets exactly one main-frame GET. Both CDP event streams
// must identify the same request, independently of their arrival order.
function allowed(state, params, paused) {
  const { request, frameId } = params;
  const type = paused ? params.resourceType : params.type;
  const url = new URL(request.url);
  if (!type || !['GET', 'HEAD'].includes(request.method) || request.hasPostData ||
      request.postData !== undefined || request.postDataEntries?.length ||
      params.redirectResponse || params.redirectedRequestId) return false;
  if (type !== 'Document' && (url.protocol === 'data:' ||
      (url.protocol === 'blob:' && url.origin === site))) return true;
  if (state.reviewing || state.closing || frameId !== state.frameId ||
      url.protocol !== 'http:' || url.origin !== site || url.username || url.password) return false;
  if (type !== 'Document') return state.committed;
  const id = paused ? params.networkId : params.requestId;
  if (!state.navigating || state.committed || request.method !== 'GET' ||
      request.url !== state.document || !id || (state.requestId && id !== state.requestId)) return false;
  state.requestId = id;
  if (paused) {
    if (state.intercepted) return false;
    state.intercepted = true;
  } else {
    if (state.loaderId || !params.loaderId || params.initiator.type !== 'other') return false;
    state.loaderId = params.loaderId;
  }
  return true;
}

async function route(state, params) {
  const { requestId, request, resourceType } = params;
  const block = () => {
    violations.add('unexpected request');
    return rpc(state.sessionId, 'Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
  };
  if (!allowed(state, params, true)) return block();
  const url = new URL(request.url);
  if (url.protocol === 'data:' || url.protocol === 'blob:') {
    return rpc(state.sessionId, 'Fetch.continueRequest', { requestId });
  }
  const asset = await fixture(url);
  if (state.reviewing || state.closing) return block();
  if (!asset && resourceType === 'Document') throw new Error('Missing fixture document');
  const responseHeaders = [
    { name: 'Content-Type', value: asset?.mime || 'text/plain' },
    { name: 'Cache-Control', value: 'no-store' },
  ];
  if (resourceType === 'Document') {
    // Backstop native form defaults even if a page stops event propagation.
    responseHeaders.push({ name: 'Content-Security-Policy',
      value: "form-action 'none'; frame-src 'none'; worker-src 'none'; object-src 'none'" });
  }
  return rpc(state.sessionId, 'Fetch.fulfillRequest', {
    requestId, responseCode: asset ? 200 : 404, responseHeaders,
    body: request.method === 'HEAD' ? '' : asset?.body || '',
  });
}

function observe(state, method, params) {
  if (method === 'Fetch.requestPaused') {
    const task = route(state, params);
    state.routes.add(task);
    task.then(() => state.routes.delete(task), abort);
  } else if (method === 'Network.requestWillBeSent' && !allowed(state, params, false)) {
    violations.add('unexpected request');
  } else if (method === 'Network.loadingFailed' && params.blockedReason) {
    violations.add('blocked request');
  } else if (method === 'Network.webSocketCreated' || method === 'Network.webTransportCreated') {
    violations.add('unexpected socket connection');
  } else if (method === 'Page.frameNavigated') {
    const { frame } = params;
    if (!state.navigating || state.committed || !state.intercepted || !state.loaderId ||
        frame.parentId || frame.id !== state.frameId || frame.loaderId !== state.loaderId ||
        frame.unreachableUrl || frame.url + (frame.urlFragment || '') !== state.url) return abort();
    state.committed = true;
    events.emit('committed');
  } else if (['Page.windowOpen', 'Page.frameRequestedNavigation', 'Page.frameScheduledNavigation',
              'Page.navigatedWithinDocument', 'Page.frameAttached'].includes(method)) {
    violations.add('unexpected popup or navigation');
  } else if (method === 'Runtime.bindingCalled' && params.name === '__trustViolation') {
    violations.add('unexpected browser API call');
  }
}

const observer = `(() => {
  const report = window.__trustViolation;
  if (typeof report !== 'function') throw new Error('Missing privacy observer');
  let reviewing = false;
  const deny = () => {
    report('');
    throw new Error('Unexpected connection');
  };
  window.open = () => { report(''); return null; };
  window.WebSocket = new Proxy(WebSocket, { construct: deny });
  if (window.WebTransport) window.WebTransport = new Proxy(WebTransport, { construct: deny });
  const apply = Reflect.apply;
  const guard = {
    apply(target, receiver, args) {
      if (reviewing) deny();
      return apply(target, receiver, args);
    },
  };
  window.fetch = new Proxy(fetch, guard);
  XMLHttpRequest.prototype.send = new Proxy(XMLHttpRequest.prototype.send, guard);
  Navigator.prototype.sendBeacon = new Proxy(Navigator.prototype.sendBeacon, guard);
  const nativeSubmit = HTMLFormElement.prototype.requestSubmit;
  const prevented = Object.getOwnPropertyDescriptor(Event.prototype, 'defaultPrevented').get;
  let expectedForm;
  let submission;
  HTMLFormElement.prototype.submit = deny;
  HTMLFormElement.prototype.requestSubmit = deny;
  window.addEventListener('securitypolicyviolation', (event) => {
    if (['form-action', 'frame-src', 'worker-src', 'object-src'].includes(event.effectiveDirective)) report('');
  }, true);
  window.addEventListener('submit', (event) => {
    if (!expectedForm || submission || event.target !== expectedForm ||
        !event.isTrusted || !event.cancelable || event.submitter !== null) {
      event.preventDefault();
      report('');
      return;
    }
    submission = event;
  }, true);
  window.EventSource = new Proxy(EventSource, {
    construct(target, args, ctor) {
      if (reviewing) deny();
      return Reflect.construct(target, args, ctor);
    },
  });
  Object.defineProperty(window, '__trustReview', { value: () => {
    if (reviewing) deny();
    reviewing = true;
    return (form) => {
      if (expectedForm || submission || form !== document.querySelector('#contact-form')) deny();
      expectedForm = form;
      try {
        apply(nativeSubmit, form, []);
      } finally {
        expectedForm = undefined;
      }
      // Check after synchronous dispatch, including stopPropagation cases.
      // Never cancel the expected event ourselves and mask an app regression.
      if (!submission || !apply(prevented, submission, [])) deny();
      return true;
    };
  } });
})()`;

function waitFor(name) {
  return once(events, name, { signal: AbortSignal.timeout(20_000) });
}

async function closePage() {
  if (!page) return;
  page.closing = true;
  await Promise.allSettled(page.routes);
  if (broken) throw new Error('Request interception failed');
  const [, result] = await Promise.all([
    waitFor('detached'),
    rpc(undefined, 'Target.closeTarget', { targetId: page.targetId }),
  ]);
  if (!result.success || page.routes.size || pending.size || broken) {
    throw new Error('Incomplete target shutdown');
  }
  page = undefined;
}

async function open(path, width, height) {
  await closePage();
  opening = true;
  const [[attachment], { targetId }] = await Promise.all([
    waitFor('attached'),
    rpc(undefined, 'Target.createTarget', { url: 'about:blank' }),
  ]);
  if (attachment.targetInfo.targetId !== targetId) throw new Error('Unexpected page target');
  const { sessionId } = attachment;
  const url = site + path;
  page = { targetId, sessionId, url, document: url.split('#')[0], routes: new Set() };
  await rpc(sessionId, 'Target.setAutoAttach', autoAttach);
  await rpc(sessionId, 'Runtime.runIfWaitingForDebugger');
  await rpc(sessionId, 'Page.enable');
  const { frameTree } = await rpc(sessionId, 'Page.getFrameTree');
  if (frameTree.frame.url !== 'about:blank' || !frameTree.frame.id) throw new Error('Unexpected initial frame');
  page.frameId = frameTree.frame.id;
  await rpc(sessionId, 'Runtime.enable');
  await rpc(sessionId, 'Network.enable');
  await rpc(sessionId, 'Network.setBypassServiceWorker', { bypass: true });
  await rpc(sessionId, 'Network.setCacheDisabled', { cacheDisabled: true });
  // Fetch interception alone does not cover WebSocket handshakes.
  await rpc(sessionId, 'Network.setBlockedURLs', { urls: ['https://*', 'ws://*', 'wss://*'] });
  await rpc(sessionId, 'Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }] });
  await rpc(sessionId, 'Runtime.addBinding', { name: '__trustViolation' });
  await rpc(sessionId, 'Page.addScriptToEvaluateOnNewDocument', { source: observer });
  await rpc(sessionId, 'Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: width < 800,
  });
  page.navigating = true;
  const [, navigation] = await Promise.all([
    waitFor('committed'),
    rpc(sessionId, 'Page.navigate', { url, frameId: page.frameId }),
  ]);
  page.navigating = false;
  if (navigation.errorText || navigation.isDownload || navigation.frameId !== page.frameId ||
      navigation.loaderId !== page.loaderId) throw new Error('Fixture navigation failed');
  await evaluate('new Promise((resolve) => { if (document.readyState === "complete") resolve(); else addEventListener("load", () => resolve(), { once: true }); })');
  await evaluate('new Promise((resolve) => setTimeout(resolve, 500))');
  if (!await evaluate(`location.href === ${JSON.stringify(url)} && typeof window.__trustReview === "function"`)) {
    throw new Error('Fixture document or privacy observer missing');
  }
}

async function evaluate(expression) {
  const result = await rpc(page.sessionId, 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('Page evaluation failed');
  return result.result.value;
}

async function shot(name) {
  const image = await rpc(page.sessionId, 'Page.captureScreenshot', { format: 'png' });
  await writeFile(`${outDir}/${name}.png`, Buffer.from(image.data, 'base64'));
  console.log('shot', name);
}

function check(name, ok, detail = '') {
  console.log(`${ok ? 'ok' : 'FAIL'} ${name}${detail ? ` ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

async function review() {
  await open('/community/?contact=fallback', 1440, 900);
  page.reviewing = true;
  const fallback = await evaluate(`(() => {
    const submit = window.__trustReview();
    const form = document.querySelector("#contact-form");
    const panel = document.querySelector("#contact-success");
    form.elements.t.value = String(Date.now() - 4000);
    form.elements.name.value = "Ada Lovelace";
    form.elements.email.value = ["ada", "example.com"].join("@");
    form.elements.topic.value = "correction";
    form.elements.message.value = "The invite section should cite RFC 3261 for the call setup.";
    form.elements.consent.checked = true;
    const draft = new FormData(form);
    submit(form);
    return new Promise(resolve => setTimeout(() => {
      const link = panel.querySelector("a");
      const after = new FormData(form);
      resolve({
        retained: !form.hidden && [...draft].every(([key, value]) => after.get(key) === value),
        shown: !panel.hidden && panel.textContent.includes("Nothing was sent"),
        blank: link?.getAttribute("href") === "https://github.com/CypherMonkeyLabs/cyphermonkeylabs.github.io/issues/new",
        safe: link?.target === "_blank" && link.relList.contains("noopener") && link.relList.contains("noreferrer"),
      });
    }, 200));
  })()`);
  check('editable draft retained', fallback.retained);
  check('nothing sent notice shown', fallback.shown);
  check('blank issue only', fallback.blank);
  check('isolated new tab without referrer', fallback.safe);
  await evaluate('document.querySelector("#contact-success").scrollIntoView()');
  await shot('trust_1440_fallback');

  await open('/privacy.html', 360, 740);
  check('disclaimer', await evaluate('Boolean(document.querySelector("#disclaimer"))'));
  check('motto', await evaluate('document.body.innerText.includes("Not just fun, also good work.")'));
  check('affiliation', await evaluate('document.body.innerText.includes("not affiliated with, sponsored by, or endorsed by")'));
  check('actions', await evaluate('["Repo","Rate","Comment","Help"].every((label) => document.body.innerText.includes(label))'));
  check('no mail link', await evaluate('!document.documentElement.outerHTML.includes("mailto:")'));
  check('linkedin not a link', await evaluate('![...document.querySelectorAll("a")].some((a) => a.textContent.includes("LinkedIn"))'));
  await shot('trust_360_hero');

  await open('/privacy.html', 390, 844);
  await evaluate('document.querySelector("#disclaimer").scrollIntoView()');
  await evaluate('new Promise((resolve) => setTimeout(resolve, 200))');
  await shot('trust_390_ground_rules');
  await open('/community/?contact=fallback&topic=correction&lab=sip-universe#contact', 390, 844);
  const sipReady = await evaluate(`new Promise((resolve) => {
    const deadline = performance.now() + 4000;
    const timer = setInterval(() => {
      const select = document.querySelector("#contact-lab");
      const ready = select && [...select.options].some((option) => option.value === "sip-universe");
      const expired = performance.now() >= deadline;
      if (!ready && !expired) return;
      clearInterval(timer);
      resolve(!expired && Boolean(ready));
    }, 50);
  })`);
  if (!sipReady) throw new Error('Timed out after 4000 ms waiting for sip-universe in #contact-lab');
  check('prefill topic', await evaluate('document.querySelector("#contact-topic").value === "correction"'));
  check('prefill lab', await evaluate('document.querySelector("#contact-lab").value === "sip-universe"'));
  check('heading focusable', await evaluate('document.querySelector("#contact-title").tabIndex === -1'));

  page.reviewing = true;
  await evaluate(`(() => {
    const submit = window.__trustReview();
    const form = document.querySelector("#contact-form");
    form.elements.t.value = String(Date.now());
    form.elements.name.value = "A";
    form.elements.email.value = "not-an-email";
    form.elements.message.value = "short";
    submit(form);
    return true;
  })()`);
  await evaluate('new Promise((resolve) => setTimeout(resolve, 100))');
  check('error summary', await evaluate('!document.querySelector("#contact-errors").hidden'));
  await evaluate('document.querySelector("#contact").scrollIntoView()');
  await shot('trust_390_errors');

  await open('/community/?contact=fallback', 768, 1024);
  await evaluate('document.querySelector("#contact").scrollIntoView()');
  await shot('trust_768_contact');

  await open('/privacy.html', 1440, 900);
  await evaluate('document.querySelector("#disclaimer").scrollIntoView()');
  await shot('trust_1440_ground_rules');
  check('panel fills padded footer', await evaluate(`(() => {
    const panel = document.querySelector("#disclaimer");
    const footer = panel.closest(".cml-footer");
    const style = getComputedStyle(footer);
    const available = footer.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return footer.clientWidth >= document.documentElement.clientWidth - 1 &&
      Math.abs(panel.getBoundingClientRect().width - available) <= 1;
  })()`));

  await open('/privacy.html?motion=reduce', 390, 844);
  check('reduced motion', await evaluate('document.documentElement.dataset.motion === "reduce"'));
  check('aurora static', await evaluate(`getComputedStyle(document.querySelector(".cml-aurora")).animationName === "none"`));

  await open('/privacy.html', 390, 844);
  check('privacy verify', await evaluate('Boolean(document.querySelector("#how-we-verify"))'));
  check('privacy no mail', await evaluate('!document.documentElement.outerHTML.includes("mailto:")'));
  await shot('privacy_390');

  await open('/404.html', 390, 844);
  await evaluate(`new Promise((resolve) => {
    const start = Date.now();
    const timer = setInterval(() => {
      if (document.querySelector(".lab-card") || Date.now() - start > 4000) { clearInterval(timer); resolve(); }
    }, 50);
  })`);
  await evaluate('document.querySelector("#lost-search").value = "sip"; document.querySelector("#lost-search").dispatchEvent(new Event("input"));');
  await evaluate('new Promise((resolve) => setTimeout(resolve, 200))');
  check('404 filter', await evaluate('document.body.innerText.includes("SIP Universe") && document.querySelectorAll(".lab-card").length === 1'));
  await shot('not_found_390_search');

  await open('/404.html', 1440, 900);
  await shot('not_found_1440');
  await closePage();
}

const closed = new Promise(resolve => chrome.once('close', resolve));
try {
  await connect();
  await review();
  check('no unexpected requests, popups or submissions', violations.size === 0, [...violations].join(', '));
  if (failures.length) throw new Error(failures.join('\n'));
  stopping = true;
  await rpc(undefined, 'Browser.close');
  const deadline = setTimeout(killChrome, 5000);
  const code = await closed;
  clearTimeout(deadline);
  if (code !== 0 || broken) throw new Error('Unexpected browser shutdown');
} finally {
  stopping = true;
  killChrome();
  await closed;
  denyProxy.close();
  await rm(profile, { recursive: true, force: true });
}
console.log('browse checks passed');
