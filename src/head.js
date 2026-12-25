import latinFont from './assets/fonts/schibsted-grotesk-latin.woff2?url';
import { copy, links } from './content';

const SITE = 'https://www.alejandrosobarzo.cl';
const OG = {
  en: { locale: 'en_US', image: '/og.png' },
  es: { locale: 'es_CL', image: '/og-es.png' },
};

// The URL decides the language: English at the root, Spanish under /es/.
export const localePath = (lang) => (lang === 'es' ? '/es/' : '/');

// The head values that change with the language: prerendered, and updated in place on a switch.
export const localeHead = (lang) => {
  const { title, description } = copy[lang].meta;
  const url = SITE + localePath(lang);
  const otherLocales = Object.keys(copy).filter((code) => code !== lang);
  const openGraph = [
    ['type', 'website'],
    ['url', url],
    ['title', title],
    ['description', description],
    ['image', SITE + OG[lang].image],
    ['image:width', '1200'],
    ['image:height', '630'],
    ['locale', OG[lang].locale],
    ...otherLocales.map((code) => ['locale:alternate', OG[code].locale]),
  ];
  return { title, description, url, openGraph };
};

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);

const tag = (name, attributes) =>
  `<${name} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(' ')} />`;

export const headTags = (lang) => {
  const { title, description, url, openGraph } = localeHead(lang);
  const { jobTitle } = copy[lang].meta;
  const alternates = [...Object.keys(copy).map((code) => [code, code]), ['x-default', 'en']];

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Alejandro Sobarzo',
    url: `${SITE}/`,
    jobTitle,
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad del Bío-Bío' },
    address: { '@type': 'PostalAddress', addressCountry: 'CL' },
    sameAs: [links.github, links.linkedin],
  };

  return [
    `<title>${escapeHtml(title)}</title>`,
    tag('meta', { name: 'description', content: description }),
    tag('link', { rel: 'canonical', href: url }),
    ...alternates.map(([hreflang, code]) =>
      tag('link', { rel: 'alternate', hreflang, href: SITE + localePath(code) })
    ),
    // Both languages use the latin file; preloading it spares the wait for the stylesheet.
    tag('link', { rel: 'preload', as: 'font', type: 'font/woff2', href: latinFont, crossorigin: '' }),
    ...openGraph.map(([property, content]) => tag('meta', { property: `og:${property}`, content })),
    tag('meta', { name: 'twitter:card', content: 'summary_large_image' }),
    // "<" is escaped so that no text can close the script element.
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
};

// Replaces the markers of index.html; a missing one stops the build.
export const fillTemplate = (template, lang, app = '') =>
  Object.entries({ '%lang%': lang, '<!--head-->': headTags(lang), '<!--app-->': app }).reduce(
    (html, [marker, value]) => {
      if (!html.includes(marker)) throw new Error(`index.html has no ${marker} marker`);
      // A function, so that "$" in the rendered text is not read as a replacement pattern.
      return html.replaceAll(marker, () => value);
    },
    template
  );
