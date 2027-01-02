import { expect, test } from '@playwright/test';

const INSTALL_URL =
  'https://chromewebstore.google.com/detail/tabx/mjchkgpommfgjmjccnpnpjkfihahldlj';

test('work cards preserve project order, equal desktop heights, aligned stack rows, and reflow cleanly', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const cards = page.locator('#selected-work article');
  await expect(cards).toHaveCount(2);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Aakash Dwivedy'
  );
  await expect(cards.getByRole('heading', { level: 3 })).toHaveCount(2);
  const mindStack = cards.first();
  const tabx = cards.nth(1);
  await expect(
    mindStack.getByRole('heading', { name: 'MindStackAI', exact: true })
  ).toBeVisible();
  await expect(
    tabx.getByRole('heading', { name: 'TabX', exact: true })
  ).toBeVisible();
  await expect(mindStack.getByText('Android · AI · RAG')).toBeVisible();
  await expect(tabx.getByText('Web · Chrome extension')).toBeVisible();
  await expect(
    mindStack.getByRole('link', { name: 'MindStackAI' })
  ).toHaveAttribute('href', 'https://github.com/dwivedyaakash/MindStackAI');
  await expect(
    mindStack.getByLabel('MindStackAI stack').locator('li')
  ).toHaveText(['Kotlin', 'Jetpack Compose', 'RoomDB', 'Gemini API']);
  await expect(
    mindStack.getByText(/trading cross-device sync for simplicity/)
  ).toHaveCount(0);
  await expect(mindStack.locator('.border-l-2')).toHaveCount(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  const firstDesktop = (await mindStack.boundingBox())!;
  const secondDesktop = (await tabx.boundingBox())!;
  expect(secondDesktop.y).toBe(firstDesktop.y);
  expect(secondDesktop.x).toBeGreaterThan(
    firstDesktop.x + firstDesktop.width
  );
  expect(
    Math.abs(firstDesktop.height - secondDesktop.height)
  ).toBeLessThanOrEqual(1);

  const firstStack = (await mindStack
    .getByLabel('MindStackAI stack')
    .boundingBox())!;
  const secondStack = (await tabx
    .getByLabel('TabX stack')
    .boundingBox())!;
  expect(
    Math.abs(
      firstStack.y +
        firstStack.height -
        (secondStack.y + secondStack.height)
    )
  ).toBeLessThanOrEqual(2);

  await page.setViewportSize({ width: 375, height: 812 });
  const firstMobile = (await mindStack.boundingBox())!;
  const secondMobile = (await tabx.boundingBox())!;
  expect(secondMobile.x).toBe(firstMobile.x);
  expect(secondMobile.y).toBeGreaterThan(firstMobile.y + firstMobile.height);
});

test('TabX shows compact home card and full details on /tabx with Chrome Web Store link without JavaScript', async ({
  browser,
}) => {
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
  expect(homeText).toContain(
    'A minimal New Tab with a clean interface and bookmark search.'
  );
  await expect(homeCard.locator('.border-l-2')).toHaveCount(0);
  const titleLink = homeCard.getByRole('link', { name: 'TabX', exact: true });
  await expect(titleLink).toHaveAttribute('href', '/tabx');
  await expect(titleLink.locator('[aria-hidden="true"]')).toHaveText('↗');
  await expect(titleLink.locator('[aria-hidden="true"]')).toBeVisible();
  for (const copy of detailCopy) expect(homeText).not.toContain(copy);
  await expect(
    homeCard.getByText('Chrome extension download — unavailable')
  ).toHaveCount(0);
  await expect(homeCard.getByRole('link', { name: 'Privacy policy' })).toHaveCount(
    0
  );
  await expect(homeCard.getByLabel('TabX stack').locator('li')).toHaveText([
    'HTML',
    'CSS',
    'JavaScript',
    'Extension APIs',
    'IndexedDB',
  ]);
  const homeInstall = homeCard.getByRole('link', {
    name: 'Install TabX from the Chrome Web Store',
  });
  await expect(homeInstall).toHaveAttribute('href', INSTALL_URL);
  await expect(homeInstall).toHaveAttribute('target', '_blank');
  await expect(homeInstall).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(homeInstall).toHaveAttribute(
    'title',
    'Install TabX from the Chrome Web Store'
  );
  await expect(homeInstall.locator('svg')).toHaveCount(1);
  await homeInstall.focus();
  await expect(homeInstall).toBeFocused();
  await expect(homeInstall).toHaveCSS('outline-style', 'solid');
  await expect(
    homeCard.getByLabel('TabX stack').getByRole('link')
  ).toHaveCount(0);

  await homeCard.getByRole('link', { name: 'TabX', exact: true }).click();
  await expect(page).toHaveURL(/\/tabx\/?$/);
  const tabxCard = page.locator('article');
  await expect(
    page.getByRole('heading', { name: 'TabX', exact: true })
  ).toHaveCount(1);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(
    tabxCard.getByRole('heading', { name: 'TabX', level: 1 })
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'TabX' })).toContainText(
    'TabX'
  );
  const tabxText = await tabxCard.innerText();
  expect(tabxText).toContain(
    'A minimal New Tab with a clean interface and bookmark search.'
  );
  for (const copy of detailCopy) expect(tabxText).toContain(copy);
  await expect(
    tabxCard.getByRole('link', { name: 'Privacy policy' })
  ).toHaveAttribute('href', '/tabx/privacy-policy.html');
  await expect(tabxCard.locator('.border-l-2')).toContainText(
    'Bookmark access is optional and requested when you enable bookmark features.'
  );
  await expect(
    tabxCard.getByText('Chrome extension download — unavailable')
  ).toHaveCount(0);
  const detailInstall = tabxCard.getByRole('link', {
    name: 'Install TabX from the Chrome Web Store',
  });
  await expect(detailInstall).toHaveAttribute('href', INSTALL_URL);
  await expect(detailInstall).toHaveAttribute('target', '_blank');
  await expect(detailInstall).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(detailInstall).toHaveAttribute(
    'title',
    'Install TabX from the Chrome Web Store'
  );
  await expect(detailInstall.locator('svg')).toHaveCount(1);
  await expect(tabxCard.getByLabel('TabX stack').locator('li')).toHaveText([
    'HTML',
    'CSS',
    'JavaScript',
    'Extension APIs',
    'IndexedDB',
  ]);

  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    ).toBe(true);
  }
  const privacyLink = tabxCard.getByRole('link', { name: 'Privacy policy' });
  const stackList = tabxCard.getByLabel('TabX stack');
  await page.setViewportSize({ width: 1440, height: 812 });
  const wideStack = (await stackList.boundingBox())!;
  const widePrivacy = (await privacyLink.boundingBox())!;
  expect(widePrivacy.x).toBeGreaterThan(wideStack.x + wideStack.width);
  await page.setViewportSize({ width: 320, height: 812 });
  const narrowStack = (await stackList.boundingBox())!;
  const narrowPrivacy = (await privacyLink.boundingBox())!;
  expect(narrowPrivacy.y).toBeGreaterThan(narrowStack.y + narrowStack.height - 1);
  await context.close();
});
