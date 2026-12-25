import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { copy } from './content';
import { fillTemplate } from './head.js';

export { localePath } from './i18n.jsx';

export const languages = Object.keys(copy);

export const render = (lang) =>
  renderToString(
    <React.StrictMode>
      <App initialLang={lang} />
    </React.StrictMode>
  );

export const renderPage = (template, lang) => fillTemplate(template, lang, render(lang));
