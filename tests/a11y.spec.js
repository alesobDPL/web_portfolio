import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures.js';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const languages = {
  en: { path: '/', menu: 'Menu', failure: /couldn’t be sent/ },
  es: { path: '/es/', menu: 'Menú', failure: /No se pudo enviar/ },
};

// Colours are read as they end up, not halfway through a transition.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const open = async (page, path) => {
  await page.goto(path);
  // The submit button is enabled once React owns the page.
  await expect(page.locator('#contact button[type="submit"]')).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
};

const expectNoViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  expect(
    violations.map(({ id, help, nodes }) => ({ id, help, targets: nodes.map((node) => node.target.join(' ')) })),
  ).toEqual([]);
};

const submit = (page) => page.locator('#contact button[type="submit"]').click();

for (const [lang, { path, menu, failure }] of Object.entries(languages)) {
  test.describe(path, () => {
    test(`has no violations as loaded (${lang})`, async ({ page, problems }) => {
      await open(page, path);

      await expectNoViolations(page);
      expect(problems).toEqual([]);
    });

    test(`has no violations with the menu open (${lang})`, async ({ page, viewport, problems }) => {
      test.skip(viewport.width >= 768, 'below md only');
      await open(page, path);
      await page.getByRole('button', { name: menu, exact: true }).click();
      await expect(page.locator('#menu-panel')).toBeVisible();

      await expectNoViolations(page);
      expect(problems).toEqual([]);
    });

    test(`has no violations with errors in the form (${lang})`, async ({ page, emails, problems }) => {
      await open(page, path);
      await submit(page);
      await expect(page.locator('#contact [aria-invalid="true"]')).toHaveCount(3);

      await expectNoViolations(page);
      expect(emails).toEqual([]);
      expect(problems).toEqual([]);
    });

    test(`has no violations after a failed send (${lang})`, async ({ page, problems }) => {
      await page.route('https://api.emailjs.com/**', (route) =>
        route.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*' }, body: 'Server error' }),
      );
      await open(page, path);
      await page.locator('[name="name"]').fill('Ada Lovelace');
      await page.locator('[name="email"]').fill('ada@example.com');
      await page.locator('[name="message"]').fill('Hello there');
      await submit(page);
      await expect(page.locator('#contact [role="status"]')).toHaveText(failure);

      await expectNoViolations(page);
      expect(problems).toEqual([expect.stringContaining('Failed to load resource')]);
    });
  });
}
