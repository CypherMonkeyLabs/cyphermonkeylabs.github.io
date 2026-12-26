import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { buildPublicIssueUrl } from '../js/trust/issue-url.js';
import { LIMITS, validateFields } from '../js/trust/message-rules.js';
import { strings } from '../js/trust/copy.js';
import { handleContact } from '../worker/contact/src/handler.js';
import { contactFailureCode, sendContactForm, submitContact } from '../js/trust/contact.js';

const address = local => [local, 'example.invalid'].join('@');

function forbidden(t, name) {
  const stub = t.mock.fn(() => assert.fail('unexpected ' + name));
  // The handler may catch a failure and return a controlled response.
  t.after(() => assert.equal(stub.mock.callCount(), 0, 'unexpected ' + name));
  return stub;
}

beforeEach(t => {
  const unexpected = forbidden(t, 'fetch');
  t.mock.method(globalThis, 'fetch', (...args) => unexpected(...args));
});

function localContact(t, req) {
  return handleContact(req, {}, {
    verifyTurnstile: forbidden(t, 'verification'),
    rateLimit: forbidden(t, 'rate limit lookup'),
    sendEmail: forbidden(t, 'email delivery'),
  });
}

test('public destination is fixed even with a populated draft', () => {
  const draft = {
    name: 'Sample Visitor', email: address('reader'), topic: 'correction',
    lab: 'sample', message: 'Private draft with punctuation & café',
  };
  assert.equal(buildPublicIssueUrl(draft),
    'https://github.com/CypherMonkeyLabs/cyphermonkeylabs.github.io/issues/new');
});

const origin = 'https://cyphermonkeylabs.com';
const url = 'https://example.invalid/';
const encode = text => new TextEncoder().encode(text);
const full = encode('company='.padEnd(LIMITS.bodyBytes, 'x'));

function multipart(message) {
  const body = new FormData();
  for (const [key, value] of Object.entries({
    name: 'Sample Visitor', email: address('reader'), topic: 'correction',
    message, consent: 'yes', t: String(Date.now() - 5000),
    'cf-turnstile-response': 'fixture',
  })) body.set(key, value);
  return body;
}

for (const [label, message] of [
  ['mixed Unicode', 'Café 🌵 東京 '.repeat(180)],
  ['supplementary Unicode at the unit limit', '🌵'.repeat(LIMITS.messageMax / 2)],
  ['multiline at the unit limit', 'a\n'.repeat(1999) + 'ok'],
]) {
  test(label + ' reaches mocked delivery once', t => checkDelivery(t, message));
}

async function checkDelivery(t, message) {
  const verifyTurnstile = t.mock.fn(async () => ({ success: true }));
  const rateLimit = t.mock.fn(async () => ({ success: true }));
  const sendEmail = t.mock.fn(async () => {});
  fetch.mock.mockImplementation(async req => {
    // Node fetch has no browsing context. Supply Origin only at the mock boundary.
    req.headers.set('Origin', origin);
    assert.match(req.headers.get('content-type'), /^multipart\/form-data; boundary=/);
    return handleContact(req, { FROM_ADDR: address('from'), TO_ADDR: address('to') },
      { verifyTurnstile, rateLimit, sendEmail });
  });
  const response = await sendContactForm(url, multipart(message));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  for (const stub of [fetch, verifyTurnstile, rateLimit, sendEmail]) {
    assert.equal(stub.mock.callCount(), 1);
  }
  assert.equal(verifyTurnstile.mock.calls[0].arguments[0], 'fixture');
  const [payload] = sendEmail.mock.calls[0].arguments;
  assert.equal(payload.replyTo, address('reader'));
  assert.ok(payload.text.startsWith(message.trim() + '\n\n'));
}

const note = 'This is a synthetic contact message.';

function workerAttempt(overrides) {
  const req = new Request(url, { method: 'POST', headers: { origin }, body: multipart(note) });
  return handleContact(req, {
    FROM_ADDR: address('from'), TO_ADDR: address('to'), SEND_EMAIL: {},
  }, {
    verifyTurnstile: async () => ({ success: true }),
    rateLimit: async () => ({ success: true }),
    ...overrides,
  });
}

test('a binding alone cannot acknowledge a message without a sender', async () => {
  const response = await workerAttempt({});
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { ok: false, code: 'unconfigured' });
});

// Fire only the deadline under test, after the intended operation starts.
function manualDeadline(t) {
  const schedule = globalThis.setTimeout;
  let fire;
  t.mock.method(globalThis, 'setTimeout', (fn, ms, ...args) => {
    if (ms !== 12345) return schedule(fn, ms, ...args);
    fire = fn;
  });
  return () => fire();
}

for (const stage of ['fetch', 'json']) {
  test('stalled ' + stage + ' aborts once and ignores late success', async t => {
    const expire = manualDeadline(t);
    let finish;
    const stalled = new Promise(resolve => { finish = resolve; });
    fetch.mock.mockImplementationOnce(async () => {
      if (stage === 'json') return { status: 200, json() { expire(); return stalled; } };
      expire();
      return stalled;
    });
    await assert.rejects(submitContact(url, multipart(note), 12345), { code: 'network' });
    assert.equal(fetch.mock.calls[0].arguments[0].signal.aborted, true);
    finish(stage === 'json' ? { ok: true } : Response.json({ ok: true }));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(fetch.mock.callCount(), 1);
  });
}

for (const stage of ['rateLimit', 'sendEmail']) {
  test('Worker deadline during ' + stage + ' prevents late or repeated sends', async t => {
    const expire = manualDeadline(t);
    let finish;
    const stalled = new Promise(resolve => { finish = resolve; });
    const stall = t.mock.fn(() => { expire(); return stalled; });
    const response = await workerAttempt({
      timeoutMs: 12345, sendEmail: stage === 'sendEmail' ? stall : forbidden(t, 'late send'),
      [stage]: stall,
    });
    assert.equal(response.status, 504);
    assert.deepEqual(await response.json(), { ok: false, code: 'delivery_unknown' });
    finish({ success: true });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(stall.mock.callCount(), 1);
  });
}

test('provider exception returns only an uncertain result after one attempt', async t => {
  const sendEmail = t.mock.fn(async () => { throw new Error('private provider detail'); });
  const req = new Request(url, { method: 'POST', headers: { origin }, body: multipart(note) });
  const response = await handleContact(req, { FROM_ADDR: address('from'), TO_ADDR: address('to') }, {
    verifyTurnstile: async () => ({ success: true }),
    rateLimit: async () => ({ success: true }),
    sendEmail,
  });
  assert.equal(sendEmail.mock.callCount(), 1);
  assert.equal(response.status, 502);
  const payload = await response.json();
  assert.deepEqual(payload, { ok: false, code: 'delivery_unknown' });
  assert.equal(contactFailureCode(response.status, payload), 'network');
});

test('URL-encoded consent cannot be overridden by a second value', async t => {
  const body = new URLSearchParams(multipart(note));
  body.append('consent', 'no');
  await rejected(t, body, 400);
});

test('missing Origin still fails closed', async t => {
  const response = await localContact(t, new Request(url, { method: 'POST', body: multipart(note) }));
  assert.equal(response.status, 403);
  assert.equal(response.headers.has('access-control-allow-origin'), false);
});

async function rejected(t, body, status, code = 'invalid') {
  const response = await localContact(t, new Request(url, { method: 'POST', headers: { origin }, body }));
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), { ok: false, code });
}

test('one extra UTF-16 unit fails even below the byte cap', async t => {
  await rejected(t, multipart('🌵'.repeat(LIMITS.messageMax / 2) + 'x'), 422);
});

for (const field of ['name', 'email', 'topic', 'lab', 'message', 'consent', 'company', 't', 'cf-turnstile-response']) {
  test('duplicate ' + field + ' is rejected before side effects', async t => {
    const body = multipart(note);
    if (!body.has(field)) body.set(field, '');
    body.append(field, field === 'consent' ? 'no' : body.get(field));
    await rejected(t, body, 400);
  });
  test('file in ' + field + ' is rejected before side effects', async t => {
    const body = multipart(note);
    body.set(field, new Blob(['fixture']), 'fixture.txt');
    await rejected(t, body, 400);
  });
}

test('unexpected field is rejected', async t => {
  const body = multipart(note);
  body.set('extra', 'ignored?');
  await rejected(t, body, 400);
});

test('blank verification field never reaches verification', async t => {
  const body = multipart(note);
  body.set('cf-turnstile-response', ' ');
  await rejected(t, body, 400, 'captcha');
});

for (const consent of [null, '', 'no', 'false', '0', 'true', 'on', '1', ' yes ', 'YES']) {
  test('reject consent ' + JSON.stringify(consent), async t => {
    const body = multipart(note);
    if (consent === null) body.delete('consent');
    else body.set('consent', consent);
    await rejected(t, body, 422);
  });
}

test('shared consent accepts checked boolean and exact wire value only', () => {
  const data = Object.fromEntries(multipart(note));
  for (const consent of [true, 'yes', false, 1, {}, ['yes'], 'false']) {
    assert.equal(validateFields({ ...data, consent }).ok, consent === true || consent === 'yes');
  }
});

for (const [label, code, fail] of [
  ['lost response', 'network', () => { throw new TypeError('offline'); }],
  ['unknown rejection', 'network', () => Response.json({ code: 'other' }, { status: 409 })],
  ['unexpected server code', 'network', () => Response.json({ code: 'invalid' }, { status: 500 })],
  ['gateway failure', 'network', () => new Response('unavailable', { status: 503 })],
  ['delivery exception', 'network', () => Response.json({ code: 'delivery_unknown' }, { status: 502 })],
  ['truncated acknowledgment', 'network', () => new Response('{')],
  ['worker rejection', 'size', () => new Response('', { status: 413 })],
]) {
  test(label + ' preserves draft until explicit retry', async () => {
    const draft = multipart(note);
    const original = [...draft];
    fetch.mock.mockImplementationOnce(async () => fail());
    await assert.rejects(submitContact(url, draft), { code });
    assert.equal(fetch.mock.callCount(), 1);
    assert.deepEqual([...draft], original);
    draft.set('message', note + ' Edited.');
    draft.set('cf-turnstile-response', 'fresh-fixture');
    fetch.mock.mockImplementationOnce(async () => Response.json({ ok: true }));
    await submitContact(url, draft);
    assert.equal(fetch.mock.callCount(), 2);
    const retry = await fetch.mock.calls[1].arguments[0].formData();
    assert.equal(retry.get('message'), note + ' Edited.');
    assert.equal(retry.get('cf-turnstile-response'), 'fresh-fixture');
  });
}

test('network copy describes uncertain delivery in both languages', () => {
  assert.match(strings('en').errorNetwork, /couldn’t confirm delivery.*duplicate/i);
  assert.match(strings('es').errorNetwork, /no pudimos confirmar la entrega.*duplicar/i);
});

test('multipart overhead tips a valid-length Unicode message over the byte cap', async t => {
  const message = '界'.repeat(3300);
  assert.ok(message.length <= LIMITS.messageMax);
  assert.ok(encode(message).length < LIMITS.bodyBytes);
  await assert.rejects(sendContactForm(url, multipart(message)), { code: 'size' });
  assert.equal(fetch.mock.callCount(), 0);
  const req = new Request(url, { method: 'POST', headers: { origin }, body: multipart(message) });
  const response = await localContact(t, req);
  assert.equal(response.status, 413);
  assert.equal(contactFailureCode(response.status, await response.json()), 'size');
});

test('read failure after partial data releases the lock and rejects the form', async t => {
  const req = request([]);
  req.body = new ReadableStream({
    start(controller) { controller.enqueue(encode('company=partial')); },
    pull(controller) { controller.error(new Error('interrupted')); },
  });
  const response = await localContact(t, req);
  assert.equal(req.body.locked, false);
  assert.equal(response.status, 400);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.deepEqual(await response.json(), { ok: false, code: 'invalid' });
});

test('failed stream cancellation preserves overflow rejection', async t => {
  const req = request([]);
  const cancel = t.mock.fn(async () => { throw new Error('cancel failed'); });
  req.body = new ReadableStream({
    start(controller) { controller.enqueue(full); controller.enqueue(encode('x')); },
    cancel,
  });
  const response = await localContact(t, req);
  assert.equal(cancel.mock.callCount(), 1);
  assert.equal(req.body.locked, false);
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { ok: false });
});

function request(chunks, length, type = 'application/x-www-form-urlencoded') {
  const headers = new Headers({ origin, 'content-type': type });
  if (length !== undefined) headers.set('content-length', length);
  const body = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  return { method: 'POST', headers, body };
}

for (const length of [undefined, '1', 'invalid']) {
  test('actual overflow before honeypot, declared ' + length, async t => {
    const response = await localContact(t, request([full, encode('x')], length));
    assert.equal(response.status, 413);
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
    assert.deepEqual(await response.json(), { ok: false });
  });
}

test('exact limit reaches honeypot rejection without claiming delivery', async t => {
  const response = await localContact(t, request([full]));
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { ok: false, code: 'invalid' });
});

test('oversized declaration still short circuits', async t => {
  const response = await localContact(t, request([], String(LIMITS.bodyBytes + 1)));
  assert.equal(response.status, 413);
});

test('missing multipart boundary returns controlled invalid response', async t => {
  const response = await localContact(t, request([encode('data')], undefined, 'multipart/form-data'));
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { ok: false, code: 'invalid' });
});

test('multipart retains timing check before verification', async t => {
  const body = new FormData();
  body.set('t', String(Date.now() + LIMITS.maxAgeMs));
  const req = new Request(url, { method: 'POST', headers: { origin }, body });
  const response = await localContact(t, req);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { ok: false, code: 'too_fast' });
});

test('Worker rejects populated and whitespace honeypots before side effects', async t => {
  for (const value of ['Synthetic Company', ' ']) {
    const body = multipart(note);
    body.set('company', value);
    await rejected(t, body, 400);
  }
});
