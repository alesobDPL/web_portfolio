import { test, expect } from './fixtures.js';
import { validateContact } from '../src/validateContact.js';

const EMAILJS = 'https://api.emailjs.com/**';
const LINKEDIN = /linkedin\.com/;

const languages = {
  en: {
    path: '/',
    name: 'Name',
    email: 'Email',
    message: 'Message',
    sending: 'Sending…',
    success: /your message is on its way/,
    failure: /couldn’t be sent/,
    errors: {
      name: 'Enter your name.',
      email: 'Enter your email address.',
      invalid: 'Enter a valid email address, like name@example.com.',
      message: 'Write a message.',
    },
  },
  es: {
    path: '/es/',
    name: 'Nombre',
    email: 'Correo',
    message: 'Mensaje',
    sending: 'Enviando…',
    success: /tu mensaje va en camino/,
    failure: /No se pudo enviar/,
    errors: {
      name: 'Escribe tu nombre.',
      email: 'Escribe tu correo.',
      invalid: 'Escribe un correo válido, como nombre@ejemplo.com.',
      message: 'Escribe un mensaje.',
    },
  },
};

const typed = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Hello there' };

// Exact names: an error message must never become part of the field's accessible name.
const form = (page, lang = 'en') => {
  const section = page.locator('#contact');
  const box = (key) => section.getByRole('textbox', { name: languages[lang][key], exact: true });
  return {
    name: box('name'),
    email: box('email'),
    message: box('message'),
    button: section.locator('button[type="submit"]'),
    status: section.getByRole('status'),
    trap: section.locator('[name="hp_field"]'),
    invalid: section.locator('[aria-invalid]'),
  };
};

// The button stays disabled until React owns the form.
const open = async (page, lang = 'en') => {
  await page.goto(languages[lang].path);
  const fields = form(page, lang);
  await expect(fields.button).toBeEnabled();
  return fields;
};

const fillAll = async (fields, values = typed) => {
  for (const [key, value] of Object.entries(values)) await fields[key].fill(value);
};

const expectValues = async (fields, values) => {
  for (const [key, value] of Object.entries(values)) await expect(fields[key]).toHaveValue(value);
};

const expectError = async (field, message) => {
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(message);
  await expect(field.page().getByText(message, { exact: true })).toBeVisible();
};

const expectNoError = async (field) => {
  await expect(field).not.toHaveAttribute('aria-invalid');
  await expect(field).not.toHaveAttribute('aria-describedby');
};

// Holds every EmailJS request until release() is called, then lets the fixture answer it.
const holdEmails = async (page) => {
  let release;
  const released = new Promise((resolve) => (release = resolve));
  const held = { requests: 0, release };
  await page.route(EMAILJS, async (route) => {
    held.requests += 1;
    await released;
    await route.fallback();
  });
  return held;
};

test.describe('validateContact', () => {
  const valid = { name: 'Ada', email: 'ada@example.com', message: 'Hi' };

  test('returns no codes for a valid message, ignoring surrounding spaces', ({ problems }) => {
    expect(validateContact(valid)).toEqual({});
    expect(validateContact({ name: ' Ada ', email: '  ada@example.com\n', message: ' Hi ' })).toEqual({});
    expect(problems).toEqual([]);
  });

  test('requires every field, and spaces do not count', ({ problems }) => {
    const all = { name: 'required', email: 'required', message: 'required' };
    expect(validateContact({ name: '', email: '', message: '' })).toEqual(all);
    expect(validateContact({ name: '  ', email: ' ', message: '\n\t ' })).toEqual(all);
    expect(problems).toEqual([]);
  });

  test('rejects addresses that cannot be answered', ({ problems }) => {
    for (const email of ['ada', 'ada@', '@example.com', 'ada@example', 'a da@example.com', 'ada@@example.com']) {
      expect(validateContact({ ...valid, email }), email).toEqual({ email: 'invalid' });
    }
    expect(problems).toEqual([]);
  });
});

for (const [lang, copy] of Object.entries(languages)) {
  test(`an empty submit explains each field and sends nothing (${lang})`, async ({ page, emails, problems }) => {
    const fields = await open(page, lang);
    await expect(fields.invalid).toHaveCount(0);

    await fields.button.click();

    await expectError(fields.name, copy.errors.name);
    await expectError(fields.email, copy.errors.email);
    await expectError(fields.message, copy.errors.message);
    await expect(fields.name).toBeFocused();
    await expect(fields.status).toBeEmpty();
    expect(emails).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test('an invalid email address is the only error and takes the focus', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fillAll(fields, { ...typed, email: 'ada@example' });

  await fields.button.click();

  await expectError(fields.email, languages.en.errors.invalid);
  await expect(fields.email).toBeFocused();
  await expect(fields.invalid).toHaveCount(1);
  expect(emails).toEqual([]);
  expect(problems).toEqual([]);
});

test('values made of spaces count as empty', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fillAll(fields, { name: '   ', email: '   ', message: ' \n ' });

  await fields.button.click();

  await expectError(fields.name, languages.en.errors.name);
  await expectError(fields.email, languages.en.errors.email);
  await expectError(fields.message, languages.en.errors.message);
  expect(emails).toEqual([]);
  expect(problems).toEqual([]);
});

test('leaving a field checks it only when it has content', async ({ page, problems }) => {
  const fields = await open(page);

  await fields.name.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(fields.message).toBeFocused();
  await expect(fields.invalid).toHaveCount(0);

  await fields.email.fill('ada');
  await expect(fields.invalid).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expectError(fields.email, languages.en.errors.invalid);
  await expect(fields.invalid).toHaveCount(1);
  expect(problems).toEqual([]);
});

test('an error follows the edits and leaves as soon as the value is right', async ({ page, problems }) => {
  const fields = await open(page);
  await fields.button.click();

  await fields.name.pressSequentially('A');
  await expectNoError(fields.name);
  await expect(page.getByText(languages.en.errors.name)).toHaveCount(0);

  await fields.email.pressSequentially('ada@example');
  await expectError(fields.email, languages.en.errors.invalid);
  await fields.email.pressSequentially('.com');
  await expectNoError(fields.email);

  await fields.email.clear();
  await expectNoError(fields.email);
  expect(problems).toEqual([]);
});

test('clicking Send from an invalid field is not lost to the layout shift', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fields.email.fill('ada');

  await fields.button.click();

  await expect(fields.name).toBeFocused();
  await expectError(fields.email, languages.en.errors.invalid);
  expect(emails).toEqual([]);
  expect(problems).toEqual([]);
});

// Safari on macOS does not focus a button on click. A dispatched event has no default action either,
// so here too only the button's own handler can move the focus.
test('pressing Send focuses it, so leaving a field for it adds no error', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fields.email.fill('ada');
  await expect(fields.email).toBeFocused();

  const prevented = await fields.button.evaluate(
    (button) => !button.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })),
  );

  await expect(fields.button).toBeFocused();
  // Or Safari would then take the focus away again.
  expect(prevented).toBe(true);
  await expectNoError(fields.email);

  await fields.button.click();
  await expectError(fields.email, languages.en.errors.invalid);
  expect(emails).toEqual([]);
  expect(problems).toEqual([]);
});

test('a mouse click on Send from a field draws no focus ring', async ({ page, problems }) => {
  const fields = await open(page);
  await fillAll(fields);

  await fields.button.click();

  await expect(fields.button).toBeFocused();
  await expect(fields.button).toHaveCSS('outline-style', 'none');
  await expect(fields.status).toHaveText(languages.en.success);
  expect(problems).toEqual([]);
});

test('errors are translated on a language switch and the text stays', async ({ page, problems }) => {
  const values = { name: 'Ada', email: 'ada@', message: '' };
  const en = await open(page);
  await fillAll(en, values);
  await en.button.click();
  await expectError(en.email, languages.en.errors.invalid);

  await page.getByRole('link', { name: 'ES, Español', exact: true }).click();

  const es = form(page, 'es');
  await expectError(es.email, languages.es.errors.invalid);
  await expectError(es.message, languages.es.errors.message);
  await expect(es.invalid).toHaveCount(2);
  await expectValues(es, values);
  expect(problems).toEqual([]);
});

for (const [lang, copy] of Object.entries(languages)) {
  test(`a successful send delivers trimmed values and empties the form (${lang})`, async ({ page, emails, problems }) => {
    const fields = await open(page, lang);
    await fillAll(fields, { name: '  Ada Lovelace ', email: ' ada@example.com ', message: '\n Hello there \n' });

    await fields.button.click();

    await expect(fields.status).toHaveText(copy.success);
    await expectValues(fields, { name: '', email: '', message: '' });
    await expect(fields.button).toBeFocused();
    await expect(fields.invalid).toHaveCount(0);
    expect(emails).toHaveLength(1);
    expect(emails[0].template_params).toMatchObject({
      from_name: typed.name,
      from_email: typed.email,
      message: typed.message,
    });

    // A new message makes the old confirmation stale.
    await fields.name.pressSequentially('B');
    await expect(fields.status).toBeEmpty();
    expect(problems).toEqual([]);
  });
}

test('a rejected submit drops the previous confirmation', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fillAll(fields);
  await fields.button.click();
  await expect(fields.status).toHaveText(languages.en.success);

  await fields.button.click();

  await expect(fields.status).toBeEmpty();
  await expectError(fields.name, languages.en.errors.name);
  expect(emails).toHaveLength(1);
  expect(problems).toEqual([]);
});

test('a server error keeps the text, links LinkedIn and allows a retry', async ({ page, emails, problems }) => {
  await page.route(EMAILJS, (route) =>
    route.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*' }, body: 'Server error' }),
  );
  const fields = await open(page);
  await fillAll(fields);

  await fields.button.click();

  await expect(fields.status).toHaveText(languages.en.failure);
  await expect(fields.status.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', LINKEDIN);
  await expectValues(fields, typed);
  await expect(fields.button).toBeFocused();
  await expect(fields.button).not.toHaveAttribute('aria-disabled');

  await page.unroute(EMAILJS);
  await fields.button.click();
  await expect(fields.status).toHaveText(languages.en.success);
  expect(emails).toHaveLength(1);
  expect(problems).toEqual([expect.stringContaining('Failed to load resource')]);
});

test('while sending, a second attempt does nothing and focus is kept', async ({ page, emails, problems }) => {
  const held = await holdEmails(page);
  const fields = await open(page);
  await fillAll(fields);

  await fields.button.dblclick();

  await expect(fields.button).toHaveText(languages.en.sending);
  await expect(fields.button).toHaveAttribute('aria-disabled', 'true');
  await expect(fields.button).toHaveCSS('opacity', '0.7');
  await expect(fields.button).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await fields.name.press('Enter');
  await fields.button.focus();

  held.release();
  await expect(fields.status).toHaveText(languages.en.success);
  await expect(fields.button).toBeFocused();
  await expect(fields.button).not.toHaveAttribute('aria-disabled');
  expect(held.requests).toBe(1);
  expect(emails).toHaveLength(1);
  expect(problems).toEqual([]);
});

for (const [outcome, status] of [
  ['success', 200],
  ['failure', 500],
]) {
  test(`fields are read-only while sending, then editable again after a ${outcome}`, async ({ page, problems }) => {
    // Registered first, so it answers after holdEmails lets the request go.
    await page.route(EMAILJS, (route) =>
      route.fulfill({ status, headers: { 'access-control-allow-origin': '*' }, body: 'Answer' }),
    );
    const held = await holdEmails(page);
    const fields = await open(page);
    const boxes = [fields.name, fields.email, fields.message];
    await fillAll(fields);
    for (const box of boxes) await expect(box).toBeEditable();

    await fields.button.click();
    await expect(fields.button).toHaveText(languages.en.sending);

    for (const box of boxes) {
      await expect(box).not.toBeEditable();
      await box.focus();
      await expect(box).toBeFocused();
      await page.keyboard.type('more');
      await page.keyboard.press('Backspace');
    }
    await expectValues(fields, typed);
    // Still able to submit from a field; the guard keeps it to one request.
    await fields.name.press('Enter');

    held.release();
    await expect(fields.status).toHaveText(languages.en[outcome]);
    await expectValues(fields, status === 200 ? { name: '', email: '', message: '' } : typed);
    for (const box of boxes) await expect(box).toBeEditable();
    await fields.message.press('End');
    await fields.message.pressSequentially('!');
    await expect(fields.message).toHaveValue(status === 200 ? '!' : `${typed.message}!`);
    expect(held.requests).toBe(1);
    expect(problems).toEqual(status === 200 ? [] : [expect.stringContaining('Failed to load resource')]);
  });
}

test('two submits in the same tick send once', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fillAll(fields);

  // No render happens between these, so only a synchronous guard can stop the second one.
  await fields.button.evaluate((button) => {
    button.click();
    button.click();
  });

  await expect(fields.status).toHaveText(languages.en.success);
  expect(emails).toHaveLength(1);
  expect(problems).toEqual([]);
});

test('a filled trap field shows the failure with LinkedIn and sends nothing', async ({ page, emails, problems }) => {
  const fields = await open(page);
  await fillAll(fields);
  await fields.trap.evaluate((input) => (input.value = 'filled by a password manager'));

  await fields.button.click();

  await expect(fields.status).toHaveText(languages.en.failure);
  await expect(fields.status.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', LINKEDIN);
  await expect(fields.status).not.toHaveText(languages.en.success);
  await expectValues(fields, typed);
  expect(emails).toEqual([]);
  expect(problems).toEqual([]);
});

test('the trap field is out of reach for people', async ({ page, problems }) => {
  const fields = await open(page);

  await expect(fields.trap).toHaveAttribute('tabindex', '-1');
  await expect(fields.trap).toHaveAttribute('autocomplete', 'off');
  await expect(page.locator('#contact [aria-hidden="true"] [name="hp_field"]')).toHaveCount(1);
  await expect(fields.trap).not.toHaveCSS('display', 'none');
  const box = await fields.trap.boundingBox();
  expect(box.x + box.width).toBeLessThan(0);
  await expect(page.locator('#contact form [style]')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('the whole flow works with the keyboard alone', async ({ page, emails, problems }) => {
  const fields = await open(page);
  const tabTo = async (target) => {
    for (let i = 0; i < 80; i += 1) {
      await page.keyboard.press('Tab');
      if (await target.evaluate((el) => el === document.activeElement)) return;
    }
    throw new Error('Tab never reached the target');
  };

  await tabTo(fields.button);
  await page.keyboard.press('Space');
  await expect(fields.name).toBeFocused();
  await expectError(fields.name, languages.en.errors.name);

  await page.keyboard.type(typed.name);
  await page.keyboard.press('Tab');
  await expect(fields.email).toBeFocused();
  await page.keyboard.type(typed.email);
  await page.keyboard.press('Tab');
  await expect(fields.message).toBeFocused();
  await page.keyboard.type(typed.message);
  await page.keyboard.press('Tab');
  await expect(fields.button).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(fields.status).toHaveText(languages.en.success);
  await expect(fields.button).toBeFocused();
  expect(emails).toHaveLength(1);
  expect(problems).toEqual([]);
});

test('the field that takes the focus is not under the header', async ({ page, problems }) => {
  // Short enough for the page to scroll the first field behind the header.
  await page.setViewportSize({ width: page.viewportSize().width, height: 500 });
  const fields = await open(page);
  await page.evaluate(() => document.fonts.ready);
  // How far the label of the first field sits below the header.
  const clearance = () =>
    page.evaluate(
      () =>
        document.querySelector('label[for="contact-name"]').getBoundingClientRect().top -
        document.querySelector('header').getBoundingClientRect().bottom,
    );
  await fields.name.evaluate((el) =>
    window.scrollBy({ top: el.getBoundingClientRect().top - 10, behavior: 'instant' }),
  );
  expect(await clearance()).toBeLessThan(0);
  const box = await fields.button.boundingBox();
  expect(box.y + box.height).toBeLessThan(500);

  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

  await expect(fields.name).toBeFocused();
  await expect.poll(clearance).toBeGreaterThanOrEqual(0);
  expect(problems).toEqual([]);
});

test('field borders use the field colour, and the wall colour on error', async ({ page, problems }) => {
  const fields = await open(page);
  for (const field of [fields.name, fields.email, fields.message]) {
    await expect(field).toHaveCSS('border-top-color', 'rgb(123, 128, 135)');
  }

  await fields.button.click();
  await fields.email.hover();

  await expect(fields.email).toHaveCSS('border-top-color', 'rgb(238, 240, 241)');
  await expect(fields.message).toHaveCSS('border-top-color', 'rgb(238, 240, 241)');
  expect(problems).toEqual([]);
});

test.describe('before the app loads', () => {
  test('what was already typed is kept and sent', async ({ page, emails, problems }) => {
    let release;
    const released = new Promise((resolve) => (release = resolve));
    await page.route(/\/assets\/.*\.js$/, async (route) => {
      await released;
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'commit' });
    const fields = form(page);

    await fillAll(fields);
    await expect(fields.button).toBeDisabled();
    await fields.name.press('Enter');
    release();
    await expect(fields.button).toBeEnabled();

    await expectValues(fields, typed);
    await expect(page).toHaveURL((url) => url.pathname === '/' && url.search === '');
    await fields.button.click();
    await expect(fields.status).toHaveText(languages.en.success);
    expect(emails).toHaveLength(1);
    expect(emails[0].template_params).toMatchObject({
      from_name: typed.name,
      from_email: typed.email,
      message: typed.message,
    });
    expect(problems).toEqual([]);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the form cannot be submitted, and never by URL', async ({ page, emails, problems }) => {
      await page.goto('/');
      const fields = form(page);

      await expect(fields.button).toBeDisabled();
      await expect(page.locator('#contact form')).toHaveAttribute('method', 'post');
      await fillAll(fields);
      await fields.name.press('Enter');

      await expect(page).toHaveURL((url) => url.pathname === '/' && url.search === '');
      await expectValues(fields, typed);
      expect(emails).toEqual([]);
      expect(problems).toEqual([]);
    });
  });
});
