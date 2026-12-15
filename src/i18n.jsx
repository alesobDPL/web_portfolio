import { createContext, useContext, useEffect, useState } from 'react';
import { copy } from './content';

const STORAGE_KEY = 'lang';
const LangContext = createContext(null);

const initialLang = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'es') return stored;
  } catch {
    // Storage can be blocked; fall back to the default.
  }
  return 'en';
};

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(initialLang);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore: the choice just won't persist.
    }
  }, [lang, t]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LangContext);
