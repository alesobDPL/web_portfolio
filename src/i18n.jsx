import { createContext, useContext, useEffect, useState } from 'react';
import { copy } from './content';

const LangContext = createContext(null);

// The URL decides the language: English at the root, Spanish under /es/.
// eslint-disable-next-line react-refresh/only-export-components
export const localePath = (lang) => (lang === 'es' ? '/es/' : '/');

// eslint-disable-next-line react-refresh/only-export-components
export const langFromPath = (pathname) => (/^\/es(\/|$)/.test(pathname) ? 'es' : 'en');

export const LangProvider = ({ initialLang, children }) => {
  const [lang, setLangState] = useState(initialLang);
  const t = copy[lang];

  useEffect(() => {
    const followUrl = () => setLangState(langFromPath(window.location.pathname));
    window.addEventListener('popstate', followUrl);
    return () => window.removeEventListener('popstate', followUrl);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang, t]);

  // Changes language in place: the tree stays mounted, so scroll and typed text survive.
  const setLang = (next) => {
    if (next === lang) return;
    window.history.pushState(null, '', localePath(next) + window.location.hash);
    setLangState(next);
  };

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LangContext);
