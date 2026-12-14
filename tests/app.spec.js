// SPDX-FileCopyrightText: 2026 Michael Resch
// SPDX-License-Identifier: EUPL-1.2
//
// End-to-end checks for the single-file app: EXIF reading, caption rendering, downloads,
// language, theme and the update check (project standard, section 4).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const fixture = path.join(__dirname, 'fixtures', 'sample.jpg');
const fixtureBuffer = fs.readFileSync(fixture);

// The default update check answer is an older release: no hint, no network, no console error.
function olderRelease() {
  return {
    status: 200,
    contentType: 'application/vnd.github+json',
    body: JSON.stringify({ tag_name: 'v0.0.1', html_url: 'https://github.com/reschcloud/exif-stempel/releases/tag/v0.0.1' }),
  };
}

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', route => route.fulfill(olderRelease()));
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('shows the installed version and follows the browser language', async ({ page }) => {
  await expect(page.locator('#appVersion')).toHaveText('1.0.1');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('legend').first()).toHaveText('Angaben im Bild');
  await expect(page.getByRole('combobox', { name: 'Stil' })).toHaveCount(1);
});

test('reads EXIF data and formats German values', async ({ page }) => {
  await page.locator('#file').setInputFiles(fixture);
  await expect(page.locator('.card')).toHaveCount(1);
  await expect(page.locator('.card .name')).toHaveText('sample.jpg');
  const info = page.locator('.card .info');
  await expect(info).toContainText('Fujifilm');
  await expect(info).toContainText('X-T30');
  await expect(info).toContainText('f/2,8');
  await expect(info).toContainText('1/250 s');
  await expect(info).toContainText('ISO 400');
  await expect(info).toContainText('12.09.2026 18:42');
  await expect(info).toContainText('48,2082° N, 16,3738° O');
  await expect(page.locator('.card canvas')).toHaveCount(1);
});

test('switches language and theme and persists both', async ({ page }) => {
  await page.selectOption('#language', 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('legend').first()).toHaveText('Shown in the image');
  await expect(page.locator('.site-footer a').first()).toHaveText('Legal notice');
  await expect(page.getByRole('combobox', { name: 'Style' })).toHaveCount(1);
  await expect(page.getByRole('group', { name: 'Position' })).toHaveCount(1);

  await page.selectOption('#theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#language')).toHaveValue('en');
  await expect(page.locator('#theme')).toHaveValue('dark');

  await page.selectOption('#theme', 'auto');
  await expect(page.locator('#theme')).toHaveValue('auto');
  await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/);
});

test('re-renders values when the language changes', async ({ page }) => {
  await page.locator('#file').setInputFiles(fixture);
  const info = page.locator('.card .info');
  await expect(info).toContainText('12.09.2026 18:42');
  await expect(info).toContainText('16,3738° O');

  await page.selectOption('#language', 'en');
  await expect(info).toContainText('12/09/2026 18:42');
  await expect(info).toContainText('16.3738° E');
  await expect(info).toContainText('f/2.8');
  await expect(page.locator('.card .acts [data-a="save"]')).toHaveText('Download');
});

test('exports a single JPEG', async ({ page }) => {
  await page.locator('#file').setInputFiles(fixture);
  await expect(page.locator('.card canvas')).toHaveCount(1);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('.card .acts [data-a="save"]').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('sample_exif.jpg');
  const file = await download.path();
  expect(fs.statSync(file).size).toBeGreaterThan(1000);
});

test('exports several photos as one ZIP', async ({ page }) => {
  await page.locator('#file').setInputFiles([
    { name: 'one.jpg', mimeType: 'image/jpeg', buffer: fixtureBuffer },
    { name: 'two.jpg', mimeType: 'image/jpeg', buffer: fixtureBuffer },
  ]);
  await expect(page.locator('.card')).toHaveCount(2);
  await expect(page.locator('#count')).toHaveText('2 Fotos');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#saveAll').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('exif-stempel.zip');
  const file = await download.path();
  const data = fs.readFileSync(file);
  expect(data.subarray(0, 2).toString()).toBe('PK');
});

test('sends no requests except the update check', async ({ page }) => {
  const requests = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.hostname !== '127.0.0.1' && url.hostname !== 'api.github.com') requests.push(request.url());
  });
  await page.reload();
  await page.locator('#file').setInputFiles(fixture);
  await expect(page.locator('.card canvas')).toHaveCount(1);
  expect(requests).toEqual([]);
});

test('shows, dismisses and re-shows the update hint per version', async ({ page }) => {
  await page.unroute('https://api.github.com/**');
  await page.route('https://api.github.com/**', route => route.fulfill({
    status: 200,
    contentType: 'application/vnd.github+json',
    body: JSON.stringify({
      tag_name: 'v9.9.9',
      html_url: 'https://github.com/reschcloud/exif-stempel/releases/tag/v9.9.9',
    }),
  }));
  await page.evaluate(() => localStorage.removeItem('exif-stempel.update'));
  await page.reload();
  await expect(page.locator('#updateHint')).toBeVisible();
  await expect(page.locator('#updateVersion')).toHaveText('9.9.9');
  await expect(page.locator('#updateLink')).toHaveAttribute('href', /\/releases\/tag\/v9\.9\.9$/);

  await page.locator('#updateDismiss').click();
  await expect(page.locator('#updateHint')).toBeHidden();
  await page.reload();
  await expect(page.locator('#updateHint')).toBeHidden();

  // The next release is a new version, so the hint comes back.
  await page.unroute('https://api.github.com/**');
  await page.route('https://api.github.com/**', route => route.fulfill({
    status: 200,
    contentType: 'application/vnd.github+json',
    body: JSON.stringify({
      tag_name: 'v9.9.10',
      html_url: 'https://github.com/reschcloud/exif-stempel/releases/tag/v9.9.10',
    }),
  }));
  await page.evaluate(() => localStorage.removeItem('exif-stempel.update'));
  await page.reload();
  await expect(page.locator('#updateHint')).toBeVisible();
  await expect(page.locator('#updateVersion')).toHaveText('9.9.10');
});

test('the update check can be switched off', async ({ page }) => {
  let apiRequests = 0;
  await page.unroute('https://api.github.com/**');
  await page.route('https://api.github.com/**', route => { apiRequests++; route.fulfill(olderRelease()); });
  await page.evaluate(() => localStorage.setItem('exif-stempel.update.enabled', 'false'));
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#updateEnabled')).not.toBeChecked();
  await page.locator('#file').setInputFiles(fixture);
  await expect(page.locator('.card')).toHaveCount(1);
  expect(apiRequests).toBe(0);
});

test('logs no console errors while importing and exporting', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.locator('#file').setInputFiles(fixture);
  await expect(page.locator('.card canvas')).toHaveCount(1);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('.card .acts [data-a="save"]').click();
  await downloadPromise;
  expect(errors).toEqual([]);
});
