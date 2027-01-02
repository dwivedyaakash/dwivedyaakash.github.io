import { defineConfig } from '@playwright/test';
import { resolve } from 'node:path';

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://127.0.0.1:4321',
  },
  webServer: [
    {
      command:
        'pnpm --filter @portfolio/web preview --port 4321 --host 127.0.0.1',
      url: 'http://127.0.0.1:4321/',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'pnpm --filter @portfolio/web dev --port 4322 --host 127.0.0.1',
      url: 'http://127.0.0.1:4322/',
      env: {
        ACTIVITY_SNAPSHOT_DIR: resolve('tests/fixtures/activity'),
        PUBLIC_EMAILJS_SERVICE_ID: 'fixture-service',
        PUBLIC_EMAILJS_TEMPLATE_ID: 'fixture-template',
        PUBLIC_EMAILJS_PUBLIC_KEY: 'fixture-key',
      },
      timeout: 30_000,
    },
  ],
});
