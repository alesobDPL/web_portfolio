# Arquitectura

[Volver al inicio](../00-inicio.md)

Estado: **Aprobado** (2026-12-15), según lo que está en producción.

## Visión general

Sitio estático de una sola página. Vite construye `index.html` + `src/` a `dist/`; Vercel lo publica en cada push a `main`. No hay backend: el formulario de contacto llama a EmailJS desde el navegador con la clave pública.

```
index.html ─ main.jsx ─ LangProvider (i18n.jsx)
                          └─ App.jsx ─ Header · Hero · Works(Plate) · Stack · About · Contact · Footer
                                         └─ leen el texto de content.js según el idioma
Contact ──► EmailJS (variables VITE_* en tiempo de build)
```

## Convenciones

- **Contenido:** todo el texto vive en `src/content.js`. Los datos que no dependen del idioma (`works`, `links`) se comparten, y la copia va en `copy.en` / `copy.es`. Ver [ADR-001](../decisiones/ADR-001-sitio-bilingue.md).
- **Idioma:** inglés por defecto; el botón EN/ES del Header cambia el idioma, guarda la elección en `localStorage` y actualiza `<html lang>`.
- **Estilo:** Tailwind con la paleta monocroma y la tipografía (Schibsted Grotesk, local en `src/assets/fonts/`) definidas en `tailwind.config.cjs` y `src/index.css`. El contexto de diseño está en `PRODUCT.md`.
- **SEO:** canonical, Open Graph y sitemap apuntan a `https://www.alejandrosobarzo.cl/`, porque el dominio sin www redirige a www.
- **Secretos:** solo variables `VITE_*` de EmailJS, que por diseño son públicas en el bundle. Nada privado en el frontend.

Las reglas de alcance, calidad y proceso están en los [criterios de desarrollo](criterios-desarrollo.md).
