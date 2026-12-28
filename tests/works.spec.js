import { test, expect } from './fixtures.js';

const languages = [
  { lang: 'en', path: '/', demoLink: 'Open live demo', spanishDemoLink: 'Open live demo (in Spanish)', marker: 'Live demo' },
  { lang: 'es', path: '/es/', demoLink: 'Abrir la demo', spanishDemoLink: 'Abrir la demo', marker: 'Demo en vivo' },
];

const findings = [
  ['clientes.rut', 'identifier', 'personal', '0.98'],
  ['clientes.nombre', 'name', 'personal', '0.95'],
  ['clientes.email', 'contact', 'personal', '0.99'],
  ['clientes.telefono', 'contact', 'personal', '0.93'],
  ['pedidos.notas', 'free text', 'ambiguous', '0.61'],
  ['pedidos.total', 'amount', 'non-personal', '0.97'],
];

// A line of the terminal made of exactly these columns, separated by spaces.
const line = (...cells) =>
  expect.stringMatching(new RegExp(`^${cells.map((cell) => cell.replaceAll('.', '\\.')).join(' +')}$`));

const open = async (page, path, width) => {
  if (width) await page.setViewportSize({ width, height: 800 });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
};

// The hero's terminal only shows from 1024 px; the one in the works list always does.
const terminals = (page) => page.locator('pre').filter({ visible: true });
const terminalLines = async (pre) => (await pre.innerText()).split('\n');

// Pixels of content that do not fit in the box, per axis.
const overflow = (locator) =>
  locator.evaluate((el) => ({ x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight }));
const nothing = { x: 0, y: 0 };

for (const { lang, path, demoLink, spanishDemoLink, marker } of languages) {
  test(`${path} opens the live demos in its own language`, async ({ page, problems }) => {
    await open(page, path);

    // The link may say which language the demo is in, so the name only has to start like a demo link.
    const demos = page.locator('#work').getByRole('link', { name: new RegExp(`^${demoLink}`) });

    await expect(demos).toHaveText([spanishDemoLink, demoLink, demoLink]);
    // Ticketera only exists in Spanish and has no language routes.
    await expect(demos.nth(0)).toHaveAttribute('href', 'https://ticketera.alejandrosobarzo.cl');
    await expect(demos.nth(1)).toHaveAttribute('href', `https://flowdesk.alejandrosobarzo.cl/${lang}`);
    await expect(demos.nth(2)).toHaveAttribute('href', `https://phonecase.alejandrosobarzo.cl/${lang}`);
    expect(problems).toEqual([]);
  });

  test(`${path} marks the works with a live demo in the hero list`, async ({ page, problems }) => {
    await open(page, path);

    const rows = page.locator('#top ol a');

    await expect(rows.filter({ hasText: marker })).toHaveText([/Ticketera/, /FlowDesk/, /PhoneCaseMaker/]);
    await expect(rows.nth(0)).toHaveAccessibleName(new RegExp(`Ticketera ${marker} TypeScript`));
    await expect(rows.nth(2)).toHaveAccessibleName(new RegExp(`FlowDesk ${marker} TypeScript`));
    await expect(rows.nth(4)).toHaveAccessibleName(new RegExp(`PhoneCaseMaker ${marker} Next`));
    expect(problems).toEqual([]);
  });

  test(`${path} fits a 320 px screen`, async ({ page, problems }) => {
    await open(page, path, 320);

    expect(await overflow(page.locator('html'))).toHaveProperty('x', 0);
    for (const row of await page.locator('#top ol a').all()) {
      expect(await overflow(row)).toHaveProperty('x', 0);
    }
    expect(problems).toEqual([]);
  });

  for (const width of [320, 375]) {
    test(`${path} keeps the terminal bar tidy at ${width} px`, async ({ page, problems }) => {
      await open(page, path, width);

      const [name, label] = await page
        .locator('#rastro pre')
        .evaluate((pre) =>
          [...pre.previousElementSibling.children].map((el) => el.getBoundingClientRect().toJSON()),
        );

      // Side by side or one under the other, never on top of each other, and the label on one line.
      expect(name.right <= label.left || name.bottom <= label.top).toBe(true);
      expect(label.height).toBeLessThan(24);
      expect(problems).toEqual([]);
    });
  }
}

test('at 375 px the terminal is readable and drops the category', async ({ page, problems }) => {
  await open(page, '/', 375);

  const pre = page.locator('#rastro pre');
  const fontSize = await pre.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const lines = await terminalLines(pre);

  expect(fontSize).toBeGreaterThanOrEqual(12);
  expect(await overflow(pre)).toEqual(nothing);
  expect(lines).toContainEqual(line('column', 'verdict', 'conf.'));
  for (const [column, , verdict, confidence] of findings) {
    expect(lines).toContainEqual(line(column, verdict, confidence));
  }
  expect(lines.join('\n')).not.toMatch(/category|identifier/);
  expect(problems).toEqual([]);
});

// 640 px is the tightest width for the 16:10 box; 1024 px brings in the hero plates.
for (const width of [640, 768, 1024, 1280, 1440]) {
  test(`at ${width} px the terminals keep the category and 16:10 uncut`, async ({ page, problems }) => {
    await open(page, '/', width);

    await expect(terminals(page)).toHaveCount(width < 1024 ? 1 : 2);
    for (const pre of await terminals(page).all()) {
      const box = await pre.locator('..').boundingBox();
      const lines = await terminalLines(pre);

      expect(await overflow(pre)).toEqual(nothing);
      expect(box.width / box.height).toBeCloseTo(1.6, 2);
      expect(lines).toContainEqual(line('column', 'category', 'verdict', 'conf.'));
      for (const finding of findings) expect(lines).toContainEqual(line(...finding));
    }
    // The hero stacks its plates, so a taller terminal would show behind the others.
    const heights = await page
      .locator('.plate-layer > div')
      .evaluateAll((plates) => plates.map((plate) => plate.getBoundingClientRect().height));
    expect(new Set(heights).size).toBe(1);
    expect(problems).toEqual([]);
  });
}
