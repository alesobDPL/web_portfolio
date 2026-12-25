# ADR-002 · Una URL por idioma, pre-renderizada

[Decisiones](README.md) · [Inicio](../00-inicio.md)

**Estado:** Aprobado (2026-12-25)

## Contexto

El HTML llegaba vacío y el español no tenía URL: no se podía compartir ni indexar. El [ADR-001](ADR-001-sitio-bilingue.md) ya preveía pasar a rutas por idioma si hacía falta.

## Decisión

Inglés en `/` y español en `/es/`, ambos generados como HTML completo durante el build con Vite. La URL decide el idioma; no se guarda preferencia ni se redirige según el navegador.

## Alternativas consideradas

- **Migrar a Astro o Next.js:** rutas y SEO de serie, pero obliga a reescribir un sitio que funciona para servir dos páginas.
- **Mantener una sola URL:** más simple, pero deja el HTML vacío y el español sin enlazar.

## Consecuencias

- Los buscadores y las vistas previas reciben el contenido completo en ambos idiomas.
- El primer render no puede depender del navegador (fecha, tamaño, almacenamiento): rompería la hidratación.
- El build incluye un script propio, `scripts/prerender.mjs`.
