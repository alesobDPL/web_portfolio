import { defineConfig } from '@playwright/test';

// PORT lets several worktrees run the suite at the same time.
const port = Number(process.env.PORT) || 4173;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? undefined : 2,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // Backstop for contexts a test creates itself: EmailJS never resolves. Routed requests are unaffected.
    launchOptions: { args: ['--host-resolver-rules=MAP api.emailjs.com ~NOTFOUND'] },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 375, height: 812 } } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
    // The command builds first, which can pass the default minute on a slow or busy machine.
    timeout: 120_000,
    // These take precedence over any local .env file, so no real account is ever used.
    env: {
      VITE_SERVICE_ID: 'test_service',
      VITE_TEMPLATE_ID: 'test_template',
      VITE_PUBLIC_KEY: 'test_public_key',
      VITE_TO_NAME: 'Test Recipient',
      VITE_TO_EMAIL: 'recipient@example.com',
    },
  },
});
