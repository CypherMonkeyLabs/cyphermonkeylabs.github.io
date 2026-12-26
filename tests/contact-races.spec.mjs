import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { strings } from '../js/trust/copy.js';
import { LIMITS } from '../js/trust/message-rules.js';

test.use({ serviceWorkers: 'block', trace: 'off', screenshot: 'off', video: 'off' });

test.beforeEach(async ({ page }) => {
  const origin = 'https://example.invalid';
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') return route.fulfill({
      contentType: 'text/html', body: '<html lang="en"><main></main></html>',
    });
    if (!/^\/js\/trust\/[a-z-]+\.js$/.test(url.pathname) &&
        !['/src/shell.js', '/src/labs.js', '/src/catalog-routes.js', '/js/settings/store.js'].includes(url.pathname)) return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL('..' + url.pathname, import.meta.url)) });
  });
  await page.goto(origin + '/?lab=webex');
  await page.evaluate(async () => {
    delete window.IntersectionObserver;
    window.widgets = [];
    window.resets = [];
    window.turnstile = {
      render(host, options) {
        const field = document.createElement('input');
        field.type = 'hidden';
        field.name = options['response-field-name'];
        field.value = window.blankChallenge ? '' : 'fixture';
        host.append(field);
        return widgets.push(options);
      },
      remove() {},
      reset(id) { resets.push(id); },
    };
    window.labs = [];
    let started;
    const posting = new Promise(resolve => { started = resolve; });
    window.posts = 0;
    window.fetch = (url, options) => new Promise(resolve => {
      if ((url.method || options?.method) === 'POST') {
        window.posts++;
        window.finish = (status = 200, code) => resolve(Response.json({ ok: status === 200, code }, { status }));
        started();
      } else labs.push(rows => resolve(Response.json(rows)));
    });
    let { mountContact } = await import('/js/trust/contact.js');
    window.startCold = async () => {
      first.destroy();
      ({ mountContact } = await import('/js/trust/contact.js?cold'));
      window.ownerApi = window.turnstile;
      delete window.turnstile;
      window.scriptsSeen = [];
      document.head.append = script => { scriptsSeen.push(script); };
    };
    window.mount = (mode = 'worker') => mountContact(document.querySelector('main'), {
      mode, endpoint: location.origin + '/send', sitekey: 'fixture',
    });
    window.first = mount();
    window.fillDraft = () => {
      const form = document.querySelector('form');
      form.elements.name.value = 'Sample Visitor';
      form.elements.email.value = 'reader@example.invalid';
      form.elements.message.value = 'A synthetic message for the contact form.';
      form.elements.consent.checked = true;
      form.elements.t.value = String(Date.now() - 5000);
      return form;
    };
    window.send = () => {
      fillDraft().requestSubmit();
      return posting;
    };
  });
});

test('shell shortcut, settings control and document store reach the current form once', async ({ page }) => {
  await page.evaluate(async () => {
    fillDraft();
    const select = document.createElement('select');
    select.id = 'set-theme';
    for (const theme of ['meadow', 'cream', 'mint', 'peach']) select.add(new Option(theme, theme));
    document.body.append(select);
    await import('/src/shell.js');
  });
  for (const [index, theme] of ['meadow', 'cream', 'mint', 'peach'].entries()) {
    if (index === 1) await page.keyboard.press('t');
    else await page.selectOption('#set-theme', theme);
    // Verify the real shell independently before replaying a legacy notification.
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    expect(await page.evaluate(() => widgets.length)).toBe(index + 2);
    await page.evaluate(theme => window.dispatchEvent(new CustomEvent('cm:settings', { detail: { theme } })), theme);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    expect(await page.evaluate(() => widgets.map(w => w.theme))).toEqual(Array(index + 2).fill('light'));
    await expect(page.locator('[name="cf-turnstile-response"]')).toHaveCount(1);
  }
  await page.evaluate(async () => {
    const { bindDocument, createStore, memoryStorage } = await import('/js/settings/store.js');
    const store = createStore({ storage: memoryStorage() });
    const dispose = bindDocument(store);
    window.changeLanguage = () => store.update({ lang: 'es' });
    window.disposeStore = dispose;
    store.notify();
  });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dawn');
  expect(await page.evaluate(() => widgets.length)).toBe(6);
  await page.evaluate(() => { changeLanguage(); disposeStore(); });
  await expect(page.locator('#contact-title')).toHaveText(strings('es').contactTitle);
  await expect(page.locator('#contact-message')).toHaveValue('A synthetic message for the contact form.');
  expect(await page.evaluate(() => [widgets.length, posts])).toEqual([7, 0]);
});

for (const server of [false, true]) {
  test('expired timing requires a fresh wait, challenge and deliberate send, server=' + server, async ({ page }) => {
    const now = 1800000000000;
    await page.clock.setFixedTime(new Date(now));
    await page.evaluate(() => { window.blankChallenge = true; });
    if (server) {
      await page.evaluate(async () => { await send(); finish(400, 'too_fast'); });
    } else {
      await page.evaluate(age => {
        const form = fillDraft();
        form.elements.t.value = String(Date.now() - age - 1);
        form.requestSubmit();
      }, LIMITS.maxAgeMs);
    }
    await expect(page.locator('#contact-errors')).toContainText(strings('en').errorTooFast);
    await expect(page.locator('[name="cf-turnstile-response"]')).toHaveValue('');
    await page.clock.setFixedTime(new Date(now + LIMITS.minDelayMs - 1));
    await page.evaluate(() => document.querySelector('form').requestSubmit());
    await expect(page.locator('#contact-stamp')).toHaveValue(String(now));
    await expect(page.locator('#contact-errors')).toContainText(strings('en').errorTooFast);
    await page.clock.setFixedTime(new Date(now + LIMITS.minDelayMs));
    await page.evaluate(() => document.querySelector('form').requestSubmit());
    await expect(page.locator('#contact-errors')).toContainText(strings('en').errorCaptcha);
    await expect(page.locator('#contact-consent')).toBeChecked();
    await page.evaluate(() => {
      window.blankChallenge = false;
      document.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang: 'es' } }));
    });
    await expect(page.locator('#contact-stamp')).toHaveValue(String(now));
    expect(await page.evaluate(() => posts)).toBe(Number(server));
    await page.evaluate(() => document.querySelector('form').requestSubmit());
    await expect.poll(() => page.evaluate(() => posts)).toBe(Number(server) + 1);
    await page.evaluate(() => finish());
    await expect(page.locator('form')).toBeHidden();
  });
}

test('silent script timeout permits manual reload and ignores late events across remount', async ({ page }) => {
  await page.clock.install();
  await page.evaluate(async () => {
    await startCold();
    mount();
    mount();
    fillDraft();
  });
  await page.clock.fastForward(15001);
  await expect(page.locator('.turnstile-note')).toHaveText(strings('en').errorCaptcha);
  expect(await page.evaluate(() => scriptsSeen.length)).toBe(1);
  await page.locator('.turnstile-retry').click();
  await page.evaluate(() => {
    scriptsSeen[0].dispatchEvent(new Event('error'));
    scriptsSeen[0].dispatchEvent(new Event('load'));
    scriptsSeen[1].dispatchEvent(new Event('load')); // Missing API also releases the loader.
  });
  await page.locator('.turnstile-retry').click();
  await page.evaluate(() => {
    window.turnstile = ownerApi;
    scriptsSeen[2].dispatchEvent(new Event('load'));
  });
  await expect(page.locator('.turnstile-host input')).toHaveCount(1);
  await page.evaluate(async () => {
    await send();
    mount();
    fillDraft();
    finish();
  });
  await expect(page.locator('[name="cf-turnstile-response"]')).toHaveCount(1);
  await expect(page.locator('#contact-errors')).toContainText(strings('en').errorNetwork);
  await expect(page.locator('#contact-message')).toHaveValue('A synthetic message for the contact form.');
  expect(await page.evaluate(() => [posts, widgets.length])).toEqual([1, 3]);
});

for (const status of [200, 502]) {
test('stale POST ' + status + ' cannot replace the new draft or warning', async ({ page }) => {
  await page.evaluate(async status => {
    await send();
    const second = mount();
    first.destroy();
    document.querySelector('#contact-message').value = 'New draft';
    labs[1]([{ id: 'webex' }]);
    await second.ready;
    labs[0]([{ id: 'obsolete' }]);
    await first.ready;
    finish(status);
    await new Promise(resolve => setTimeout(resolve, 0));
  }, status);
  expect(await page.evaluate(() => [posts, resets])).toEqual([1, []]);
  await expect(page.locator('form')).toHaveCount(1);
  await expect(page.locator('#contact-lab')).toHaveValue('webex');
  await expect(page.locator('#contact-message')).toHaveValue('New draft');
  await expect(page.locator('#contact-errors')).toHaveText(strings('en').errorNetwork);
  await expect(page.locator('#contact-success')).toBeHidden();
});
}

test('repaint and destroy release pending observers and widget focus listeners', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const observers = [];
    window.IntersectionObserver = class {
      constructor(callback) { this.callback = callback; observers.push(this); }
      observe(target) { this.target = target; }
      disconnect() { this.target = null; }
    };
    const active = new Set();
    const proto = HTMLFormElement.prototype;
    for (const method of ['addEventListener', 'removeEventListener']) {
      const original = proto[method];
      proto[method] = function(type, fn, options) {
        if (type === 'focusin') {
          if (method === 'addEventListener') active.add(fn);
          else active.delete(fn);
        }
        return original.call(this, type, fn, options);
      };
    }
    const current = mount();
    const counts = () => [observers.filter(o => o.target).length, active.size];
    const stages = [counts()];
    window.dispatchEvent(new CustomEvent('cm:settings', { detail: { theme: 'contrast' } }));
    stages.push(counts());
    window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang: 'es' } }));
    stages.push(counts());
    current.destroy();
    for (const observer of observers) observer.callback([{ isIntersecting: true }]);
    await Promise.resolve();
    return [stages, counts(), widgets.length];
  });
  expect(result).toEqual([[[2, 1], [2, 1], [2, 1]], [0, 0], 1]);
});

for (const touched of [false, true]) {
  test('invalid submission before labs arrive, touched=' + touched, async ({ page }) => {
    await page.evaluate(() => document.querySelector('form').requestSubmit());
    await expect(page.locator('#contact-errors')).toBeVisible();
    if (touched) await page.locator('#contact-lab').dispatchEvent('input');
    await page.evaluate(async () => {
      labs[0]([{ id: 'webex' }]);
      await first.ready;
    });
    await expect(page.locator('#contact-lab')).toHaveValue(touched ? '' : 'webex');
    expect(await page.evaluate(() => posts)).toBe(0);
  });
}

for (const action of ['untouched', 'cleared', 'submitted']) {
  test('delayed lab prefill across language change, ' + action, async ({ page }) => {
    await page.evaluate(async action => {
      if (action === 'cleared') document.querySelector('#contact-lab').dispatchEvent(new Event('change'));
      if (action === 'submitted') await send();
      window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang: 'es' } }));
      labs[0]([{ id: 'webex' }]);
      await first.ready;
      if (action === 'submitted') finish();
    }, action);
    await expect(page.locator('#contact-lab')).toHaveValue(action === 'untouched' ? 'webex' : '');
    if (action === 'submitted') await expect(page.locator('form')).toBeHidden();
  });
}

test('only current widget callbacks can report errors and reset', async ({ page }) => {
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'contrast';
    window.dispatchEvent(new CustomEvent('cm:settings', { detail: { theme: 'contrast' } }));
    window.dispatchEvent(new CustomEvent('cm:settings', { detail: { theme: 'contrast' } }));
  });
  expect(await page.evaluate(() => widgets.length)).toBe(2);
  await page.evaluate(() => {
    widgets[0]['error-callback']();
    widgets[0]['expired-callback']();
  });
  await expect(page.locator('.turnstile-note')).toBeHidden();
  expect(await page.evaluate(() => resets)).toEqual([]);
  await page.evaluate(() => {
    widgets[1]['expired-callback']();
    widgets[1]['error-callback']();
    widgets[1]['expired-callback']();
  });
  await expect(page.locator('.turnstile-note')).toBeHidden();
  expect(await page.evaluate(() => [widgets.length, resets])).toEqual([3, []]);
  await page.evaluate(() => widgets[2]['error-callback']());
  await expect(page.locator('.turnstile-retry')).toBeVisible();
  expect(await page.evaluate(() => {
    const note = document.querySelector('.turnstile-note');
    note.hidden = true;
    first.destroy();
    widgets[2]['error-callback']();
    widgets[2]['expired-callback']();
    return [note.hidden, resets];
  })).toEqual([true, []]);
});

test('delayed callbacks after unknown delivery cannot invalidate a fresh response', async ({ page }) => {
  await page.evaluate(async () => {
    window.oldHost = document.querySelector('.turnstile-host');
    await send();
    finish(502);
  });
  const errors = page.locator('#contact-errors');
  await expect(errors).toContainText(strings('en').errorNetwork);
  await page.evaluate(() => {
    document.querySelector('.turnstile-host input').value = 'fresh';
    oldHost.querySelector('input').value = 'late';
    widgets[0]['expired-callback']();
    widgets[0]['error-callback']();
  });
  await expect(page.locator('.turnstile-host input')).toHaveValue('fresh');
  await expect(page.locator('.turnstile-retry')).toBeHidden();
  expect(await page.evaluate(() => [posts, widgets.length])).toEqual([1, 2]);
  await page.evaluate(() => {
    widgets[1]['error-callback']();
    document.querySelector('form').requestSubmit();
  });
  const retry = page.locator('.turnstile-retry');
  await expect(retry).toBeVisible();
  await expect(errors).toContainText(strings('en').errorCaptcha);
  await expect(page.locator('.turnstile-host input')).toHaveCount(0);
  await retry.click();
  await expect(retry).toBeHidden();
  await expect(errors).toContainText(strings('en').errorNetwork);
  await expect(page.locator('#contact-message')).toHaveValue('A synthetic message for the contact form.');
  await expect(page.locator('#contact-consent')).toBeChecked();
  expect(await page.evaluate(() => [posts, widgets.length])).toEqual([1, 3]);
  await page.evaluate(() => {
    document.querySelector('#contact-stamp').value = String(Date.now() - 5000);
    document.querySelector('form').requestSubmit();
  });
  await expect.poll(() => page.evaluate(() => posts)).toBe(2);
  await page.evaluate(() => finish());
  await expect(page.locator('form')).toBeHidden();
});

test('failed replacement render leaves manual retry and draft intact', async ({ page }) => {
  await page.evaluate(() => {
    fillDraft();
    const render = turnstile.render;
    turnstile.render = () => { turnstile.render = render; throw new Error('fixture'); };
    widgets[0]['expired-callback']();
  });
  await page.locator('.turnstile-retry').click();
  await expect(page.locator('.turnstile-host input')).toHaveCount(1);
  await expect(page.locator('#contact-consent')).toBeChecked();
  expect(await page.evaluate(() => posts)).toBe(0);
});

test('late script cannot own future verification, theme or remount renders', async ({ page }) => {
  await page.clock.install();
  await page.evaluate(async () => {
    await startCold();
    mount();
    fillDraft();
  });
  await page.clock.fastForward(15001);
  await page.locator('.turnstile-retry').click();
  await page.evaluate(() => {
    window.turnstile = ownerApi;
    scriptsSeen[1].dispatchEvent(new Event('load'));
  });
  await expect(page.locator('.turnstile-host input')).toHaveCount(1);
  await page.evaluate(() => {
    window.removed = [];
    ownerApi.remove = id => removed.push(id);
    window.turnstile = {
      render: () => { removed.push('late'); return 99; },
      remove: () => removed.push('late'),
    };
    scriptsSeen[0].dispatchEvent(new Event('load'));
    widgets[1]['expired-callback']();
  });
  await expect(page.locator('.turnstile-host input')).toHaveCount(1);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'mint'; });
  await expect(page.locator('.turnstile-host input')).toHaveCount(1);
  await expect(page.locator('#contact-consent')).toBeChecked();
  await page.evaluate(() => { window.currentMount = mount(); });
  await expect(page.locator('.turnstile-host input')).toHaveCount(1);
  await page.evaluate(() => currentMount.destroy());
  expect(await page.evaluate(() => [widgets.length, resets, removed, posts])).toEqual([5, [], [2, 3, 4, 5], 0]);
});

for (const mode of ['fallback', 'worker']) {
  test(mode + ' language repaints preserve silent autofill and explicit recovery', async ({ page }) => {
    const changeLanguage = lang => page.evaluate(lang => {
      window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang } }));
    }, lang);
    await page.evaluate(mode => {
      if (mode === 'fallback') mount(mode);
      fillDraft().elements.company.value = ' ';
    }, mode);
    await changeLanguage('es');
    const company = page.locator('#contact-company');
    await expect(company).toHaveValue(' ');
    await page.evaluate(() => {
      document.querySelector('#contact-stamp').value = String(Date.now() - 5000);
      document.querySelector('form').requestSubmit();
    });
    await expect(page.locator('#contact-errors')).toContainText(strings('es').errorInvalid);
    await expect(page.locator('#contact-success')).toBeHidden();
    await changeLanguage('en');
    await expect(company).toHaveValue(' ');
    await page.getByRole('button', { name: strings('en').clearAutofill }).click();
    await changeLanguage('es');
    await expect(company).toHaveValue('');
    await expect(page.locator('#contact-consent')).toBeChecked();
    await expect(page.locator('#contact-message')).toHaveValue('A synthetic message for the contact form.');
    await expect(page.locator('#contact-success a')).toHaveCount(0);
    expect(await page.evaluate(() => posts)).toBe(0);
  });
}

test('fallback honeypot rejects even after a valid local review', async ({ page }) => {
  await page.evaluate(() => { mount('fallback'); fillDraft().requestSubmit(); });
  const panel = page.locator('#contact-success');
  await expect(panel.locator('a')).toBeVisible();
  await page.evaluate(() => {
    const form = document.querySelector('form');
    form.elements.company.value = ' ';
    form.requestSubmit();
  });
  await expect(panel).toBeHidden();
  await expect(panel.locator('a')).toHaveCount(0);
  await expect(page.locator('#contact-errors')).toContainText(strings('en').errorInvalid);
  await expect(page.locator('#contact-message')).toHaveValue('A synthetic message for the contact form.');
  await page.getByRole('button', { name: strings('en').clearAutofill }).click();
  await expect(panel.locator('a')).toHaveCount(0);
  await expect(page.locator('#contact-company')).toHaveValue('');
  await expect(page.locator('#contact-consent')).toBeChecked();
  expect(await page.evaluate(() => posts)).toBe(0);
});

test('worker autofill after uncertain delivery requires explicit recovery and send', async ({ page }) => {
  await page.evaluate(async () => { await send(); finish(502); });
  const errors = page.locator('#contact-errors');
  const company = page.locator('#contact-company');
  await expect(errors).toContainText(strings('en').errorNetwork);
  for (const value of ['Synthetic Company', ' ']) {
    await page.evaluate(value => {
      const form = document.querySelector('form');
      form.elements.company.value = value;
      form.requestSubmit();
      form.requestSubmit();
    }, value);
    await expect(company).toHaveValue(value);
    await page.evaluate(() => {
      for (const lang of ['es', 'en']) window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang } }));
    });
    await expect(company).toHaveValue(value);
    await expect(errors).toContainText(strings('en').errorNetwork);
    await expect(errors).toContainText(strings('en').errorInvalid);
    await expect(page.locator('#contact-success')).toBeHidden();
    await errors.getByRole('button', { name: strings('en').clearAutofill }).click();
    await expect(company).toHaveValue('');
    await expect(errors).toHaveText(strings('en').errorNetwork);
    await expect(page.locator('#contact-message')).toHaveValue('A synthetic message for the contact form.');
    await expect(page.locator('#contact-consent')).toBeChecked();
    await expect(page.locator('.turnstile-host input')).toHaveCount(1);
    expect(await page.evaluate(() => posts)).toBe(1);
  }
  // The first focus can start the timing guard in this observer-free fixture.
  await page.evaluate(() => { document.querySelector('#contact-stamp').value = String(Date.now() - 5000); });
  await page.locator('button[type=submit]').click();
  await expect.poll(() => page.evaluate(() => posts)).toBe(2);
  await expect(errors).toContainText(strings('en').errorNetwork);
  await page.evaluate(() => finish());
  await expect(page.locator('form')).toBeHidden();
});
