import { expect, test } from '@playwright/test';

const VIEWPORTS = [320, 375, 768, 1024, 1440] as const;

test.describe('001-minimal-core smoke & accessibility suite', () => {
  test('has zero horizontal overflow across 320px to 1440px and passes recruiter fast-track at 1440x900', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Recruiter Fast-Track above the fold
    const directNav = page.getByRole('navigation', { name: 'Direct profile links' });
    for (const locator of [
      page.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 }),
      page.getByText('Mobile & Full-Stack AI Engineer', { exact: true }),
      page.getByText('open to roles', { exact: true }),
      directNav.getByRole('link', { name: 'Resume' }),
      directNav.getByRole('link', { name: 'GitHub' }),
      directNav.getByRole('link', { name: 'LinkedIn' }),
      directNav.getByRole('link', { name: 'Email' }),
    ]) {
      const box = await locator.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y + box!.height).toBeLessThanOrEqual(900);
    }

    // Zero Weather App & zero placeholder strings
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toLowerCase()).not.toContain('weather app');
    expect(bodyText).not.toContain('[NEED FROM AAKASH:');

    // Stack config invariants
    const stackText = await page.locator('#stack').innerText();
    for (const token of [
      '# stack.conf',
      '[languages]',
      '[clients]',
      '[backend]',
      '[ai]',
      'MCP',
    ]) {
      expect(stackText).toContain(token);
    }
    expect(stackText).not.toContain('# islands > bloat');

    // Zero horizontal overflow across all target viewports + experience 1-col vs 2-col check
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 812 });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow, `Overflow detected at ${width}px`).toBe(false);

      const expRows = page.locator('#experience dl > div');
      const expCount = await expRows.count();
      expect(expCount).toBe(5);
      for (let i = 0; i < expCount; i++) {
        const expDtBox = await expRows.nth(i).locator('dt').boundingBox();
        const expDdBox = await expRows.nth(i).locator('dd').boundingBox();
        expect(expDtBox).not.toBeNull();
        expect(expDdBox).not.toBeNull();
        if (width < 640) {
          expect(expDdBox!.y).toBeGreaterThan(expDtBox!.y);
        } else {
          expect(expDdBox!.x).toBeGreaterThan(expDtBox!.x);
          expect(expDdBox!.height, `Experience row ${i} wrapped at ${width}px`).toBeLessThanOrEqual(28);
        }
      }
    }

    expect(errors).toEqual([]);
  });

  test('toggles paper.css / night.css, persists theme, and survives blocked localStorage', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');

    const toggle = page.locator('[data-theme-toggle]');
    const paperSeg = toggle.locator("[data-theme-segment='paper']");
    const nightSeg = toggle.locator("[data-theme-segment='night']");
    await expect(toggle).toContainText('paper');
    await expect(toggle).toContainText('night');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(paperSeg).toHaveCSS('font-weight', '600');
    await toggle.click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(nightSeg).toHaveCSS('font-weight', '600');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');

    // Simulate privacy mode where localStorage throws
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Blocked', 'SecurityError');
        },
      });
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  });

  test('copies email on click with copied feedback and preserves mailto href', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');

    const emailLink = page.locator('header [data-copy-email]');
    await expect(emailLink).toHaveAttribute('href', 'mailto:aakashdwd07@gmail.com');
    await expect(emailLink).toHaveText('Email');

    await emailLink.click();
    await expect(emailLink).toHaveText('copied ✓');
    await expect(page.locator('header [data-copy-status]')).toContainText('aakashdwd07@gmail.com');
    await expect(emailLink).toHaveText('Email', { timeout: 3000 });
  });

  test('removes modal/easter-egg and serves stripped-back /links page with 5 cards, footer Email, and zero overflow', async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await page.goto('/');
    await expect(page.locator('[data-easter-egg-dialog]')).toHaveCount(0);
    await expect(page.locator('[data-easter-egg-trigger]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /open to roles/i })).toHaveCount(0);
    await expect(page.locator('header').getByRole('link', { name: '/links' })).toHaveCount(0);

    const footerLinksNav = page.locator('footer');
    await expect(footerLinksNav.getByRole('link', { name: 'GitHub' })).toHaveCount(0);
    await expect(footerLinksNav.getByRole('link', { name: 'Email' })).toHaveCount(0);
    await expect(footerLinksNav.getByRole('link', { name: 'back to top', exact: true })).toBeVisible();
    const linksAnchor = footerLinksNav.getByRole('link', { name: '/links' });
    await expect(linksAnchor).toBeVisible();
    await linksAnchor.click();

    await expect(page).toHaveURL(/\/links\/?$/);
    await expect(page.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 })).toBeVisible();

    const backButton = page.locator('header').getByRole('link', { name: '← back to portfolio', exact: true });
    await expect(backButton).toBeVisible();

    const profileNav = page.getByRole('navigation', { name: 'Profile links' });
    const cardLinks = profileNav.locator('a');
    await expect(cardLinks).toHaveCount(5);
    await expect(cardLinks.nth(0)).toContainText('Resume');
    await expect(cardLinks.nth(1)).toContainText('GitHub');
    await expect(cardLinks.nth(2)).toContainText('LinkedIn');
    await expect(cardLinks.nth(3)).toContainText('X (Twitter)');
    await expect(cardLinks.nth(4)).toContainText('LeetCode');

    // No extra sections or swatches on stripped-back /links page
    await expect(page.locator('[data-swatch-token]')).toHaveCount(0);

    // Email sits in header beside name and footer has no links
    await expect(page.locator('footer a')).toHaveCount(0);
    const linksHeaderEmail = page.locator('header [data-copy-email]');
    await expect(linksHeaderEmail).toHaveAttribute('href', 'mailto:aakashdwd07@gmail.com');
    await linksHeaderEmail.click();
    await expect(linksHeaderEmail.locator('[data-copy-label]')).toHaveText('copied ✓');
    await expect(linksHeaderEmail.locator('[data-copy-label]')).toHaveText('Email', {
      timeout: 3000,
    });

    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');

    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `/links overflow detected at ${width}px`).toBe(false);
    }

    // Back button returns cleanly to /
    await backButton.click();
    await expect(page).toHaveURL(/\/$/);

    expect(errors).toEqual([]);
  });

  test('remains completely readable with JavaScript disabled and serves /links, /404, and sitemap', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 })).toBeVisible();
    await expect(page.getByText('// work')).toBeVisible();
    await expect(page.getByText('// experience')).toBeVisible();
    await expect(page.getByText('// stack')).toBeVisible();
    await expect(page.getByText('// contact')).toBeVisible();
    await expect(page.locator('#contact noscript')).toHaveCount(1);
    await expect(page.locator('footer').getByRole('link', { name: '/links' })).toBeVisible();
    await expect(page.locator('footer').getByRole('link', { name: 'back to top', exact: true })).toBeVisible();

    await page.goto('/links');
    await expect(page.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Profile links' }).locator('a')).toHaveCount(
      5
    );
    await expect(page.locator('footer a')).toHaveCount(0);
    await expect(page.locator('header [data-copy-email]')).toHaveAttribute(
      'href',
      'mailto:aakashdwd07@gmail.com'
    );

    const sitemapRes = await page.request.get('/sitemap-0.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText.toLowerCase()).not.toContain('weather');

    await context.close();
  });

  test('renders // 04. contact with EmailJS fields, honeypot guard, responsive stacking, and clean fallback', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    const contact = page.locator('#contact');
    await expect(contact.getByText('// contact')).toBeVisible();
    await expect(page.locator('#contact-status')).toHaveText('');
    await expect(contact.locator("input[name='from_name']")).toHaveAttribute('required', '');
    await expect(contact.locator("input[name='email_id']")).toHaveAttribute('required', '');
    await expect(contact.locator("textarea[name='message']")).toHaveAttribute('required', '');
    await expect(contact.locator("input[name='company_website']")).toHaveAttribute('tabindex', '-1');

    // Responsive 1-col on mobile (< 640px) vs 2-col on sm+
    await page.setViewportSize({ width: 375, height: 812 });
    const nameMobile = await page.locator('#contact-name').boundingBox();
    const emailMobile = await page.locator('#contact-email').boundingBox();
    expect(emailMobile!.y).toBeGreaterThan(nameMobile!.y);

    await page.setViewportSize({ width: 768, height: 812 });
    const nameDesktop = await page.locator('#contact-name').boundingBox();
    const emailDesktop = await page.locator('#contact-email').boundingBox();
    expect(emailDesktop!.x).toBeGreaterThan(nameDesktop!.x);

    // Honeypot submission silently resets with success feedback without sending
    await page.locator('#contact-name').fill('Bot');
    await page.locator('#contact-email').fill('bot@example.com');
    await page.locator('#contact-message').fill('Spam message');
    await page.locator('#contact-company').evaluate((el: HTMLInputElement) => {
      el.value = 'https://spam.example';
    });
    await page.locator('#contact-submit').click();
    await expect(page.locator('#contact-status')).toHaveText('✓ message sent');

    // Mock EmailJS failure so smoke tests never send real emails
    await page.route('**/api.emailjs.com/**', (route) => route.abort());

    // Normal submit when EmailJS fails shows clean inline error with mailto: fallback
    await page.locator('#contact-name').fill('Aakash');
    await page.locator('#contact-email').fill('test@example.com');
    await page.locator('#contact-message').fill('Hello from smoke test');
    await page.locator('#contact-submit').click();
    await expect(page.locator('#contact-status')).toContainText('failed to send');
    const fallbackLink = page.locator('#contact-status a');
    await expect(fallbackLink).toHaveAttribute('href', 'mailto:aakashdwd07@gmail.com');
    await fallbackLink.click();
    await expect(fallbackLink).toHaveText('copied ✓');
    await expect(fallbackLink).toHaveText('email directly', { timeout: 3000 });
  });

  test('renders refactored 404 page safely with path truncation, noindex, and JS-off fallback', async ({
    page,
    browser,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/404.html');
    await expect(page).toHaveTitle('404 — Aakash Dwivedy');
    await expect(page.locator("meta[name='robots']")).toHaveAttribute('content', 'noindex');
    await expect(page.getByText('// 404')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Wrong turn.', level: 1 })).toBeVisible();
    await expect(page.locator('#missing-path')).toHaveText('this URL');
    await expect(page.locator('footer').getByRole('link', { name: 'back to top' })).toHaveCount(0);

    // Long path & special chars rendered as plain text with truncation
    const longPath = '/some/very/long/missing/route/' + 'segment-'.repeat(10) + '<script>alert(1)</script>';
    await page.goto(longPath);
    const chip = page.locator('#missing-path');
    const chipText = (await chip.textContent()) ?? '';
    expect(chipText.endsWith('…')).toBe(true);
    expect(await chip.locator('script').count()).toBe(0);

    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `404 overflow detected at ${width}px`).toBe(false);
    }

    // JS-disabled fallback keeps "this URL"
    const context = await browser.newContext({ javaScriptEnabled: false });
    const jsOffPage = await context.newPage();
    await jsOffPage.goto('/does-not-exist');
    await expect(jsOffPage.locator('#missing-path')).toHaveText('this URL');
    await context.close();
  });
});
