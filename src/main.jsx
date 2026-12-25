import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { langFromPath } from './i18n.jsx';
import './index.css';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App initialLang={langFromPath(window.location.pathname)} />
  </React.StrictMode>
);

// The build prerenders the page; in dev the root arrives empty.
if (root.firstElementChild) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
