import { expect, test } from '@playwright/test';

const VIEWPORTS = [320, 375, 390, 768, 1024, 1280, 1440, 1920] as const;

test('renders full-width minimal activity cards across viewports, themes, reduced motion, and without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4322/');

  const activity = page.locator('#activity');
  await expect(
    activity.getByRole('heading', { name: '// activity' })
  ).toBeVisible();

  const github = activity.getByRole('article', { name: 'GitHub' });
  const githubLink = github.getByRole('link', { name: 'GitHub' });
  await expect(githubLink).toHaveAttribute(
    'href',
    'https://github.com/dwivedyaakash'
  );
  await expect(githubLink).toHaveAttribute('target', '_blank');
  await expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(github.getByText('11 contributions · past year')).toBeVisible();
  await expect(github.getByText('Stale data.')).toBeVisible();
  await expect(github.getByText('Last 12 months')).toHaveCount(0);
  await expect(github.locator('details')).toHaveCount(0);
  await expect(github.locator('time')).toHaveAttribute(
    'datetime',
    '2024-03-01T12:00:00.000Z'
  );

  // Screen-reader-only summary and daily data remain in the DOM without JS
  await expect(github).toContainText('Period: Mar 2, 2023 – Mar 1, 2024 UTC.');
  await expect(github).toContainText('Feb 29, 2024: 7 contributions');
  await expect(github).toContainText('Mar 1, 2024: data unavailable');

  await expect(github.locator('svg rect')).toHaveCount(366);
  for (const label of ['Mon', 'Wed', 'Fri']) {
    await expect(github.locator('svg text').getByText(label)).toBeVisible();
  }
  for (const label of ['Sun', 'Tue', 'Thu', 'Sat']) {
    await expect(github.locator('svg text').getByText(label)).toHaveCount(0);
  }
  await expect(github.locator('svg text').getByText('Feb')).toBeAttached();

  const leetcode = activity.getByRole('article', { name: 'LeetCode' });
  const leetcodeLink = leetcode.getByRole('link', { name: 'LeetCode' });
  await expect(leetcodeLink).toHaveAttribute(
    'href',
    'https://leetcode.com/u/dwivedyaakash/'
  );
  await expect(leetcodeLink).toHaveAttribute('target', '_blank');
  await expect(leetcodeLink).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(leetcode.getByText('7 solved (unique problems) · all time')).toBeVisible();
  await expect(
    leetcode.getByText('No submissions in this period.')
  ).toBeVisible();
  await expect(leetcode.locator('details')).toHaveCount(0);

  // Keyboard focusability on profile links and scroll region
  await githubLink.focus();
  await expect(githubLink).toBeFocused();
  await leetcodeLink.focus();
  await expect(leetcodeLink).toBeFocused();

  // Responsive, square-cell, and full-width alignment checks
  const scroll = github.getByRole('region', { name: /scroll horizontally/ });
  const svg = scroll.locator('svg');
  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(width);

    if (width >= 768) {
      const scrollBox = (await scroll.boundingBox())!;
      const svgBox = (await svg.boundingBox())!;
      expect(Math.abs(svgBox.width - scrollBox.width)).toBeLessThanOrEqual(1);
      expect(await scroll.evaluate((el) => el.scrollWidth)).toBe(
        await scroll.evaluate((el) => el.clientWidth)
      );
    }
  }

  // Narrow mobile uses contained horizontal scroll
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
    true
  );

  // Cells remain square on desktop
  await page.setViewportSize({ width: 1440, height: 900 });
  const cellBox = (await github.locator('svg rect').first().boundingBox())!;
  expect(Math.abs(cellBox.width - cellBox.height)).toBeLessThanOrEqual(0.5);

  // Reduced motion keeps cards visible and intact
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(github).toBeVisible();
  await expect(leetcode).toBeVisible();

  await expect(
    page
      .getByRole('navigation', { name: 'Direct profile links' })
      .getByRole('link', { name: 'GitHub', exact: true })
  ).toHaveAttribute('href', 'https://github.com/dwivedyaakash');
  await expect(
    page
      .getByRole('navigation', { name: 'Direct profile links' })
      .getByRole('link', { name: 'LeetCode — 7 problems solved' })
  ).toHaveAttribute('href', 'https://leetcode.com/u/dwivedyaakash/');

  await context.close();
});
