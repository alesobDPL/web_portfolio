import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { useLang } from '../i18n';
import { links } from '../content';
import { ArrowIcon } from './Icons';

const field =
  'mt-2 block w-full border border-room-line bg-room-raised px-4 py-3 text-wall placeholder:text-room-muted transition-colors hover:border-room-muted focus:border-wall focus-visible:outline-offset-2';

const Contact = () => {
  const { t } = useLang();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await emailjs.send(
        import.meta.env.VITE_SERVICE_ID,
        import.meta.env.VITE_TEMPLATE_ID,
        {
          from_name: form.name,
          to_name: import.meta.env.VITE_TO_NAME,
          from_email: form.email,
          to_email: import.meta.env.VITE_TO_EMAIL,
          message: form.message,
        },
        import.meta.env.VITE_PUBLIC_KEY
      );
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  const sending = status === 'sending';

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

        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-6 lg:col-start-7">
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              {t.contact.name}
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                maxLength={120}
                value={form.name}
                onChange={handleChange}
                className={field}
              />
            </label>
            <label className="block text-sm font-medium">
              {t.contact.email}
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={200}
                value={form.email}
                onChange={handleChange}
                className={field}
              />
            </label>
          </div>
          <label className="block text-sm font-medium">
            {t.contact.message}
            <textarea
              name="message"
              rows={7}
              required
              maxLength={5000}
              value={form.message}
              onChange={handleChange}
              className={`${field} resize-y`}
            />
          </label>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="submit"
              disabled={sending}
              className="bg-wall px-6 py-3 font-medium text-ink transition-colors hover:bg-wall/85 disabled:cursor-progress disabled:opacity-70"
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
        </form>
      </div>
    </section>
  );
};

export default Contact;
