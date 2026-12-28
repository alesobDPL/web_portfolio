# alejandrosobarzo.cl

Personal portfolio of Alejandro Sobarzo, full-stack developer. Bilingual: English and Spanish.

## Stack

React 18, Vite 8 and Tailwind CSS 3, prerendered at build time. The contact form sends through EmailJS. Tested with Playwright and axe. Deployed on Vercel.

## URLs and prerender

English lives at `/` and Spanish at `/es/`. The URL decides the language, and switching does not reload the page.

`npm run build` builds the client and a server bundle from `src/entry-server.jsx`. Then `scripts/prerender.mjs` writes one complete HTML file per language, with the head tags from `src/head.js`, and the browser hydrates it.

## Run locally

Needs Node >= 22.12.

```bash
npm install
npx playwright install chromium   # once, for test and og

npm run dev       # http://localhost:3000
npm run build     # prerendered site in dist/
npm run preview   # serves dist/ with the headers of vercel.json
npm run lint
npm test          # builds, then runs Playwright at desktop and mobile sizes
npm run og        # builds, then captures public/og.png and public/og-es.png
```

Tests never send emails: EmailJS requests are intercepted and the build under test gets placeholder `VITE_*` values. Set `PORT` to run them on a port other than 4173.

CI (`.github/workflows/ci.yml`) runs lint, the tests and `npm audit` on every pull request and every push to `main`.


The contact form reads these variables from `.env` (not committed):

```
VITE_SERVICE_ID=
VITE_TEMPLATE_ID=
VITE_PUBLIC_KEY=
VITE_TO_NAME=
VITE_TO_EMAIL=
```

## Content

All copy, in both languages, lives in `src/content.js`. Project screenshots in `src/assets/works/` are cropped from each project's own repository (`docs/assets` and `docs/img`). The Ticketera one comes from `apps/web/e2e/visual` in its repository, converted to WebP without cropping.
