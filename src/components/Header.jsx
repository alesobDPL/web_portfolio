import { localePath, useLang } from '../i18n';
import { links } from '../content';
import { GitHubIcon, LinkedInIcon } from './Icons';

const Header = () => {
  const { lang, setLang, t } = useLang();
  const nav = [
    ['work', t.nav.work],
    ['stack', t.nav.stack],
    ['about', t.nav.about],
    ['contact', t.nav.contact],
  ];

  const switchLanguage = (event, code) => {
    // Modified clicks (new tab, new window, download) stay with the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setLang(code);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-wall">
      <a
        href="#main"
        className="absolute left-4 top-3 -translate-y-20 bg-ink px-3 py-2 text-sm text-wall focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <div className="mx-auto flex h-16 max-w-page items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="mr-auto font-semibold tracking-tight">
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
              {i > 0 && <span className="px-1 text-line" aria-hidden="true">/</span>}
              <a
                href={localePath(code)}
                lang={code}
                hrefLang={code}
                aria-current={lang === code ? 'true' : undefined}
                aria-label={code === 'en' ? 'English' : 'Español'}
                onClick={(event) => switchLanguage(event, code)}
                className={`px-1.5 py-2 uppercase transition-colors ${
                  lang === code ? 'text-ink underline decoration-1 underline-offset-[6px]' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {code}
              </a>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1 text-ink-2">
          <a href={links.github} className="p-2 transition-colors hover:text-ink" aria-label="GitHub">
            <GitHubIcon />
          </a>
          <a href={links.linkedin} className="p-2 transition-colors hover:text-ink" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;
