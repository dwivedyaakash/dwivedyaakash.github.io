import { expect, test } from '@playwright/test';

test('TabX privacy policy is available and readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/tabx');
  const link = page.getByRole('link', { name: 'Privacy policy' });
  await expect(link).toHaveAttribute('href', '/tabx/privacy-policy.html');
  await link.click();
  await expect(page).toHaveURL(/\/tabx\/privacy-policy\.html$/);
  await expect(page.getByRole('heading', { level: 1, name: 'TabX privacy policy' })).toBeVisible();
  for (const name of ['Data handled locally by TabX', 'Data sharing and Chrome synchronization', 'Permissions', 'Deleting your data']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Chrome Web Store User Data Policy' })).toHaveAttribute('href', 'https://developer.chrome.com/docs/webstore/program-policies/policies');
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await context.close();
});


test('sitemap lists the exact working TabX privacy policy URL', async ({ request }) => {
  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain('<loc>https://dwivedyaakash.github.io/tabx/privacy-policy.html</loc>');
  expect(xml).not.toContain('<loc>https://dwivedyaakash.github.io/tabx/privacy-policy.html/</loc>');
  for (const path of ['/', '/links/', '/tabx/', '/tabx/privacy-policy.html']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
