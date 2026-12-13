import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const shots = '/opt/cursor/artifacts/light';
const themes = ['meadow', 'cream', 'mint', 'peach'];
const pages = ['/', '/labs/', '/labs/sip-universe/', '/ecosystem/', '/open-source/', '/community/', '/about/', '/privacy.html'];

function luminance(color) {
  const parts = color.match(/[\d.]+/g)?.map(Number) ?? [];
  let [r, g, b, a] = [parts[0] ?? 255, parts[1] ?? 255, parts[2] ?? 255, parts[3] ?? 1];
  if (a === 0) return 1;
  if (color.includes('color(') || (r <= 1 && g <= 1 && b <= 1)) {
    r *= 255;
    g *= 255;
    b *= 255;
  }
  if (a < 1) {
    r = r * a + 255 * (1 - a);
    g = g * a + 253 * (1 - a);
    b = b * a + 247 * (1 - a);
  }
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

async function paint(page, theme) {
  await page.addInitScript((next) => {
    localStorage.setItem('cml.studio', JSON.stringify({ theme: next, motion: 'reduce' }));
  }, theme);
}

test.describe('light redesign', () => {
  test.beforeAll(async () => {
    await mkdir(shots, { recursive: true });
  });

  for (const theme of themes) {
    for (const url of pages) {
      test(`${theme} ${url} is light, linked, and accessible`, async ({ page }, info) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() !== 'error') return;
          const from = message.location().url || '';
          if (from.startsWith('https://challenges.cloudflare.com/')) return;
          if (from.includes('pagefind') && /wasm|404/.test(message.text())) errors.push(message.text());
        });
        await paint(page, theme);
        const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
        expect(response?.ok(), url).toBeTruthy();
        await expect(page.locator('h1').first()).toBeVisible();
        const surfaces = await page.evaluate(() => {
          const pick = (selector) => {
            const el = document.querySelector(selector);
            if (!el) return null;
            return getComputedStyle(el).backgroundColor;
          };
          return {
            body: pick('body'),
            header: pick('.topbar, .trust-top, header'),
            main: pick('main'),
            card: pick('.card, .repo-tile, .prose, article'),
            scheme: getComputedStyle(document.documentElement).colorScheme,
          };
        });
        expect(surfaces.scheme).toBe('light');
        for (const [name, color] of Object.entries(surfaces)) {
          if (name === 'scheme' || !color) continue;
          expect(luminance(color), `${name} ${color}`).toBeGreaterThan(0.85);
        }
        const serious = await new AxeBuilder({ page }).analyze();
        const bad = serious.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
        expect(bad, bad.map((item) => `${item.id}: ${item.help}`).join('\n')).toEqual([]);
        expect(errors, errors.join('\n')).toEqual([]);
        if (theme === 'meadow') {
          const width = info.project.name === 'phone' ? '390' : '1440';
          const label = url === '/' ? 'home' : url.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
          await page.screenshot({ path: path.join(shots, `${label}-${theme}-${width}.png`), fullPage: false });
        }
      });
    }
  }

  test('home search, dock, and garden stay within the light shell', async ({ page }) => {
    await paint(page, 'meadow');
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Control+k');
    await expect(page.locator('#palette')).toBeVisible();
    await page.locator('#palette-input').fill('SIP');
    await expect(page.locator('#palette-list [role="option"]').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#palette')).toBeHidden();
    const garden = await page.request.get('/assets/js/garden.js');
    expect(garden.ok()).toBeTruthy();
    const bytes = (await garden.body()).length;
    expect(bytes).toBeLessThanOrEqual(30 * 1024);
    const html = await page.content();
    expect(html).not.toContain('three.module');
    expect(html).not.toContain('THREE.');
  });

  test('internal links resolve', async ({ page, request }) => {
    const seen = new Set();
    const bad = [];
    for (const url of pages) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const hrefs = await page.locator('a[href]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
      for (const href of hrefs) {
        if (!href || href.startsWith('#') || href.startsWith('mailto:')) {
          if (href === '#' || href === '') bad.push(`${url} empty ${href}`);
          continue;
        }
        const target = new URL(href, 'http://127.0.0.1:4173');
        if (target.origin !== 'http://127.0.0.1:4173') continue;
        const key = target.pathname;
        if (seen.has(key)) continue;
        seen.add(key);
        const response = await request.get(key);
        if (!response.ok()) bad.push(`${key} ${response.status()} from ${url}`);
      }
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });
});
