import { useEffect, useRef, useState } from 'react';
import { localePath, useLang } from '../i18n';
import { links } from '../content';
import { ArrowIcon, GitHubIcon, LinkedInIcon } from './Icons';

const Header = () => {
  const { lang, setLang, t } = useLang();
  const nav = [
    ['work', t.nav.work],
    ['stack', t.nav.stack],
    ['about', t.nav.about],
    ['contact', t.nav.contact],
  ];
  // The menu below md: closed on the server and on the first render.
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      close();
      toggle.current.focus();
    };
    desktop.addEventListener('change', close);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Focus moving on to the page (by Tab, for instance) closes the menu.
  const closeOnFocusOut = ({ currentTarget, relatedTarget }) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
  };

  const switchLanguage = (event, code) => {
    // Modified clicks (new tab, new window, download) stay with the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setLang(code);
  };

  return (
    <header onBlur={closeOnFocusOut} className="sticky top-0 z-30 border-b border-line bg-wall">
      <a
        href="#main"
        className="absolute left-4 top-3 -translate-y-20 bg-ink px-3 py-2 text-sm text-wall focus:translate-y-0 max-md:py-3"
      >
        {t.nav.skip}
      </a>
      <div className="mx-auto flex h-16 max-w-page items-center gap-6 px-5 max-md:gap-0.5 sm:px-8">
        <a href="#top" className="mr-auto whitespace-nowrap font-semibold tracking-tight max-md:flex max-md:min-h-11 max-md:items-center">
          Alejandro Sobarzo
        </a>

        <nav aria-label={t.nav.label} className="hidden md:block">
          <ul className="flex gap-7 text-[0.9375rem] text-ink-2">
            {nav.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="transition-colors hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div role="group" aria-label={t.langLabel} className="flex items-center text-sm font-medium">
          {['en', 'es'].map((code, i) => (
            <span key={code} className="flex items-center">
              {i > 0 && <span className="px-1 text-line max-md:px-0" aria-hidden="true">/</span>}
              <a
                href={localePath(code)}
                lang={code}
                hrefLang={code}
                aria-current={lang === code ? 'true' : undefined}
                aria-label={code === 'en' ? 'EN, English' : 'ES, Español'}
                onClick={(event) => switchLanguage(event, code)}
                className={`px-1.5 py-2 uppercase transition-colors max-md:flex max-md:min-h-11 max-md:min-w-11 max-md:items-center max-md:justify-center ${
                  lang === code ? 'text-ink underline decoration-1 underline-offset-[6px]' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {code}
              </a>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1 text-ink-2 max-md:hidden">
          <a href={links.github} className="p-2 transition-colors hover:text-ink" aria-label="GitHub">
            <GitHubIcon />
          </a>
          <a href={links.linkedin} className="p-2 transition-colors hover:text-ink" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
        </div>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="menu-panel"
          onClick={() => setOpen(!open)}
          className="min-h-11 min-w-11 text-sm font-medium decoration-1 underline-offset-[6px] aria-expanded:underline md:hidden"
        >
          {t.nav.menu}
        </button>
      </div>

      {/* Over the page, not pushing it; it scrolls by itself when the screen is shorter than the list. */}
      <nav
        id="menu-panel"
        aria-label={t.nav.label}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100svh-4rem-1px)] overflow-y-auto border-y border-line bg-wall px-5 py-2 sm:px-8 md:hidden"
      >
        <ul>
          {nav.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} onClick={close} className="flex min-h-11 items-center">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="flex gap-7 border-t border-line pt-2">
          {[
            ['GitHub', links.github],
            ['LinkedIn', links.linkedin],
          ].map(([label, href]) => (
            <li key={label}>
              <a href={href} onClick={close} className="flex min-h-11 items-center gap-1.5 font-medium">
                {label}
                <ArrowIcon />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default Header;
