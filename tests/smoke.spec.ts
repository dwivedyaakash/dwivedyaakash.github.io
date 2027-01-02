import { expect, test } from '@playwright/test';
import { siteConfig } from '../apps/web/src/config/site';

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
      page.getByText('Android roots, full-stack habits, applied AI on top.', { exact: true }),
      directNav.getByRole('link', { name: 'Resume' }),
      directNav.getByRole('link', { name: 'GitHub' }),
      directNav.getByRole('link', { name: 'LinkedIn' }),
      directNav.getByRole('link', { name: 'LeetCode' }),
      directNav.getByRole('link', { name: 'X (Twitter)' }),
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
        }
      }
    }

    expect(errors).toEqual([]);
  });

  test('preserves the experience timeline and stack configuration without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 812 } });
    const page = await context.newPage();
    await page.goto('/');
    const experience = page.locator('#experience');
    const stack = page.getByRole('figure', { name: 'stack.conf' });

    await expect(experience.getByRole('heading', { name: 'NxtGenAI' })).toBeVisible();
    for (const text of ['Senior Android Developer', 'Bangalore, India', 'Aug 2023 – Apr 2026']) {
      await expect(experience.getByText(text, { exact: true })).toBeVisible();
    }
    await expect(experience.locator('dt')).toHaveText(['M', 'SpeedCloud', 'MChat', 'CUP App', 'MYn']);
    await expect(experience.locator('dd')).toHaveText([
      'Open-source sovereign agentic AI, prompt & voice workflows.',
      'Cloud management in Compose with 4-level RBAC.',
      'Enterprise Mattermost client, custom builds & iOS/Android rollout.',
      'Backup & security (Palo Alto, Veeam) with offline RoomDB.',
      'PIN auth, mail, ride hailing & Firebase Analytics.',
    ]);
    await expect(experience.locator('dl')).toHaveCSS('border-top-width', '0px');
    await expect(experience.locator('dl svg')).toHaveCount(5);

    await expect(stack.locator('figcaption')).toHaveText('stack.conf');
    for (const text of [
      '# stack.conf', '[languages]', 'Kotlin', 'TypeScript/JavaScript', 'Python', 'Java',
      '[clients]', 'Android', 'iOS', 'React Native', 'Expo', 'React', 'Astro', 'Tailwind CSS',
      '[backend]', 'Spring Boot', 'Node.js', 'Express', 'MongoDB',
      '[ai]', 'RAG', 'Tool Calling', 'MCP',
    ]) {
      await expect(stack.locator('code')).toContainText(text);
    }
    expect(await stack.evaluate((element) => element.scrollWidth <= element.clientWidth + 2)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await context.close();
  });

  test('keeps the minimal profile sidebar sticky on desktop, stacks it on mobile, and preserves section anchors', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const profile = page.locator('.dashboard-profile');
    const main = page.locator('#main-content');
    const profileBox = (await profile.boundingBox())!;
    const mainBox = (await main.boundingBox())!;
    expect(profileBox.width).toBeGreaterThanOrEqual(280);
    expect(profileBox.width).toBeLessThanOrEqual(320);
    expect(mainBox.x).toBeGreaterThan(profileBox.x + profileBox.width);
    await expect(profile).toHaveCSS('position', 'sticky');
    const initialY = (await profile.boundingBox())!.y;
    const maxScroll = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    );
    for (const scrollY of [Math.round(maxScroll / 2), maxScroll, 0]) {
      await page.evaluate((y) => window.scrollTo(0, y), scrollY);
      const currentY = (await profile.boundingBox())!.y;
      expect(Math.abs(currentY - initialY)).toBeLessThanOrEqual(1);
    }
    await expect(page.getByText('open to roles')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Portfolio sections' })).toHaveCount(0);
    const portrait = profile.getByRole('img', {
      name: 'Illustrated portrait of Aakash Dwivedy',
    });
    await expect(portrait).toBeVisible();
    const portraitBox = (await portrait.boundingBox())!;
    expect(Math.abs(portraitBox.width - portraitBox.height)).toBeLessThanOrEqual(1);
    const headingBox = (await profile.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 }).boundingBox())!;
    expect(portraitBox.y + portraitBox.height).toBeLessThan(headingBox.y);
    await expect(
      profile.locator('blockquote')
    ).toHaveText('I like turning ideas into useful, well-crafted software.');
    await expect(profile.locator('.sidebar-signature')).toContainText(
      'building thoughtful software'
    );
    const signatureCursor = profile.locator('.sidebar-cursor');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(signatureCursor).toHaveCSS('animation-name', 'cursor-blink');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(signatureCursor).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

    for (const id of ['selected-work', 'activity', 'experience', 'stack', 'contact']) {
      await expect(main.locator(`#${id}`)).toBeVisible();
    }
    await page.goto('/#activity');
    await expect(page).toHaveURL(/#activity$/);
    await expect(profile).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.setViewportSize({ width: 1440, height: 500 });
    await expect(profile).toHaveCSS('position', 'static');
    for (const width of [320, 375, 390]) {
      await page.setViewportSize({ width, height: 812 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const mobilePortrait = (await portrait.boundingBox())!;
      const mobileHeading = (await profile.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 }).boundingBox())!;
      expect(mobileHeading.x).toBeGreaterThan(mobilePortrait.x + mobilePortrait.width);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(profile).toHaveCSS('position', 'static');
    const mobileProfile = (await profile.boundingBox())!;
    const mobileMain = (await main.boundingBox())!;
    expect(mobileMain.y).toBeGreaterThan(mobileProfile.y + mobileProfile.height);
    expect(mobileMain.x).toBe(mobileProfile.x);
  });

  test('renders permanently in the dark night theme and ignores saved or system light preferences', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => {
      try {
        window.localStorage.setItem('theme', 'paper');
      } catch {}
    });

    for (const path of ['/', '/tabx/', '/tabx/privacy-policy.html', '/404.html']) {
      await page.goto(path);
      await expect(page.locator('[data-theme-toggle]')).toHaveCount(0);
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
      await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(22, 24, 29)');
    }
  });

  test('console greeting omits the retired links route', async ({ page }) => {
    const greeting = page.waitForEvent('console', {
      predicate: (message) => message.text().includes('Resume:'),
    });
    await page.goto('/');
    const text = (await greeting).text();
    expect(text).toContain('GitHub:');
    expect(text).toContain('Resume:');
    expect(text).not.toMatch(/\/links\b/);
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
    await expect(emailLink).toHaveText('Email copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(siteConfig.links.email.slice(7));
    await expect(page.locator('header [data-copy-status]')).toContainText('aakashdwd07@gmail.com');
    await expect(emailLink).toHaveText('Email', { timeout: 3000 });
  });

  for (const failure of ['missing', 'rejected'] as const) {
    test(`profile email exposes a selectable fallback when clipboard is ${failure}`, async ({ page }) => {
      await page.addInitScript((mode) => {
        Object.defineProperty(navigator, 'clipboard', {
          value: mode === 'missing' ? undefined : {
            writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
          },
        });
      }, failure);
      await page.goto('/');
      const nav = page.getByRole('navigation', { name: 'Direct profile links' });
      await nav.getByRole('link', { name: 'Email', exact: true }).click();
      await expect(nav.getByRole('status')).toContainText('Clipboard unavailable');
      const address = nav.getByRole('link', { name: siteConfig.links.email.slice(7), exact: true });
      await expect(address).toBeVisible();
      await expect(address).toHaveAttribute('href', siteConfig.links.email);
      await expect(page).toHaveURL(/\/$/);
    });
  }

  test('arranges profile links in two rows and aligns the contact form', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Direct profile links' });
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });

      const resume = nav.getByRole('link', { name: 'Resume', exact: true });
      const email = nav.getByRole('link', { name: 'Email', exact: true });
      expect((await resume.boundingBox())!.y).toBe((await email.boundingBox())!.y);
      const social = nav.getByRole('link', { name: /^(GitHub|LinkedIn|X \(Twitter\)|LeetCode)/ });
      await expect(social).toHaveCount(4);
      const boxes = await Promise.all((await social.all()).map((link) => link.boundingBox()));
      expect(new Set(boxes.map((box) => box!.y)).size).toBe(1);
      expect(boxes[0]!.y).toBeGreaterThan((await resume.boundingBox())!.y);
      await email.focus();
      await page.keyboard.press('Tab');
      await expect(social.first()).toBeFocused();
      await expect(social.first()).toHaveCSS('outline-style', 'solid');

      const form = page.locator('#contact-form');
      const work = page.locator('#selected-work');
      const formBox = (await form.boundingBox())!;
      const workBox = (await work.boundingBox())!;
      expect(formBox.x).toBeCloseTo(workBox.x);
      expect(formBox.width).toBeCloseTo(workBox.width);
      await expect(work).toHaveCSS('border-top-width', '0px');
      await expect(page.locator('footer')).toHaveCSS('border-top-width', '1px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      const fields = [page.getByLabel('Name', { exact: true }), page.getByLabel('Email', { exact: true }), page.getByLabel('Message', { exact: true })];
      await email.focus();
      const border = await fields[0]!.evaluate((input) => getComputedStyle(input).borderTopColor);
      for (const field of fields) {
        await expect(field).toHaveCSS('border-top-width', '1px');
        await expect(field).toHaveCSS('border-top-color', border);
      }
      await fields[0]!.focus();
      await expect(fields[0]!).toHaveCSS('outline-style', 'solid');
      expect(await fields[0]!.evaluate((input) => getComputedStyle(input).borderTopColor)).not.toBe(border);
    }
  });

  test('footers blink only when reduced motion is not requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const path of ['/', '/tabx/', '/tabx/privacy-policy.html', '/404.html']) {
      await page.goto(path);
      const cursor = page.locator('footer .cursor-block');
      await expect(cursor).toHaveAttribute('aria-hidden', 'true');
      await expect(cursor).toHaveCSS('animation-name', 'cursor-blink');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(cursor).toHaveCSS('animation-name', 'none');
      await expect(cursor).toHaveCSS('opacity', '1');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  });

  test('consolidates profile destinations and keeps shared footers free of navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-easter-egg-dialog]')).toHaveCount(0);
    await expect(page.locator('[data-easter-egg-trigger]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /open to roles/i })).toHaveCount(0);

    const profile = page.getByRole('navigation', { name: 'Direct profile links' });
    const destinations = {
      Resume: siteConfig.links.resume,
      [`LinkedIn — ${siteConfig.socialCounts.linkedin} followers`]: siteConfig.links.linkedin,
      [`X (Twitter) — ${siteConfig.socialCounts.twitter} followers`]: siteConfig.links.twitter,
      Email: siteConfig.links.email,
    };
    for (const [name, href] of Object.entries(destinations)) {
      await expect(profile.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    }
    await expect(profile.getByRole('link', { name: /^GitHub/ })).toHaveAttribute('href', siteConfig.links.github);
    await expect(profile.getByRole('link', { name: /^LeetCode/ })).toHaveAttribute('href', siteConfig.links.leetcode);

    for (const path of ['/', '/tabx/', '/tabx/privacy-policy.html', '/404.html']) {
      await page.goto(path);
      const footer = page.locator('footer');
      await expect(footer).toContainText(`© ${new Date().getFullYear()} ${siteConfig.name}`);
      await expect(footer.locator('.cursor-block')).toHaveAttribute('aria-hidden', 'true');
      await expect(footer.locator('a, button')).toHaveCount(0);
      await expect(page.locator('a[href="/links"], a[href="/links/"]')).toHaveCount(0);
    }
  });

  test('serves the existing custom 404 for both former links URLs', async ({ page }) => {
    for (const path of ['/links', '/links/']) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Wrong turn.' })).toBeVisible();
      await expect(page.locator("meta[name='robots']")).toHaveAttribute('content', 'noindex');
      await expect(page.locator('#missing-path')).toHaveText(path);
      await expect(page.getByRole('link', { name: /back to portfolio/ })).toHaveAttribute('href', '/');
    }
  });

  test('remains completely readable with JavaScript disabled and serves a sitemap without the removed links page', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Aakash Dwivedy', level: 1 })).toBeVisible();
    await expect(page.getByText('// work')).toBeVisible();
    await expect(page.getByText('// activity')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Direct profile links' }).getByRole('link')).toHaveCount(6);
    await expect(page.getByRole('navigation', { name: 'Portfolio sections' })).toHaveCount(0);
    await expect(page.getByText('// experience')).toBeVisible();
    await expect(page.getByText('// stack')).toBeVisible();
    await expect(page.getByText('// contact')).toBeVisible();
    await expect(page.locator('#contact noscript')).toHaveCount(1);
    const profile = page.getByRole('navigation', { name: 'Direct profile links' });
    await expect(profile.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('href', siteConfig.links.email);
    await expect(profile.locator('[data-copy-fallback]')).toBeHidden();
    await expect(page.locator('header [data-copy-email]')).toHaveAttribute(
      'href',
      'mailto:aakashdwd07@gmail.com'
    );

    const sitemapRes = await page.request.get('/sitemap-0.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText.toLowerCase()).not.toContain('weather');
    expect(sitemapText).not.toMatch(/\/links\/?<\/loc>/);

    await context.close();
  });

  test('renders // 04. contact with EmailJS fields, honeypot guard, responsive stacking, and clean fallback', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    let requests = 0;
    await page.route('**/api.emailjs.com/**', (route) => {
      requests++;
      return route.abort();
    });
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

    expect(requests).toBe(0);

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
    await expect(page).toHaveTitle('404 | Aakash Dwivedy');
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
