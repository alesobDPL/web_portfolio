# F3 · Ticketera en el portfolio: plan de implementación

[Volver al inicio](../../00-inicio.md) · [Planes](README.md)

**Estado:** Aprobado (2026-12-28). El propietario aprobó el diseño y pidió seguir hasta terminarlo.

**Goal:** La Ticketera es el proyecto 01 del portfolio, en los dos idiomas, con su captura, su demo y su código.

**Architecture:** Datos y textos en `src/content.js`. Lo único nuevo en los componentes es que una demo puede existir en un solo idioma y llevar su propio texto de enlace.

**Tech Stack:** React 18, Vite 8, Tailwind 3, Playwright.

**Spec:** [2026-12-28-ticketera-design.md](../specs/2026-12-28-ticketera-design.md)

## Global Constraints

- Los textos se copian del spec sin cambiar una letra, con apóstrofo tipográfico (’) en inglés.
- Todo texto visible o accesible va en `src/content.js`, en `copy.en` y `copy.es`.
- Sin cambios de diseño visual, de dependencias ni de `vercel.json`.
- Ninguna prueba abre las demos ni otro sitio externo.
- El repositorio de la Ticketera solo se lee.

## Review Focus

1. **Abrir la demo de la Ticketera desde `/es/` o `/`:** va a la portada, sin `/es` ni `/en`, que dan 404 (T1, `tests/works.spec.js`).
2. **Las otras dos demos:** conservan el sufijo de idioma y su texto de siempre (T1, `tests/works.spec.js`).
3. **Cinco filas en el hero a 320 px:** ninguna desborda (prueba existente `fits a 320 px screen`).
4. **El hero ya no abre con el terminal:** las láminas siguen teniendo todas la misma altura (prueba existente `keep the category and 16:10 uncut`).

### T1: Ticketera como proyecto 01

**Files:**
- Create: `src/assets/works/ticketera.webp`
- Modify: `src/content.js`, `src/components/Works.jsx`, `public/og.png`, `public/og-es.png`, `README.md`, `PRODUCT.md`
- Test: `tests/works.spec.js`, `tests/smoke.spec.js`, `tests/seo.spec.js`

**Interfaces:**
- `works[].demoLang?: 'en' | 'es'`: la demo existe solo en ese idioma y su enlace es `work.demo` sin sufijo. Sin el campo, el enlace sigue siendo `` `${work.demo}/${lang}` ``.
- `copy.<lang>.work.items.<id>.demo?: string`: texto propio del enlace a la demo. Sin él, se usa `t.work.demo`.

- [ ] **Paso 1: pruebas.** `tests/works.spec.js`, en los dos idiomas:
  - Los enlaces a demos de `#work` son tres y en este orden: Ticketera a `https://ticketera.alejandrosobarzo.cl` exacto, FlowDesk a `https://flowdesk.alejandrosobarzo.cl/<lang>` y PhoneCaseMaker a `https://phonecase.alejandrosobarzo.cl/<lang>`.
  - El texto del primero es `Open live demo (in Spanish)` en `/` y `Abrir la demo` en `/es/`; el de los otros dos, `Open live demo` y `Abrir la demo`.
  - En el hero, las filas con la marca de demo son Ticketera, FlowDesk y PhoneCaseMaker, en las posiciones 0, 2 y 4.

  `tests/smoke.spec.js`: cinco títulos, en el orden del spec. `tests/seo.spec.js`: las descripciones y frases del hero nuevas.
- [ ] **Paso 2:** `npx playwright test tests/works.spec.js tests/smoke.spec.js tests/seo.spec.js` falla por lo que falta.
- [ ] **Paso 3: captura.** Exportar la imagen del spec § Captura desde `origin/main` de la Ticketera y convertirla con `cwebp`, sin recortar ni escalar: 1440 × 900 y hasta 80 KB.
- [ ] **Paso 4: contenido.** `works`, `stack` y `copy` según el spec. En `src/components/Works.jsx`, solo el enlace a la demo.
- [ ] **Paso 5:** las pruebas del paso 2 pasan.
- [ ] **Paso 6: imágenes sociales.** `npm run og`. Las dos quedan de 1200 × 630, con la Ticketera en el hero.
- [ ] **Paso 7: textos del repositorio.** `PRODUCT.md`: una línea para la Ticketera al inicio de la lista de proyectos, en inglés. `README.md` § Content: la captura de la Ticketera sale de `apps/web/e2e/visual` de su repositorio.
- [ ] **Paso 8:** `npm run lint`, `npm test` y `npm audit` terminan sin errores.

### T2: frase exacta sobre las pruebas de carga

**Files:** Modify `src/content.js`.

- [ ] La última frase de `hard` de la Ticketera queda como en el spec, en `copy.en` y `copy.es`. Nada más cambia.
- [ ] `npm run lint` y `npm test` terminan sin errores.

## Lotes

| Lote | Tareas | Archivos que tocan | Pruebas existentes que cambia | Depende de |
| --- | --- | --- | --- | --- |
| 1 | T1 | `src/content.js`, `src/components/Works.jsx`, `src/assets/works/ticketera.webp`, `public/og.png`, `public/og-es.png`, `README.md`, `PRODUCT.md` | `tests/{works,smoke,seo}.spec.js` | — |
| 2 | T2 | `src/content.js` | — | Lote 1 |

## Dependencias nuevas

—
