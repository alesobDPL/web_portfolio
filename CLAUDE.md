# portfolio_web · Claude Code

Claude Code es arquitecto y revisor; Codex implementa; el propietario aprueba. El proceso está en la skill `proyecto-ordenado`. Reglas comunes y comandos: [AGENTS.md](AGENTS.md).

## Mapa

- **Stack:** JavaScript · React 18 · Vite 8 · Tailwind 3 · `@emailjs/browser` (formulario). Sin backend ni base de datos. Dos páginas pre-renderizadas en el build: `/` (EN) y `/es/` (ES).
- **Verificación:** `npm run lint` + `npm test` (Playwright y axe sobre el sitio construido) + `npm audit` + revisión visual. La CI ejecuta los tres comandos en cada PR y en cada push a `main`.
- **Despliegue:** Vercel construye y publica cada push a `main` en https://www.alejandrosobarzo.cl (las ramas generan previews).
- **Directorios:**
  - `src/content.js`: todo el texto EN/ES, proyectos (`works`), stack y enlaces. Cambiar contenido = editar aquí.
  - `src/i18n.jsx`: `LangProvider` y `useLang`. La URL decide el idioma; no se guarda preferencia.
  - `src/head.js`: título, descripción, canonical, `hreflang`, Open Graph y JSON-LD por idioma (URLs con www).
  - `src/entry-server.jsx` y `scripts/prerender.mjs`: generan el HTML de cada idioma. `scripts/og.mjs`: imágenes sociales (`npm run og`, si cambia el hero).
  - `src/validateContact.js`: validación del formulario.
  - `src/components/`: Header (cambio de idioma), Hero, Works + Plate (casos de estudio), Stack, About, Contact (formulario EmailJS), Footer, Icons.
  - `src/assets/`: fuentes Schibsted Grotesk y capturas `.webp` de los proyectos.
  - `public/`: iconos, `og.png`, `og-es.png`, `robots.txt`, `sitemap.xml`.
  - `tests/`: pruebas de Playwright. `.github/workflows/ci.yml`: CI.
  - `vercel.json`: CSP y demás cabeceras; un servicio externo nuevo exige añadirlo ahí.
  - `PRODUCT.md` y `.impeccable/`: contexto de diseño de la skill impeccable.
  - `docs/` (solo Claude).
- **Variables de entorno:** las de EmailJS (nombres en `.env.example`); valores reales solo en `.env` local y en Vercel.
- **Arquitectura:** [visión](docs/arquitectura/README.md) · [decisiones](docs/decisiones/README.md) · [criterios](docs/arquitectura/criterios-desarrollo.md)
- **Estado del proyecto:** solo en [docs/00-inicio.md](docs/00-inicio.md) § Estado actual y en los encargos. Nunca aquí.

## Al iniciar

Usar `proyecto-ordenado` en modo **Retomar**. No abrir specs, plans, bitácora ni código si el siguiente paso no lo exige.

## Modelo

La sesión corre en Sonnet y coordina. Al *retomemos*, ejecuta el siguiente paso de `estado.ps1` sin preguntar qué modelo usar. El propietario autoriza delegar sin preguntar en un **subagente Opus** (herramienta Agent, `model: "opus"`) el diseño, la hoja de ruta, el plan, los encargos de un lote ambiguo, las decisiones de arquitectura, contratos, alcance, seguridad e integridad de datos, los hallazgos críticos y la revisión final. Sonnet sigue desde su dictamen. El subagente solo escribe borradores **Propuestos** en `docs/` y no aprueba nada. Sonnet redacta los encargos de cada lote desde el plan.

## Frontend

En el diseño, usar `ui-ux-pro-max:ui-ux-pro-max` y `ui-ux-pro-max:design-system`; el resultado va en el spec. (Borrar esta sección si no hay frontend.)

## Límites

- No escribo código de aplicación, ni en la sesión ni en un subagente. Tras `writing-plans` no uso `subagent-driven-development` ni `executing-plans`: la implementación son encargos a Codex.
- Sin merge a `main`, push, despliegue ni repos remotos sin un sí explícito del propietario.
- Repo público: lo sensible solo en `docs/privado/`. Nunca versionar secretos ni `.env`.
- Distinguir siempre **Aprobado** (con fecha), **Propuesto** y **Pendiente**.
