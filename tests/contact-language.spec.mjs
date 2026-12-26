import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { strings } from '../js/trust/copy.js';

test.use({ serviceWorkers: 'block', trace: 'off', screenshot: 'off', video: 'off' });

for (const [status, edit] of [[200, false], [200, true], [502, false]]) {
  test('language switch during pending POST, HTTP ' + status + ', edit ' + edit, async ({ page }) => {
    const origin = 'https://example.invalid';
    const draft = 'A synthetic message for the contact form.';
    let posts = 0;
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.context().route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === '/') return route.fulfill({
        contentType: 'text/html', body: '<html lang="en"><main></main></html>',
      });
      if (/^\/js\/trust\/(contact|deadline|copy|dom|issue-url|labs|message-rules|settings)\.js$/.test(url.pathname)) {
        return route.fulfill({ path: fileURLToPath(new URL('..' + url.pathname, import.meta.url)) });
      }
      if (url.pathname === '/data/labs.json') return route.fulfill({ json: [] });
      if (url.pathname !== '/send' || route.request().method() !== 'POST') return route.abort();
      posts++;
      await pending;
      const result = posts === 1 ? status : 200;
      return route.fulfill({ status: result, json: { ok: result === 200 } });
    });
    await page.goto(origin + '/?topic=general');
    await page.evaluate(async message => {
      window.turnstile = {
        render(host, options) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = options['response-field-name'];
          window.renders = (window.renders || 0) + 1;
          input.value = window.blankChallenge ? '' : 'fixture';
          host.append(input);
          return 'fixture';
        },
        remove() {},
      };
      const { mountContact } = await import('/js/trust/contact.js');
      await mountContact(document.querySelector('main'), {
        mode: 'worker', endpoint: location.origin + '/send', sitekey: 'fixture',
      }).ready;
      const form = document.querySelector('form');
      form.elements.name.value = 'Sample Visitor';
      form.elements.email.value = 'reader@example.invalid';
      form.elements.message.value = message;
      form.elements.topic.value = 'correction';
      form.elements.consent.checked = true;
    }, draft);
    await page.locator('#contact-name').focus();
    await expect(page.locator('[name="cf-turnstile-response"]')).toHaveCount(1);
    await page.evaluate(() => {
      const form = document.querySelector('form');
      form.elements.t.value = String(Date.now() - 5000);
      form.requestSubmit();
      form.requestSubmit();
      window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang: 'es' } }));
      document.querySelector('form').requestSubmit();
    });
    await expect.poll(() => posts).toBe(1);
    await expect(page.locator('button[type=submit]')).toBeDisabled();
    await expect(page.locator('[name="cf-turnstile-response"]')).toHaveCount(1);
    if (edit) {
      await page.locator('#contact-message').fill(draft + ' Edited.');
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang: 'en' } })));
      await page.locator('#contact-email').fill('edited@example.invalid');
      await page.locator('#contact-consent').uncheck();
    }
    release();
    if (edit) {
      await expect(page.locator('#contact-success')).toHaveText(strings('en').earlierAccepted);
      await expect(page.locator('#contact-message')).toHaveValue(draft + ' Edited.');
      await expect(page.locator('#contact-email')).toHaveValue('edited@example.invalid');
      await expect(page.locator('#contact-consent')).not.toBeChecked();
      await expect(page.locator('button[type=submit]')).toBeEnabled();
    } else if (status === 200) {
      await expect(page.locator('#contact-success')).toContainText(strings('es').successWorkerTitle);
      await expect(page.locator('form')).toBeHidden();
      await expect(page.locator('#contact-message')).toHaveValue('');
      const before = await page.evaluate(() => { window.blankChallenge = true; return window.renders; });
      await page.locator('#contact-success button').click();
      await expect(page.locator('form')).toBeVisible();
      await expect(page.locator('[name="cf-turnstile-response"]')).toHaveValue('');
      expect(await page.evaluate(() => window.renders)).toBe(before + 1);
    } else {
      await expect(page.locator('#contact-errors')).toHaveText(strings('es').errorNetwork);
      await expect(page.locator('#contact-message')).toHaveValue(draft);
      await expect(page.locator('#contact-topic')).toHaveValue('correction');
      await expect(page.locator('#contact-consent')).toBeChecked();
      await expect(page.locator('button[type=submit]')).toBeEnabled();
      await page.locator('#contact-consent').uncheck();
      await page.locator('button[type=submit]').click();
      await expect(page.locator('#contact-errors')).toContainText(strings('es').errorNetwork);
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('cm:settings', { detail: { lang: 'en' } })));
      await expect(page.locator('#contact-errors')).toContainText(strings('en').errorNetwork);
      expect(posts).toBe(1);
      await page.locator('#contact-consent').check();
      await expect(page.locator('[name="cf-turnstile-response"]')).toHaveCount(1);
      await page.evaluate(() => {
        const form = document.querySelector('form');
        form.elements.t.value = String(Date.now() - 5000);
        form.elements['cf-turnstile-response'].value = 'fresh-fixture';
        form.requestSubmit();
        if (document.querySelector('#contact-errors').hidden) throw new Error('warning cleared while pending');
      });
      await expect(page.locator('#contact-success')).toContainText(strings('en').successWorkerTitle);
      await expect(page.locator('#contact-success')).not.toContainText(strings('en').errorNetwork);
      expect(posts).toBe(2);
      return;
    }
    expect(posts).toBe(1);
  });
}
