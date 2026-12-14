// SPDX-FileCopyrightText: 2026 Michael Resch
// SPDX-License-Identifier: EUPL-1.2
//
// Browser tests for index.html. Run: npm ci && npx playwright install chromium && npm test
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  timeout: 30000,
  expect: { timeout: 5000 },
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:8899',
    browserName: 'chromium',
    locale: 'de-DE',
    viewport: { width: 1280, height: 1000 },
  },
  webServer: {
    command: 'python3 -m http.server 8899 --bind 127.0.0.1',
    url: 'http://127.0.0.1:8899/',
    reuseExistingServer: !process.env.CI,
    timeout: 15000,
  },
});
