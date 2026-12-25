# Arquitectura

[Volver al inicio](../00-inicio.md)

Estado: **Aprobado** (2026-12-25, F2). Describe la rama `feat/mejora-integral`; producción sigue en F1 hasta el merge.

## Visión general

Sitio estático con dos páginas: inglés en `/` y español en `/es/`. El build genera el HTML completo de cada una y el navegador lo hidrata. No hay backend: el formulario llama a EmailJS desde el navegador con la clave pública. Ver [ADR-002](../decisiones/ADR-002-rutas-por-idioma.md).

```
npm run build
  vite build ──► dist/ (cliente)
  vite build --ssr entry-server.jsx ──► dist-ssr/ (temporal)
  scripts/prerender.mjs ──► dist/index.html · dist/es/index.html

main.jsx (hidrata) ─ App ─ LangProvider ─ Header · Hero · Works(Plate) · Stack · About · Contact · Footer
Contact ─ validateContact.js ──► EmailJS (variables VITE_* en tiempo de build)
```

## Convenciones

- **Contenido:** todo el texto vive en `src/content.js`. Los datos comunes (`works`, `links`) se comparten y la copia va en `copy.en` / `copy.es`.
- **Idioma:** lo decide la URL. EN/ES son enlaces reales; un clic normal cambia el idioma sin recargar. No se guarda preferencia.
- **Primer render:** no puede leer nada del navegador (fecha, ancho, almacenamiento), porque tiene que coincidir con el HTML generado.
- **Estilo:** Tailwind con la paleta monocroma y Schibsted Grotesk, definidos en `tailwind.config.cjs` y `src/index.css`. El contexto de diseño está en `PRODUCT.md`.
- **SEO:** `src/head.js` genera título, descripción, canonical, `hreflang`, Open Graph y JSON-LD por idioma, siempre con `https://www.alejandrosobarzo.cl`. `npm run og` regenera las imágenes sociales; hay que ejecutarlo si cambia el hero.
- **Seguridad:** `vercel.json` define la CSP y las demás cabeceras. No admite scripts ni estilos en línea; un servicio externo nuevo exige añadirlo ahí.
- **Pruebas:** Playwright y axe contra el sitio construido y con las mismas cabeceras. EmailJS siempre está interceptado. La CI ejecuta lint, pruebas y `npm audit`.
- **Secretos:** solo variables `VITE_*` de EmailJS, que por diseño son públicas en el bundle. Nada privado en el frontend.

Las reglas de alcance, calidad y proceso están en los [criterios de desarrollo](criterios-desarrollo.md).
