# ADR-001 · Sitio bilingüe con inglés por defecto

[Decisiones](README.md) · [Inicio](../00-inicio.md)

**Estado:** Aprobado (2026-12-15). La parte de una sola URL y `localStorage` fue reemplazada por [ADR-002](ADR-002-rutas-por-idioma.md) (2026-12-25)

## Contexto

El portfolio se dirige a empresas de Chile y del extranjero. Necesita leerse en inglés y en español sin duplicar páginas ni añadir dependencias pesadas.

## Decisión

Una sola página con inglés por defecto y un botón EN/ES. Los textos de los dos idiomas están juntos en `src/content.js`, y un contexto React propio (`src/i18n.jsx`) elige el idioma y lo recuerda en `localStorage`.

## Alternativas consideradas

- **react-i18next:** muy completa, pero sobra para un sitio de una página y suma peso al bundle.
- **Rutas /en y /es:** mejor SEO por idioma, pero exige un router o un generador de páginas estáticas.
- **Detectar el idioma del navegador:** cómodo, pero cambia lo que ve el reclutador según su equipo. Se prefirió un valor por defecto estable.

## Consecuencias

- Añadir un texto obliga a escribirlo en los dos idiomas en `content.js`.
- Los buscadores indexan la versión en inglés. Si un día hace falta SEO en español, habrá que pasar a rutas por idioma.
