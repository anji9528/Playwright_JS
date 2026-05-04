/**
 * ═══════════════════════════════════════════════════════════════
 *  BASE HOOKS — Centralized Setup & Teardown
 * ═══════════════════════════════════════════════════════════════
 *
 *  This module provides automatic, thread-safe hooks that run
 *  around every test via Playwright's fixture system:
 *
 *  ✅ Auto-screenshot on failure — named: {testName}_{browser}_{timestamp}.png
 *  ✅ Console error capture — attaches browser console errors to report
 *  ✅ Test timing — logs execution duration per test
 *  ✅ Clean teardown — ensures browser state is cleaned up
 *
 *  Thread-safety: Each Playwright worker gets its own BrowserContext
 *  and Page, so no shared state exists between parallel workers.
 *
 *  Usage:
 *    const { test, expect } = require('../hooks/baseHooks');
 *    // Now every test automatically gets screenshot-on-failure,
 *    // console capture, and timing — no extra code needed.
 * ═══════════════════════════════════════════════════════════════
 */

const base = require('@playwright/test');
const path = require('path');

const test = base.test.extend({
  // ── Auto-attach screenshot on failure ──
  // This fixture wraps every test. On failure, it captures a screenshot
  // with a descriptive filename and attaches it to the test report.
  page: async ({ page, browserName }, use, testInfo) => {
    const consoleErrors = [];

    // Capture browser console errors during test execution
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Track test start time
    const startTime = Date.now();

    // ── Run the actual test ──
    await use(page);

    // ── Post-test: Teardown & failure handling ──
    const duration = Date.now() - startTime;

    // Attach console errors if any were captured
    if (consoleErrors.length > 0) {
      await testInfo.attach('browser-console-errors', {
        body: consoleErrors.join('\n'),
        contentType: 'text/plain',
      });
    }

    // On failure: capture descriptive screenshot
    if (testInfo.status !== testInfo.expectedStatus) {
      const sanitizedName = testInfo.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 80);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const screenshotName = `${sanitizedName}_${browserName}_${timestamp}`;

      const screenshot = await page.screenshot({ fullPage: true });

      await testInfo.attach(screenshotName, {
        body: screenshot,
        contentType: 'image/png',
      });

      console.log(`❌ FAILED: "${testInfo.title}" on ${browserName} (${duration}ms)`);
    } else {
      console.log(`✅ PASSED: "${testInfo.title}" on ${browserName} (${duration}ms)`);
    }
  },
});

module.exports = { test, expect: base.expect };
