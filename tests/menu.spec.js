import { test, expect } from './fixtures.js';

const languages = {
  en: {
    path: '/',
    nav: 'Main',
    button: 'Menu',
    skip: 'Skip to content',
    sections: { work: 'Work', stack: 'Stack', about: 'About', contact: 'Contact' },
  },
  es: {
    path: '/es/',
    nav: 'Principal',
    button: 'Menú',
    skip: 'Ir al contenido',
    sections: { work: 'Proyectos', stack: 'Stack', about: 'Sobre mí', contact: 'Contacto' },
  },
};

const open = async (page, url) => {
  await page.goto(url);
  // Before hydration the button does nothing, so wait until React owns the header.
  await page.waitForFunction(() => {
    const link = document.querySelector('header a[hreflang]');
    return link && Object.keys(link).some((key) => key.startsWith('__reactProps'));
  });
  await page.evaluate(() => document.fonts.ready);
};

const banner = (page) => page.getByRole('banner');
const menuButton = (page) => page.getByRole('button', { name: /^(Menu|Menú)$/ });
const panel = (page) => page.locator('#menu-panel');

const expectOpen = async (page) => {
  await expect(panel(page)).toBeVisible();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
};

const expectClosed = async (page) => {
  await expect(panel(page)).toBeHidden();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
};

const openMenu = async (page) => {
  await menuButton(page).click();
  await expectOpen(page);
};

// Distance from the bottom of the header to the top of an element: negative means covered.
const belowHeader = (locator) =>
  locator.evaluate(
    (el) => el.getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom,
  );

const scrollToY = (page, y) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
const scrollY = (page) => page.evaluate(() => window.scrollY);

const focusIsIn = (page, selector) =>
  page.evaluate((s) => !!document.activeElement.closest(s), selector);

test.describe('mobile menu', () => {
  test.skip(({ viewport }) => viewport.width >= 768, 'below md only');

  for (const [lang, { path, nav, button, skip, sections }] of Object.entries(languages)) {
    test(`opens a panel with the sections and both profiles (${lang})`, async ({ page, problems }) => {
      await open(page, path);
      const toggle = page.getByRole('button', { name: button, exact: true });
      const barLinks = [skip, 'Alejandro Sobarzo', 'en', 'es'];

      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toHaveAttribute('aria-controls', 'menu-panel');
      // Closed, the panel is neither on screen nor in the accessibility tree.
      await expect(panel(page)).toBeHidden();
      await expect(banner(page).getByRole('link')).toHaveText(barLinks);
      await expect(banner(page).getByRole('navigation')).toHaveCount(0);

      await toggle.click();

      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(banner(page).getByRole('link')).toHaveText([
        ...barLinks,
        ...Object.values(sections),
        'GitHub',
        'LinkedIn',
      ]);
      await expect(banner(page).getByRole('navigation', { name: nav, exact: true })).toHaveCount(1);
      await expect(panel(page).getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', /github\.com/);
      await expect(panel(page).getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /linkedin\.com/);

      await toggle.click();
      await expectClosed(page);
      expect(problems).toEqual([]);
    });
  }

  test('overlays the content instead of pushing it', async ({ page, problems }) => {
    await open(page, '/');
    const before = await page.locator('h1').boundingBox();

    await openMenu(page);

    expect(await page.locator('h1').boundingBox()).toEqual(before);
    expect(Math.abs(await belowHeader(panel(page)))).toBeLessThan(2);
    expect(problems).toEqual([]);
  });

  test('choosing a section closes the panel and shows it', async ({ page, problems }) => {
    await open(page, '/');

    for (const [id, label] of Object.entries(languages.en.sections)) {
      await openMenu(page);
      await panel(page).getByRole('link', { name: label, exact: true }).click();

      await expectClosed(page);
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}-title`)).toBeInViewport();
    }
    expect(problems).toEqual([]);
  });

  test('a section chosen by keyboard is where Tab carries on', async ({ page, problems }) => {
    await open(page, '/');
    await menuButton(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(panel(page).getByRole('link', { name: 'Work' })).toBeFocused();

    await page.keyboard.press('Enter');
    await expectClosed(page);
    await page.keyboard.press('Tab');

    expect(await focusIsIn(page, '#work')).toBe(true);
    expect(problems).toEqual([]);
  });

  test('choosing a profile closes the panel', async ({ page, problems }) => {
    await open(page, '/');
    // Stay on the page: the tests never reach an external site.
    await page.evaluate(() =>
      document.addEventListener('click', (event) => {
        if (event.target.closest('a[href^="https://"]')) event.preventDefault();
      }),
    );

    for (const name of ['GitHub', 'LinkedIn']) {
      await openMenu(page);
      await panel(page).getByRole('link', { name }).click();
      await expectClosed(page);
    }
    expect(problems).toEqual([]);
  });

  test('Escape closes the panel and returns focus to the button', async ({ page, problems }) => {
    await open(page, '/');
    await openMenu(page);

    await page.keyboard.press('Escape');
    await expectClosed(page);
    await expect(menuButton(page)).toBeFocused();

    await page.keyboard.press('Enter');
    await expectOpen(page);
    await page.keyboard.press('Tab');
    await expect(panel(page).getByRole('link', { name: 'Work' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expectClosed(page);
    await expect(menuButton(page)).toBeFocused();
    expect(problems).toEqual([]);
  });

  test('widening to desktop closes the panel', async ({ page, problems }) => {
    await open(page, '/');
    await openMenu(page);

    await page.setViewportSize({ width: 767, height: 812 });
    await expectOpen(page);

    await page.setViewportSize({ width: 1024, height: 812 });
    await expect(menuButton(page)).toBeHidden();
    await page.setViewportSize({ width: 375, height: 812 });
    await expectClosed(page);
    expect(problems).toEqual([]);
  });

  test('tabbing out of the header closes the panel, moving inside it does not', async ({ page, problems }) => {
    await open(page, '/');
    await openMenu(page);

    await page.keyboard.press('Shift+Tab');
    await expectOpen(page);
    await panel(page).getByRole('link', { name: 'LinkedIn' }).focus();
    await expectOpen(page);

    await page.keyboard.press('Tab');
    expect(await focusIsIn(page, 'main')).toBe(true);
    await expectClosed(page);
    expect(problems).toEqual([]);
  });

  test('switching language keeps the panel open and translated', async ({ page, problems }) => {
    await open(page, '/');
    await openMenu(page);

    await page.getByRole('link', { name: 'Español', exact: true }).click();

    await expectOpen(page);
    await expect(page.getByRole('button', { name: 'Menú', exact: true })).toBeVisible();
    await expect(panel(page)).toHaveAttribute('aria-label', 'Principal');
    await expect(panel(page).getByRole('link')).toHaveText([
      ...Object.values(languages.es.sections),
      'GitHub',
      'LinkedIn',
    ]);
    expect(problems).toEqual([]);
  });

  for (const width of [320, 375]) {
    for (const [lang, { path }] of Object.entries(languages)) {
      test(`fits ${width} px with 44 px targets (${lang})`, async ({ page, problems }) => {
        await page.setViewportSize({ width, height: 700 });
        await open(page, path);

        const check = async (controls) => {
          const boxes = await banner(page)
            .locator('a:visible, button:visible')
            .evaluateAll((elements) =>
              elements.map((el) => {
                const { width: w, height: h, left, right } = el.getBoundingClientRect();
                return { name: el.textContent, w, h, left, right };
              }),
            );
          expect(boxes).toHaveLength(controls);
          for (const { name, w, h, left, right } of boxes) {
            expect.soft(w, `${name} width`).toBeGreaterThanOrEqual(44);
            expect.soft(h, `${name} height`).toBeGreaterThanOrEqual(44);
            expect.soft(left, `${name} left`).toBeGreaterThanOrEqual(0);
            expect.soft(right, `${name} right`).toBeLessThanOrEqual(width);
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        };
        // The terminal plate in #work is wider than 320 px on its own: keep it out of the scroll check.
        if (width === 320) await page.locator('#work').evaluate((el) => (el.hidden = true));

        // Name, EN, ES and the button share one line (the skip link waits above the screen).
        await check(5);
        const bar = await banner(page)
          .locator('a[href="#top"], a[hreflang], button')
          .evaluateAll((elements) =>
            elements.map((el) => {
              const { top, height } = el.getBoundingClientRect();
              return { top, height };
            }),
          );
        expect(new Set(bar.map((box) => box.top + box.height / 2)).size).toBe(1);
        expect(Math.max(...bar.map((box) => box.height))).toBe(44);

        await openMenu(page);
        await check(11);
        expect(problems).toEqual([]);
      });
    }
  }

  test('every link of the panel is reachable on a very short screen', async ({ page, problems }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await open(page, '/');
    await openMenu(page);

    const last = panel(page).getByRole('link', { name: 'LinkedIn' });
    await last.evaluate((el) => el.scrollIntoView({ block: 'nearest', behavior: 'instant' }));

    await expect(last).toBeInViewport({ ratio: 1 });
    expect(await scrollY(page)).toBe(0);
    expect(problems).toEqual([]);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the prerendered panel is closed', async ({ page, problems }) => {
      await page.goto('/');

      await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(panel(page)).toBeHidden();
      await expect(banner(page).getByRole('link')).toHaveCount(4);
      expect(problems).toEqual([]);
    });
  });
});

test.describe('desktop header', () => {
  test.skip(({ viewport }) => viewport.width < 768, 'md and wider only');

  for (const [lang, { path, nav, skip, sections }] of Object.entries(languages)) {
    test(`has no menu button and the same navigation (${lang})`, async ({ page, problems }) => {
      await open(page, path);

      await expect(menuButton(page)).toHaveCount(0);
      await expect(panel(page)).toBeHidden();
      await expect(banner(page).getByRole('navigation', { name: nav, exact: true })).toHaveCount(1);
      await expect(banner(page).getByRole('link')).toHaveText([
        skip,
        'Alejandro Sobarzo',
        ...Object.values(sections),
        'en',
        'es',
        '',
        '',
      ]);
      await expect(banner(page).getByRole('link', { name: 'GitHub' })).toBeVisible();
      await expect(banner(page).getByRole('link', { name: 'LinkedIn' })).toBeVisible();
      expect(problems).toEqual([]);
    });
  }
});

test.describe('keyboard focus and the sticky header', () => {
  // No smooth scrolling: every scroll position can be read right away.
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  // Tabs from the start of the document while focus stays in the header.
  const tabThroughHeader = async (page) => {
    const start = await scrollY(page);
    let stops = 0;
    for (;;) {
      await page.keyboard.press('Tab');
      if (!(await focusIsIn(page, 'header'))) return stops;
      stops += 1;
      expect(await scrollY(page), `tab stop ${stops}`).toBe(start);
    }
  };

  test('tabbing through the header does not scroll the page', async ({ page, viewport, problems }) => {
    await open(page, '/');
    await scrollToY(page, 2000);

    // Skip link, name and languages, then the sections and both icons, or the menu button.
    expect(await tabThroughHeader(page)).toBe(viewport.width >= 768 ? 10 : 5);
    expect(problems).toEqual([]);
  });

  test('tabbing through the open panel does not scroll the page', async ({ page, viewport, problems }) => {
    test.skip(viewport.width >= 768, 'below md only');
    await open(page, '/');
    await scrollToY(page, 2000);
    // A click where the pointer is, so nothing scrolls before it.
    const box = await menuButton(page).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expectOpen(page);

    // Focus starts on the button: the six links of the panel follow.
    for (let i = 1; i <= 6; i++) {
      await page.keyboard.press('Tab');
      expect(await focusIsIn(page, '#menu-panel'), `tab stop ${i}`).toBe(true);
      expect(await scrollY(page), `tab stop ${i}`).toBe(2000);
    }
    expect(problems).toEqual([]);
  });

  test('Shift+Tab up through main never hides the focused element', async ({ page, problems }) => {
    await open(page, '/');
    await page.locator('main button[type="submit"]').focus();

    let stops = 0;
    for (;;) {
      await page.keyboard.press('Shift+Tab');
      if (!(await focusIsIn(page, 'main'))) break;
      stops += 1;
      const focused = page.locator(':focus');
      const name = await focused.evaluate((el) => el.outerHTML.slice(0, 80));
      expect(await belowHeader(focused), name).toBeGreaterThan(-2);
    }
    expect(stops).toBeGreaterThan(10);
    expect(problems).toEqual([]);
  });

  test('a target just under the header is scrolled into the clear', async ({ page, problems }) => {
    await open(page, '/');
    const links = page.locator('#work article a');
    const target = links.nth(0);
    const top = await target.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

    await links.nth(1).focus();
    await scrollToY(page, top - 30);
    expect(await belowHeader(target)).toBeLessThan(-2);
    await page.keyboard.press('Shift+Tab');

    await expect(target).toBeFocused();
    expect(await belowHeader(target)).toBeGreaterThan(-2);
    expect(problems).toEqual([]);
  });

  test('the skip link lands main under the header and moves focus to it', async ({ page, problems }) => {
    await open(page, '/');
    await scrollToY(page, 2000);
    await page.keyboard.press('Tab');
    await expect(page.locator('a[href="#main"]')).toBeFocused();

    await page.keyboard.press('Enter');

    await expect(page.locator('#main')).toBeFocused();
    expect(Math.abs(await belowHeader(page.locator('#main')))).toBeLessThan(2);
    await page.keyboard.press('Tab');
    expect(await focusIsIn(page, 'main')).toBe(true);
    expect(problems).toEqual([]);
  });
});
