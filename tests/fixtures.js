import { test as base, expect } from '@playwright/test';

const EMAILJS = 'https://api.emailjs.com/**';

export const test = base.extend({
  // JSON body of every EmailJS request. Intercepted for all tests; each gets 200 "OK".
  // To answer differently, add a page.route() for the same URL: it runs first, and
  // route.fallback() hands the request back here (after a delay, for instance).
  emails: [
    async ({ context }, use) => {
      const sent = [];
      await context.route(EMAILJS, async (route) => {
        sent.push(route.request().postDataJSON());
        await route.fulfill({
          status: 200,
          contentType: 'text/plain',
          headers: { 'access-control-allow-origin': '*' },
          body: 'OK',
        });
      });
      await use(sent);
    },
    { auto: true },
  ],

  // Console errors, uncaught exceptions and CSP violations from every page of the context.
  problems: [
    async ({ context }, use) => {
      const found = [];
      context.on('console', (message) => {
        if (message.type() === 'error') found.push(message.text());
      });
      context.on('weberror', (webError) => found.push(webError.error().message));
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          console.error(`CSP violation: ${event.violatedDirective} ${event.blockedURI}`);
        });
      });
      await use(found);
    },
    { auto: true },
  ],
});

export { expect };
