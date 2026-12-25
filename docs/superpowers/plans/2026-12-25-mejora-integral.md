# F2 · Mejora integral: plan de implementación

[Volver al inicio](../../00-inicio.md) · [Planes](README.md)

**Estado:** Aprobado (2026-12-25). El propietario aprobó el diseño y pidió ejecutar hasta terminar sin consultas intermedias.

**Goal:** Publicar el portfolio como dos páginas pre-renderizadas (`/` y `/es/`), usables en móvil, con formulario accesible, pruebas, CI y sin vulnerabilidades conocidas.

**Architecture:** Vite construye el cliente y un bundle de servidor; `scripts/prerender.mjs` escribe un HTML por idioma y el navegador lo hidrata. La URL decide el idioma y el cambio EN/ES ocurre sin recargar, con `history.pushState`. No hay router ni dependencias nuevas de ejecución.

**Tech Stack:** React 18, Vite 8, Tailwind 3, EmailJS 5, Playwright, GitHub Actions, Vercel.

**Spec:** [2026-12-24-mejora-integral-design.md](../specs/2026-12-24-mejora-integral-design.md)

**Ejecución:** subagentes Sonnet 5.6 (esfuerzo alto) en lugar de Codex, por indicación del propietario (2026-12-25), solo mientras Codex no esté disponible. La sesión audita cada entrega e integra en `feat/mejora-integral`.

## Global Constraints

- React se queda en 18 y Tailwind en 3. Dependencias nuevas: solo las de la última sección.
- Todo texto visible o accesible va en `src/content.js`, en `copy.en` y `copy.es`.
- Paleta monocroma y composición actuales: no se rediseña nada.
- Ninguna prueba envía correos: `https://api.emailjs.com/**` está siempre interceptado.
- Sin email visible, CV, experiencia ni foto. Nunca leer ni imprimir `.env`.
- Identificadores en inglés. Commits en inglés, en la rama asignada. Sin push.
- No tocar `docs/`, `CLAUDE.md` ni `AGENTS.md`. Solo los archivos de la tarea.

## Review Focus

1. **Enviar el formulario antes de que cargue el JavaScript:** los datos no pueden acabar en la URL (T4).
2. **Cambiar de idioma con el formulario a medio escribir:** no se pierde lo escrito ni la posición (T2, T4).
3. **Visitar el sitio un año después del build:** el año del pie es el actual y no hay error de hidratación (T2).
4. **Botón atrás tras cambiar de idioma:** vuelve al idioma anterior en texto, `lang` y título (T2).
5. **Un gestor de contraseñas rellena el campo trampa:** la persona ve un error con alternativa, nunca un falso "enviado" (T4).

---

### T1: Herramientas, pruebas y CI

**Files:** Modify `package.json`, `package-lock.json`, `vite.config.js`, `.gitignore`. Delete `.eslintrc.cjs`. Create `eslint.config.js`, `playwright.config.js`, `vercel.json`, `.github/workflows/ci.yml`, `tests/fixtures.js`, `tests/smoke.spec.js`.

**Produces:**
- `tests/fixtures.js` exporta `test` y `expect`. `test` intercepta EmailJS (responde 200 `OK`) y añade dos fixtures: `emails` (array con el cuerpo JSON de cada envío) y `problems` (array de errores de consola, `pageerror` y violaciones de CSP).
- `npm test` (Playwright, incluye build) y `npm run lint`. Puerto en `process.env.PORT`, por defecto 4173.

- [ ] Actualizar a Vite 8 y `@vitejs/plugin-react` 6, `@emailjs/browser` 5, ESLint 9 con configuración plana y las mismas reglas, y el resto dentro de su versión mayor. `npm audit` da `found 0 vulnerabilities`.
- [ ] `vercel.json`: `"trailingSlash": true` y, para `/(.*)`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` y `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://api.emailjs.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.
- [ ] `vite.config.js`: `preview.headers` se lee de `vercel.json`, para que las pruebas corran con la CSP real. Define `__BUILD_YEAR__` con el año del build.
- [ ] Playwright: Chromium, proyectos `desktop` (1440×900) y `mobile` (375×812), `fullyParallel`, servidor = build + preview con `VITE_*` ficticias.
- [ ] `tests/smoke.spec.js`: la página carga, muestra los cuatro `h3` de proyectos y `problems` queda vacío.
- [ ] CI en cada PR y push a `main`: trabajos paralelos `lint`, `test` y `audit`, Node 24, permisos `contents: read`.

### T2: Dos idiomas con URL propia, pre-render, SEO y textos

**Files:** Modify `index.html`, `src/main.jsx`, `src/App.jsx`, `src/i18n.jsx`, `src/content.js`, `src/index.css`, `src/components/Header.jsx` (solo el selector y la etiqueta de `nav`), `src/components/Footer.jsx`, `src/components/Works.jsx` (solo quitar `scroll-mt-20`), `public/sitemap.xml`, `package.json` (`build`, `engines`), `vite.config.js`. Create `src/entry-server.jsx`, `src/head.js`, `scripts/prerender.mjs`, `public/apple-touch-icon.png`, `tests/languages.spec.js`, `tests/seo.spec.js`.

**Produces:**
- `src/i18n.jsx`: `localePath(lang)` → `'/'` o `'/es/'`; `langFromPath(pathname)` → `'en' | 'es'`; `<LangProvider initialLang>`; `useLang()` → `{ lang, setLang, t }`.
- `src/entry-server.jsx`: `render(lang)` → HTML de la app. `src/head.js`: `headTags(lang)` → etiquetas del `<head>`.
- Todas las claves nuevas de `content.js` que usan T3, T4 y T5 (tabla siguiente).

| Clave en `copy.*` | en | es |
| --- | --- | --- |
| `nav.label` | Main | Principal |
| `nav.menu` | Menu | Menú |
| `hero.live` | Live demo | Demo en vivo |
| `contact.errors.nameRequired` | Enter your name. | Escribe tu nombre. |
| `contact.errors.emailRequired` | Enter your email address. | Escribe tu correo. |
| `contact.errors.emailInvalid` | Enter a valid email address, like name@example.com. | Escribe un correo válido, como nombre@ejemplo.com. |
| `contact.errors.messageRequired` | Write a message. | Escribe un mensaje. |

Los textos de `hero.statement`, `meta.description` y el último párrafo de `about.body` son los de la tabla "Contenido" del spec, literales. "Stripe" pasa del grupo `delivery` a `backend`.

- [ ] Pruebas primero, sobre la respuesta HTTP sin JavaScript: `/` y `/es/` contienen los cuatro proyectos y su propio `h2` de proyectos ("Selected work" / "Proyectos"), `lang`, título, descripción, canonical (`https://www.alejandrosobarzo.cl/` y `…/es/`), tres `hreflang` (`en`, `es`, `x-default` → `/`), OG con `og:locale` propio e imagen `/og.png` o `/og-es.png`, y un JSON-LD `Person` que se puede parsear. Cada recurso local enlazado responde 200, salvo `/og-es.png`, que llega en T6.
- [ ] JSON-LD: `name`, `url`, `jobTitle`, `alumniOf` (Universidad del Bío-Bío), `address.addressCountry` `CL`, `sameAs` (GitHub y LinkedIn). Nada más.
- [ ] El selector son enlaces `<a href lang hreflang>` con `aria-current="true"` en el activo. Un clic normal cambia el idioma sin recargar, con `pushState(localePath(lang) + location.hash)`, conservando el scroll; con Ctrl, Cmd, Shift o botón central actúa el navegador. `popstate` sincroniza el idioma desde la URL. Al cambiar se actualizan `lang`, título y descripción. Se elimina `localStorage`.
- [ ] Pruebas: cambio en ambos sentidos, atrás, clic con el hash `#stack`, scroll conservado, `/es/` directo sin parpadeo en inglés, `problems` vacío en ambas rutas.
- [ ] `build` = cliente, bundle de servidor en `dist-ssr/` y `scripts/prerender.mjs`, que escribe `dist/index.html` y `dist/es/index.html`, precarga la fuente latina y borra `dist-ssr/`. Falla con código distinto de 0 si algún marcador queda sin reemplazar. `npm run dev` sigue sirviendo `/` y `/es/`.
- [ ] Pie: el primer render usa `__BUILD_YEAR__` y un efecto pone el año real. Prueba con el reloj en 2031: muestra 2031 y `problems` vacío.
- [ ] `vite.config.js`: el preview responde 404 a lo que no existe (`appType: "mpa"` solo con `isPreview`), para que las pruebas detecten archivos ausentes. `package.json`: `engines.node` `>=22.12.0`, la versión mínima de Vite 8, para que Vercel no use una anterior.
- [ ] `scroll-padding-top: 4rem` y sin `scroll-mt-20` duplicado: `#contact` queda justo bajo la cabecera. Sitemap con las dos URLs y sus alternativas. Icono de 180×180 generado desde `favicon.svg`.

### T3: Menú móvil

**Files:** Modify `src/components/Header.jsx`, `src/index.css`. Create `tests/menu.spec.js`.

- [ ] Pruebas (proyecto `mobile`): el botón "Menu" abre un panel con las cuatro secciones, GitHub y LinkedIn; `aria-expanded` y `aria-controls` correctos; elegir una sección cierra el panel y la muestra; Escape cierra y devuelve el foco al botón; pasar a 1024 px lo cierra; cada control de cabecera y panel mide al menos 44×44 px; sin scroll horizontal a 320 y 375 px. En `desktop` no hay botón y la navegación no cambia.
- [ ] Implementar según el esquema del spec. En móvil, los iconos sociales solo están en el panel. Los enlaces ocultos no reciben foco.
- [ ] Con la página desplazada, recorrer la cabecera con Tab no mueve el scroll, y ningún elemento enfocado dentro de `main` queda tapado por la cabecera. Causa: `scroll-padding-top` en `html` afecta también a la cabecera fija; pasa a `scroll-margin-top` en las secciones y en los elementos enfocables de `main`.

### T4: Formulario

**Files:** Modify `src/components/Contact.jsx`, `tailwind.config.cjs`. Create `src/validateContact.js`, `tests/contact.spec.js`.

**Produces:** `validateContact({ name, email, message })` → objeto con códigos de error por campo (`'required' | 'invalid'`), vacío si es válido. Recorta espacios.

- [ ] Pruebas: envío vacío muestra tres errores en el idioma del sitio, no envía nada y enfoca el nombre; correo inválido; valores de solo espacios; error al salir de un campo con contenido inválido, pero no al salir de uno vacío; los errores se traducen al cambiar de idioma y lo escrito se conserva; envío correcto manda un correo con los valores recortados y vacía el formulario; un 500 conserva lo escrito y enlaza LinkedIn; doble clic envía una sola vez; el campo trampa relleno no envía y muestra el error, no el éxito; todo el flujo con teclado.
- [ ] El formulario lleva `noValidate`, `method="post"` y el botón deshabilitado hasta la hidratación. Prueba sin JavaScript: el botón está deshabilitado. Lo escrito o autocompletado antes de la hidratación se conserva y se envía.
- [ ] Guardar códigos de error, no textos. `aria-invalid` y `aria-describedby` por campo. El campo trampa se llama `hp_field`, está fuera de pantalla, con `tabIndex={-1}`, `autoComplete="off"` y `aria-hidden` en su contenedor.
- [ ] Token `room.field: '#7b8087'` para el borde de los campos. Los errores se distinguen por texto y borde `wall`, sin color nuevo.

### T5: Proyectos y hero

**Files:** Modify `src/components/Works.jsx`, `src/components/Hero.jsx`, `src/components/Plate.jsx`. Create `tests/works.spec.js`.

- [ ] Pruebas: en `/` las demos apuntan a `…/en` y en `/es/` a `…/es`; la lista del hero marca "Live demo" / "Demo en vivo" solo en FlowDesk y PhoneCaseMaker; a 375 px el terminal de Rastro usa al menos 12 px, su contenido no desborda la caja en ningún eje y muestra las seis filas con `column`, `verdict` y `conf.`, sin `category`; a 1440 px conserva `category` y la proporción 16:10; a 768 y 1024 px tampoco se corta.
- [ ] Un solo `<pre>`: la columna `category` se oculta bajo 640 px. Bajo `sm` el terminal no tiene proporción fija y ajusta las líneas largas.

### T6: Imagen social, accesibilidad y README

**Files:** Modify `public/og.png`, `README.md`, `package.json` (script `og`). Create `public/og-es.png`, `scripts/og.mjs`, `tests/a11y.spec.js`.

- [ ] `npm run og` captura el hero a 1200×630 en ambos idiomas y escribe las dos imágenes.
- [ ] `tests/a11y.spec.js`: axe sin violaciones WCAG 2.2 AA en `/` y `/es/`, en los dos tamaños, con el menú abierto y con errores en el formulario. `/og-es.png` responde 200.
- [ ] README: rutas, pre-render, pruebas y CI.
- [ ] Flecos de la integración del lote 2: campos de solo lectura mientras se envía, para no perder lo que se escriba entonces; margen de 4,5rem en los elementos enfocables de `main`; quitar de `tests/menu.spec.js` la excepción a 320 px y de `tests/contact.spec.js` el caso de `scroll-padding-top`, que ya no existe; corregir el comentario de `clickInPlace`; 120 s de espera del servidor de pruebas.

## Lotes

| Lote | Tareas | Archivos que tocan | Pruebas existentes que cambia | Depende de |
| --- | --- | --- | --- | --- |
| 0 | T1 | Configuración, `tests/fixtures.js`, `tests/smoke.spec.js` | — | — |
| 1 | T2 | i18n, contenido, build, `index.html`, Footer; partes de Header y Works | — | Lote 0 |
| 2 | T3 · T4 · T5 | Header, `src/index.css` · Contact, Tailwind, validación · Works, Hero, Plate | — | Lote 1 |
| 3 | T6 | Imágenes, README, axe; flecos en Contact, `src/index.css` y Playwright | `tests/{seo,menu,contact,languages}.spec.js` | Lote 2 |

## Dependencias nuevas

`@playwright/test` · `@axe-core/playwright` · `@eslint/js` · `globals`
