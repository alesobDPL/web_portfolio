import { createContext, useContext, useEffect, useState } from 'react';
import { copy } from './content';
import { localeHead, localePath } from './head.js';

const LangContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export { localePath };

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

  // A share menu or a reader takes these from the head, so they follow the language on screen.
  useEffect(() => {
    const { title, description, url, openGraph } = localeHead(lang);
    const set = (selector, attribute, value) => document.querySelector(selector)?.setAttribute(attribute, value);
    document.documentElement.lang = lang;
    document.title = title;
    set('meta[name="description"]', 'content', description);
    set('link[rel="canonical"]', 'href', url);
    for (const [property, content] of openGraph) set(`meta[property="og:${property}"]`, 'content', content);
  }, [lang]);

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
