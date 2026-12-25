import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import emailjs from '@emailjs/browser';
import { useLang } from '../i18n';
import { links } from '../content';
import { validateContact } from '../validateContact';
import { ArrowIcon } from './Icons';

const field =
  'mt-2 block w-full scroll-mt-24 border border-room-field bg-room-raised px-4 py-3 text-wall placeholder:text-room-muted transition-colors hover:border-room-muted focus:border-wall focus-visible:outline-offset-2 aria-[invalid=true]:border-wall';

const errorKeys = {
  name: { required: 'nameRequired' },
  email: { required: 'emailRequired', invalid: 'emailInvalid' },
  message: { required: 'messageRequired' },
};

const empty = { name: '', email: '', message: '' };

const Field = ({ as: Control = 'input', name, label, error, className = '', ...props }) => {
  const id = `contact-${name}`;
  const errorId = `${id}-error`;
  return (
    <div className="text-sm font-medium">
      <label htmlFor={id} className="block">
        {label}
      </label>
      <Control
        id={id}
        name={name}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${field} ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-2 font-normal">
          {error}
        </p>
      )}
    </div>
  );
};

const Contact = () => {
  const { t } = useLang();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [hydrated, setHydrated] = useState(false);
  const formRef = useRef(null);
  const inFlight = useRef(false);

  const control = (name) => formRef.current.elements.namedItem(name);

  // A controlled input is reset on the next render, so first adopt what was typed or autofilled before hydration.
  useEffect(() => {
    setForm({ name: control('name').value, email: control('email').value, message: control('message').value });
    setHydrated(true);
  }, []);

  const check = (name, values) => setErrors((current) => ({ ...current, [name]: validateContact(values)[name] }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...form, [name]: value };
    setForm(next);
    if (errors[name]) check(name, next);
    if (status !== 'sending') setStatus('idle');
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    // Leaving for the submit button: it validates everything, and a new message here would move it from under the pointer.
    if (value && e.relatedTarget?.type !== 'submit') check(name, form);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;

    const found = validateContact(form);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      // Rendered before focusing, so a screen reader finds the error on the field it lands on.
      flushSync(() => {
        setErrors(found);
        setStatus('idle');
      });
      control(firstInvalid).focus();
      return;
    }
    setErrors({});

    // Only a bot (or an eager password manager) fills the trap: show the failure, which offers another way to write.
    if (control('hp_field').value) {
      setStatus('error');
      return;
    }

    inFlight.current = true;
    setStatus('sending');
    try {
      await emailjs.send(
        import.meta.env.VITE_SERVICE_ID,
        import.meta.env.VITE_TEMPLATE_ID,
        {
          from_name: form.name.trim(),
          to_name: import.meta.env.VITE_TO_NAME,
          from_email: form.email.trim(),
          to_email: import.meta.env.VITE_TO_EMAIL,
          message: form.message.trim(),
        },
        import.meta.env.VITE_PUBLIC_KEY
      );
      setStatus('success');
      setForm(empty);
    } catch {
      setStatus('error');
    } finally {
      inFlight.current = false;
    }
  };

  const sending = status === 'sending';

  const bind = (name) => ({
    name,
    label: t.contact[name],
    value: form[name],
    error: errors[name] && t.contact.errors[errorKeys[name][errors[name]]],
    // What is typed while sending would be lost when the form empties. Unlike disabled, this keeps focus.
    readOnly: sending,
    onChange: handleChange,
    onBlur: handleBlur,
  });

  return (
    <section id="contact" aria-labelledby="contact-title" className="room bg-room text-wall">
      <div className="mx-auto grid max-w-page gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="max-w-[14ch] text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            {t.contact.heading}
          </h2>
          <p className="mt-6 max-w-[36ch] text-lg leading-relaxed text-room-muted">{t.contact.intro}</p>
          <p className="mt-10 text-sm text-room-muted">{t.contact.elsewhere}</p>
          <ul className="mt-2 flex gap-7">
            {[
              ['LinkedIn', links.linkedin],
              ['GitHub', links.github],
            ].map(([label, href]) => (
              <li key={label}>
                <a
                  href={href}
                  className="inline-flex items-center gap-1.5 font-medium underline decoration-room-line decoration-1 underline-offset-[6px] transition-colors hover:decoration-wall"
                >
                  {label}
                  <ArrowIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form ref={formRef} method="post" noValidate onSubmit={handleSubmit} className="space-y-6 lg:col-span-6 lg:col-start-7">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field {...bind('name')} type="text" autoComplete="name" maxLength={120} />
            <Field {...bind('email')} type="email" autoComplete="email" maxLength={200} />
          </div>
          <Field {...bind('message')} as="textarea" rows={7} maxLength={5000} className="resize-y" />

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="submit"
              // While sending it stays focusable; disabled only until the script can handle the form.
              disabled={!hydrated}
              aria-disabled={sending || undefined}
              // Safari does not focus a clicked button; without this a blur error could move it before the click lands.
              onMouseDown={(e) => { e.preventDefault(); e.currentTarget.focus({ focusVisible: false }); }}
              className="bg-wall px-6 py-3 font-medium text-ink transition-colors hover:bg-wall/85 aria-disabled:cursor-progress aria-disabled:opacity-70"
            >
              {sending ? t.contact.sending : t.contact.send}
            </button>
            <p role="status" aria-live="polite" className="min-h-[1.5rem] max-w-[46ch] text-sm leading-relaxed">
              {status === 'success' && t.contact.success}
              {status === 'error' && (
                <>
                  {t.contact.error.split('LinkedIn')[0]}
                  <a href={links.linkedin} className="underline underline-offset-4">
                    LinkedIn
                  </a>
                  {t.contact.error.split('LinkedIn')[1]}
                </>
              )}
            </p>
          </div>

          {/* Trap for automatic senders. Last in the form, so it adds no space between the fields. */}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <input type="text" name="hp_field" tabIndex={-1} autoComplete="off" />
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;
