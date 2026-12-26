// Review draft. Run only with independent host network isolation.
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '/opt/homebrew/lib/node_modules/@playwright/test/node_modules/playwright/index.mjs';

const fixture = new URL('./catalog-75.html', import.meta.url).href;
const asset = new URL('../assets/js/labs.js', import.meta.url).href;
const allowed = new Set([fixture, asset]);

async function check(browser) {
  const context = await browser.newContext({
    offline: true, serviceWorkers: 'block', acceptDownloads: false,
  });
  let blocked = 0;
  let errors = 0;
  try {
    context.on('weberror', () => errors++);
    await context.route(/.*/, route => {
      if (allowed.has(route.request().url())) return route.continue();
      blocked++;
      return route.abort('blockedbyclient');
    });
    await context.routeWebSocket(/.*/, socket => {
      blocked++;
      return socket.close();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(fixture);
    await page.waitForFunction(() => /^(PASS|FAIL)/.test(document.querySelector('#report').textContent));
    assert.equal(page.url(), fixture);
    assert.equal(await page.locator('script[src]').evaluate(el => el.src), asset);
    assert.equal(await page.locator('#lab-filters').getAttribute('data-labs-ready'), 'true');
    assert.equal(await page.locator('#report').textContent(), 'PASS · 12 checks');
    assert.equal(await page.locator('#lab-results > article:visible').count(), 75);
  } finally {
    await context.close();
  }
  assert.equal(blocked, 0);
  assert.equal(errors, 0);
}

async function main() {
  const profile = await mkdtemp(join(tmpdir(), 'catalog-75-'));
  try {
    // Supply the pipe and unique profile explicitly because all defaults are omitted.
    const browser = await chromium.launch({
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      headless: true, chromiumSandbox: true, ignoreDefaultArgs: true,
      args: [
        '--headless', '--remote-debugging-pipe', '--no-startup-window',
        '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', '--disable-sync',
      ],
    });
    try {
      await check(browser);
    } finally {
      await browser.close();
    }
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}

main().then(() => console.log('PASS · 12 fixture checks'), () => {
  console.error('FAIL · launch, fixture, isolation checks or cleanup failed');
  process.exitCode = 1;
});
