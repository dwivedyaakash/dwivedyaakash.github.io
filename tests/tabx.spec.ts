import { expect, test } from '@playwright/test';

test('TabX shows summary on home and full details on /tabx without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const cards = page.locator('#selected-work article');
  await expect(cards.nth(1).getByRole('heading', { name: 'TabX' })).toBeVisible();
  const homeCard = cards.nth(1);
  const homeText = await homeCard.innerText();
  const detailCopy = [
    'Keep your New Tab clean and your bookmarks close.',
    'Make it yours — personalize your New Tab background to match your style.',
    'Search from any tab — click the TabX icon to find a bookmark without leaving your current page.',
    'Bookmark access is optional and requested when you enable bookmark features.',
  ];
  expect(homeText).toContain('A minimal New Tab with a clean interface and bookmark search.');
  await expect(homeCard.locator('.border-l-2')).toHaveCount(0);
  const titleLink = homeCard.getByRole('link', { name: 'TabX' });
  await expect(titleLink).toHaveAttribute('href', '/tabx');
  await expect(titleLink.locator('[aria-hidden="true"]')).toHaveText('↗');
  await expect(titleLink.locator('[aria-hidden="true"]')).toBeVisible();
  for (const copy of detailCopy) expect(homeText).not.toContain(copy);
  await expect(homeCard.getByText('Chrome extension download — unavailable')).toBeVisible();
  await expect(homeCard.getByRole('link', { name: 'Privacy policy' })).toHaveCount(0);
  await expect(homeCard.getByLabel('TabX stack')).toContainText('html');
  await expect(homeCard.getByLabel('TabX stack')).toContainText('indexeddb');
  await expect(homeCard.getByRole('link', { name: /download/i })).toHaveCount(0);
  await homeCard.getByRole('link', { name: 'TabX' }).click();
  await expect(page).toHaveURL(/\/tabx\/?$/);
  const tabxCard = page.locator('article');
  const tabxText = await tabxCard.innerText();
  expect(tabxText).toContain('A minimal New Tab with a clean interface and bookmark search.');
  for (const copy of detailCopy) expect(tabxText).toContain(copy);
  await expect(tabxCard.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/tabx/privacy-policy.html');
  await expect(tabxCard.locator('.border-l-2')).toContainText('Bookmark access is optional and requested when you enable bookmark features.');
  await expect(tabxCard.getByText('Chrome extension download — unavailable')).toBeVisible();
  await expect(tabxCard.getByRole('link', { name: /download/i })).toHaveCount(0);
  await expect(tabxCard.getByLabel('TabX stack')).toContainText('html');
  await expect(tabxCard.getByLabel('TabX stack')).toContainText('chrome extension apis');
  await expect(tabxCard.getByLabel('TabX stack')).toContainText('indexeddb');
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await context.close();
});
