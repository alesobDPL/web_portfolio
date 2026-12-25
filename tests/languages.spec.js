import { test, expect } from './fixtures.js';

const SITE = 'https://www.alejandrosobarzo.cl';

const languages = {
  en: {
    path: '/',
    link: 'EN, English',
    title: 'Alejandro Sobarzo · Full-stack developer',
    description: /^Full-stack developer in Chile\./,
    heading: 'Selected work',
    locale: 'en_US',
    alternateLocale: 'es_CL',
    image: `${SITE}/og.png`,
  },
  es: {
    path: '/es/',
    link: 'ES, Español',
    title: 'Alejandro Sobarzo · Desarrollador full stack',
    description: /^Desarrollador full stack en Chile\./,
    heading: 'Proyectos',
    locale: 'es_CL',
    alternateLocale: 'en_US',
    image: `${SITE}/og-es.png`,
  },
};

const languageLink = (page, lang) => page.getByRole('link', { name: languages[lang].link, exact: true });

// Before hydration a click is a normal navigation, so wait until React owns the links.
const open = async (page, url) => {
  await page.goto(url);
  await page.waitForFunction(() => {
    const link = document.querySelector('header a[hreflang]');
    return link && Object.keys(link).some((key) => key.startsWith('__reactProps'));
  });
};

// What a share menu or a reader takes from the head must be that of the language on screen.
const expectHead = async (page, lang) => {
  const { path, title, description, locale, alternateLocale, image } = languages[lang];
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}${path}`);
  const openGraph = { url: `${SITE}${path}`, title, locale, 'locale:alternate': alternateLocale, image };
  for (const [property, content] of Object.entries(openGraph)) {
    await expect(page.locator(`meta[property="og:${property}"]`)).toHaveAttribute('content', content);
  }
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
};

const expectLanguage = async (page, lang) => {
  const { path, title, description, heading } = languages[lang];
  await expect(page).toHaveURL((url) => url.pathname === path);
  await expectHead(page, lang);
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  await expect(page).toHaveTitle(title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
  await expect(page.locator('#work-title')).toHaveText(heading);
  await expect(languageLink(page, lang)).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('header a[aria-current]')).toHaveCount(1);
};

// A click where the pointer is, as a visitor makes it. locator.click() may first scroll its target
// into view, and these tests are about where the page stays.
const clickInPlace = async (page, locator) => {
  const box = await locator.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

// A value on window only survives while the document is not reloaded.
const markDocument = (page) => page.evaluate(() => (window.sameDocument = true));
const isSameDocument = (page) => page.evaluate(() => window.sameDocument === true);

test('switches both ways without reloading', async ({ page, problems }) => {
  await open(page, '/');
  await expectLanguage(page, 'en');
  await expect(languageLink(page, 'es')).toHaveAttribute('href', '/es/');
  await expect(languageLink(page, 'es')).toHaveAttribute('hreflang', 'es');
  await expect(languageLink(page, 'es')).toHaveAttribute('lang', 'es');
  await markDocument(page);

  await languageLink(page, 'es').click();
  await expectLanguage(page, 'es');
  await expect(page.locator('header nav').first()).toHaveAttribute('aria-label', 'Principal');

  await languageLink(page, 'en').click();
  await expectLanguage(page, 'en');
  await expect(page.locator('header nav').first()).toHaveAttribute('aria-label', 'Main');

  expect(await isSameDocument(page)).toBe(true);
  expect(problems).toEqual([]);
});

test('back and forward follow the language of the URL', async ({ page, problems }) => {
  await open(page, '/');
  await markDocument(page);
  await languageLink(page, 'es').click();
  await expectLanguage(page, 'es');

  await page.goBack();
  await expectLanguage(page, 'en');
  await page.goForward();
  await expectLanguage(page, 'es');

  expect(await isSameDocument(page)).toBe(true);
  expect(problems).toEqual([]);
});

test('choosing the current language adds no history entry', async ({ page, problems }) => {
  await open(page, '/es/');
  const entries = await page.evaluate(() => window.history.length);
  await markDocument(page);

  await languageLink(page, 'es').click();

  await expectLanguage(page, 'es');
  expect(await page.evaluate(() => window.history.length)).toBe(entries);
  expect(await isSameDocument(page)).toBe(true);
  expect(problems).toEqual([]);
});

test('keeps the section in the URL', async ({ page, problems }) => {
  await open(page, '/#stack');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#stack-title')).toBeInViewport();
  await markDocument(page);

  await clickInPlace(page, languageLink(page, 'es'));

  await expectLanguage(page, 'es');
  await expect(page).toHaveURL(/\/es\/#stack$/);
  await expect(page.locator('#stack-title')).toBeInViewport();
  expect(await isSameDocument(page)).toBe(true);
  expect(problems).toEqual([]);
});

test('keeps the scroll position', async ({ page, problems }) => {
  await open(page, '/');
  await page.evaluate(() => document.fonts.ready);
  const article = page.locator('#docsense');
  await article.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));

  await clickInPlace(page, languageLink(page, 'es'));
  await expectLanguage(page, 'es');

  // The same work stays in front, although the Spanish text above it is longer.
  await expect(article).toBeInViewport();
  const { top, height } = await article.evaluate((el) => ({
    top: el.getBoundingClientRect().top,
    height: window.innerHeight,
  }));
  expect(Math.abs(top - 64)).toBeLessThan(height / 4);
  expect(problems).toEqual([]);
});

test('keeps what was typed in the contact form', async ({ page, problems }) => {
  await open(page, '/');
  const typed = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Half written' };
  for (const [name, value] of Object.entries(typed)) await page.locator(`[name="${name}"]`).fill(value);

  await languageLink(page, 'es').click();
  await expectLanguage(page, 'es');

  for (const [name, value] of Object.entries(typed)) {
    await expect(page.locator(`[name="${name}"]`)).toHaveValue(value);
  }
  expect(problems).toEqual([]);
});

test('a modified click is left to the browser', async ({ page, context, problems }) => {
  await open(page, '/');

  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    languageLink(page, 'es').click({ modifiers: ['ControlOrMeta'] }),
  ]);

  await tab.waitForLoadState();
  await expectLanguage(tab, 'es');
  await expectLanguage(page, 'en');
  expect(problems).toEqual([]);
});

test('/es/ never shows English while it loads', async ({ page, problems }) => {
  await page.addInitScript(() => {
    window.headings = new Set();
    new MutationObserver(() => {
      const heading = document.getElementById('work-title');
      if (heading?.textContent) window.headings.add(heading.textContent);
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });

  await open(page, '/es/');
  await expectLanguage(page, 'es');

  expect(await page.evaluate(() => [...window.headings])).toEqual(['Proyectos']);
  expect(problems).toEqual([]);
});

test('a stored preference no longer overrides the URL', async ({ page, problems }) => {
  await page.addInitScript(() => window.localStorage.setItem('lang', 'es'));

  await open(page, '/');

  await expectLanguage(page, 'en');
  expect(problems).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the language links still work', async ({ page, problems }) => {
    await page.goto('/');

    await languageLink(page, 'es').click();
    await expect(page.locator('#work-title')).toHaveText('Proyectos');
    await expect(page).toHaveURL(/\/es\/$/);

    await languageLink(page, 'en').click();
    await expect(page.locator('#work-title')).toHaveText('Selected work');
    expect(problems).toEqual([]);
  });
});

// The clock is set years after the build: the prerendered year must hydrate cleanly, then update.
test('the footer shows the current year, not the build year', async ({ page, problems }) => {
  await page.clock.setFixedTime(new Date('2031-06-15T12:00:00'));

  for (const { path } of Object.values(languages)) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo')).toContainText('© 2031');
  }
  expect(problems).toEqual([]);
});

test('sections land right under the header', async ({ page, problems }) => {
  // Short enough for the last section to reach the top: a page cannot scroll past its end.
  await page.setViewportSize({ width: page.viewportSize().width, height: 600 });
  await open(page, '/');
  await page.evaluate(() => document.fonts.ready);

  for (const id of ['work', 'flowdesk', 'contact']) {
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    const gap = await page.evaluate(
      (target) =>
        document.getElementById(target).getBoundingClientRect().top -
        document.querySelector('header').getBoundingClientRect().bottom,
      id,
    );
    // The padding matches the 64 px bar; its 1 px border and subpixel rounding overlap the section.
    expect(Math.abs(gap), id).toBeLessThan(2);
  }
  expect(problems).toEqual([]);
});
