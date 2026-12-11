/**
 * Optional dynamic Playwright renderer adapter for JS-heavy CSR/SPA sites.
 * Checks dynamically whether Playwright is installed without requiring any
 * runtime dependency in package.json. Never includes evasion/bypass code.
 */

import { DEFAULT_USER_AGENT } from './fetcher.mjs';

/**
 * Check whether Playwright is importable in the current project/environment.
 * @returns {Promise<{ available: boolean, module?: any, hint?: string }>}
 */
export async function checkPlaywrightAvailability() {
  for (const pkg of ['playwright', 'playwright-core']) {
    try {
      const mod = await import(pkg);
      if (mod?.chromium) {
        return { available: true, module: mod };
      }
    } catch {
      // Package not installed — continue checking
    }
  }
  return {
    available: false,
    hint:
      'Optional Playwright renderer requested (--render) but Playwright is not installed. ' +
      'Falling back to pure-Node static HTML extraction. To enable CSR rendering: ' +
      'npm install -D playwright && npx playwright install chromium'
  };
}

/**
 * Render a single URL via headless Chromium when Playwright is installed.
 * @param {string} url
 * @param {{ timeoutMs?: number, userAgent?: string }} [options]
 */
export async function renderWithPlaywright(url, options = {}) {
  const availability = await checkPlaywrightAvailability();
  if (!availability.available) {
    return {
      rendered: false,
      fallback: true,
      hint: availability.hint,
      html: null,
      finalUrl: url,
      cookies: []
    };
  }

  const timeoutMs = options.timeoutMs ?? 15000;
  const userAgent = options.userAgent || DEFAULT_USER_AGENT;
  let browser = null;

  try {
    browser = await availability.module.chromium.launch({ headless: true });
    const context = await browser.newContext({ userAgent });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle', timeout: timeoutMs });
    const html = await page.content();
    const finalUrl = page.url();
    const cookies = await context.cookies();
    return {
      rendered: true,
      fallback: false,
      hint: null,
      html,
      finalUrl,
      cookies: cookies.map((c) => `${c.name}=${c.value}`)
    };
  } catch (err) {
    return {
      rendered: false,
      fallback: true,
      hint: `Playwright render failed cleanly (${err.message}); using static HTML response.`,
      html: null,
      finalUrl: url,
      cookies: []
    };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
