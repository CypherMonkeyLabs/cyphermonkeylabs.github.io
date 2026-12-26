import { LIMITS, hashKey, timingError, validateFields } from '../../../js/trust/message-rules.js';
import { withDeadline } from '../../../js/trust/deadline.js';

const ORIGINS = new Set([
  'https://cyphermonkeylabs.com',
  'https://www.cyphermonkeylabs.com',
]);

const TURNSTILE_HOSTS = new Set([
  'cyphermonkeylabs.com',
  'www.cyphermonkeylabs.com',
]);

// widgetOptions() in js/trust/contact.js does not set Turnstile `action`.
// siteverify echoes `action` only when the widget set one, and that value
// has to match. An omitted or empty action is what this widget issues.
const TURNSTILE_ACTION = '';

export function turnstileVerdict(data) {
  if (!data || data.success !== true) return { success: false };
  if (!TURNSTILE_HOSTS.has(data.hostname)) return { success: false };
  const action = data.action == null ? '' : data.action;
  if (action !== TURNSTILE_ACTION) return { success: false };
  return { success: true };
}

function json(status, body, origin) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    vary: 'Origin',
  };
  if (origin) headers['access-control-allow-origin'] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

function knownLabs(env) {
  const raw = env && env.LAB_IDS ? String(env.LAB_IDS) : '';
  if (!raw.trim()) return undefined;
  return raw.split(',').map((id) => id.trim()).filter(Boolean);
}

export async function defaultVerify(env, token, ip, signal) {
  const body = new URLSearchParams({
    secret: String(env.TURNSTILE_SECRET || ''),
    response: String(token || ''),
    remoteip: String(ip || ''),
  });
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    signal,
    body,
  });
  if (!response.ok) return { success: false };
  const data = await response.json();
  return turnstileVerdict(data);
}

async function defaultRateLimit(env, key) {
  if (env.RATE_LIMITER && typeof env.RATE_LIMITER.limit === 'function') {
    return env.RATE_LIMITER.limit({ key });
  }
  if (env.RATE_KV) {
    const current = Number((await env.RATE_KV.get(key)) || '0');
    if (current >= LIMITS.rateLimit) return { success: false };
    await env.RATE_KV.put(key, String(current + 1), { expirationTtl: LIMITS.rateWindowSec });
    return { success: true };
  }
  return { success: false, unconfigured: true };
}

async function boundedForm(req, signal) {
  if (!req.body) throw new TypeError('Missing body');
  const reader = req.body.getReader();
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  const bytes = new Uint8Array(LIMITS.bodyBytes);
  let used = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      if (value.byteLength > bytes.length - used) {
        void reader.cancel().catch(() => {});
        return null;
      }
      bytes.set(value, used);
      used += value.byteLength;
    }
  } finally {
    signal.removeEventListener('abort', cancel);
    reader.releaseLock();
  }
  // Preserve the multipart boundary without forwarding the declared length.
  return new Response(bytes.subarray(0, used), {
    headers: { 'content-type': req.headers.get('content-type') || '' },
  }).formData();
}

const fields = new Set([
  'name', 'email', 'topic', 'lab', 'message', 'consent', 'company', 't', 'cf-turnstile-response',
]);

function validShape(form) {
  const seen = new Set();
  for (const [key, value] of form) {
    if (!fields.has(key) || seen.has(key) || typeof value !== 'string') return false;
    seen.add(key);
  }
  return true;
}

export async function handleContact(req, env, deps = {}) {
  const origin = req.headers.get('Origin') ?? '';
  if (!ORIGINS.has(origin)) return json(403, { ok: false }, '');
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'content-type, accept',
        'access-control-max-age': '86400',
        vary: 'Origin',
      },
    });
  }
  if (req.method !== 'POST') return json(405, { ok: false }, origin);
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > LIMITS.bodyBytes) return json(413, { ok: false }, origin);

  try {
    return await withDeadline(deps.timeoutMs ?? 15000, signal => processContact(req, env, deps, origin, signal));
  } catch {
    return json(504, { ok: false, code: 'delivery_unknown' }, origin);
  }
}

async function processContact(req, env, deps, origin, signal) {
  let form;
  try {
    form = await boundedForm(req, signal);
  } catch {
    return json(400, { ok: false, code: 'invalid' }, origin);
  }
  if (!form) return json(413, { ok: false }, origin);
  if (!validShape(form)) return json(400, { ok: false, code: 'invalid' }, origin);
  if (String(form.get('company') ?? '')) return json(400, { ok: false, code: 'invalid' }, origin);
  if (timingError(form.get('t'))) return json(400, { ok: false, code: 'too_fast' }, origin);

  const checked = validateFields(Object.fromEntries(form), { knownLabs: knownLabs(env) });
  if (!checked.ok) return json(422, { ok: false, code: 'invalid' }, origin);
  const token = form.get('cf-turnstile-response');
  if (!token?.trim()) return json(400, { ok: false, code: 'captcha' }, origin);
  const ip = req.headers.get('CF-Connecting-IP') ?? '';
  signal.throwIfAborted();
  const verify = deps.verifyTurnstile
    ? deps.verifyTurnstile(token, ip)
    : defaultVerify(env, token, ip, signal);
  const verdict = await verify;
  if (!verdict || !verdict.success) return json(400, { ok: false, code: 'captcha' }, origin);

  const key = await hashKey(ip, env.SALT || '');
  signal.throwIfAborted();
  const limit = deps.rateLimit ? await deps.rateLimit(key) : await defaultRateLimit(env, key);
  if (limit && limit.unconfigured) return json(503, { ok: false, code: 'unconfigured' }, origin);
  if (!limit || !limit.success) return json(429, { ok: false, code: 'rate' }, origin);

  if (![env.FROM_ADDR, env.TO_ADDR].every(value => typeof value === 'string' && value.trim()) ||
      typeof deps.sendEmail !== 'function') {
    return json(503, { ok: false, code: 'unconfigured' }, origin);
  }
  const { name, email, topic, lab, message } = checked.value;
  const subject = `[CML] ${topic}${lab ? ` · ${lab}` : ''} from ${name}`.replace(/[\r\n]+/g, ' ');
  const text = `${message}\n\n— ${name} <${email}>\nTopic: ${topic}\nLab: ${lab || 'n/a'}`;
  const payload = {
    fromName: 'CML Mission Control',
    fromAddr: env.FROM_ADDR,
    toAddr: env.TO_ADDR,
    replyTo: email,
    subject,
    text,
  };
  try {
    signal.throwIfAborted();
    const result = await deps.sendEmail(payload);
    if (result === false || result?.ok === false || result?.success === false) {
      return json(502, { ok: false, code: 'delivery_unknown' }, origin);
    }
  } catch {
    // The provider may have accepted the message before throwing.
    return json(502, { ok: false, code: 'delivery_unknown' }, origin);
  }
  return json(200, { ok: true }, origin);
}
