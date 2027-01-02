import { expect, test } from '@playwright/test';
import { siteConfig } from '../apps/web/src/config/site';

test('validates contact input and announces one mocked delivery at a time', async ({
  page,
}) => {
  const pending = Promise.withResolvers<void>();
  let sends = 0;
  await page.route('https://api.emailjs.com/**', async (route) => {
    sends++;
    if (sends === 1) await pending.promise;
    await route.fulfill({
      status: sends === 1 ? 200 : 400,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: sends === 1 ? 'OK' : 'Rejected by fixture',
    });
  });

  await page.goto('http://127.0.0.1:4322/#contact');
  const contact = page.getByRole('region', { name: '// contact' });
  const button = contact.getByRole('button', { name: 'Send message ↗' });
  const status = contact.getByRole('status');
  const name = contact.getByLabel('Name', { exact: true });
  const email = contact.getByLabel('Email', { exact: true });
  const message = contact.getByLabel('Message', { exact: true });

  await expect(button).toBeEnabled();
  await button.click();
  expect(
    await name.evaluate(
      (input: HTMLInputElement) => input.validity.valueMissing
    )
  ).toBe(true);
  expect(sends).toBe(0);
  await name.fill('Fixture visitor');
  await email.fill('invalid-email');
  await message.fill('A mocked message.');
  await button.click();
  expect(
    await email.evaluate(
      (input: HTMLInputElement) => input.validity.typeMismatch
    )
  ).toBe(true);
  expect(sends).toBe(0);

  await email.fill('fixture@example.com');
  await button.click();
  try {
    await expect(
      contact.getByRole('button', { name: 'Sending...' })
    ).toBeDisabled();
    await expect(status).toHaveText('Sending message…');
    await contact.locator('form').dispatchEvent('submit', { cancelable: true });
  } finally {
    pending.resolve();
  }
  await expect(status).toHaveText('✓ message sent');
  await expect(button).toBeEnabled();
  await expect(name).toBeEmpty();
  await expect(email).toBeEmpty();
  await expect(message).toBeEmpty();
  expect(sends).toBe(1);

  await name.fill('Fixture visitor');
  await email.fill('fixture@example.com');
  await message.fill('A message to keep on failure.');
  await button.click();
  await expect(
    status.getByRole('link', { name: 'email directly' })
  ).toHaveAttribute('href', siteConfig.links.email);
  await expect(message).toHaveValue('A message to keep on failure.');
  await expect(button).toBeEnabled();
  expect(sends).toBe(2);
});

test('keeps the direct email fallback visible when scripts are disabled', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/#contact');
  const contact = page.getByRole('region', { name: '// contact' });
  await expect(
    contact.getByRole('button', { name: 'Send message ↗' })
  ).toBeDisabled();
  await expect(
    contact.getByRole('link', {
      name: siteConfig.links.email.slice('mailto:'.length),
    })
  ).toHaveAttribute('href', siteConfig.links.email);
  await context.close();
});
