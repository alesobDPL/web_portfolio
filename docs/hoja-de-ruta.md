# Hoja de ruta · portfolio_web

[Volver al inicio](00-inicio.md)

Estado: **Aprobado** para F1 (2026-12-15) y F2 (2026-12-25), que ya están en producción, y para F3 (2026-12-28); lo demás es **Propuesto**. Dice **qué** se construye y en qué orden, sin detalle de implementación.

## Funcionalidades

| # | Funcionalidad | Depende de | Terminada cuando | Estado | Spec · Plan · Rama |
| --- | --- | --- | --- | --- | --- |
| F1 | Rediseño bilingüe (EN/ES), hero de texto, casos de estudio de proyectos reales, solo formulario de contacto | — | El sitio en www.alejandrosobarzo.cl muestra EN por defecto, cambia a ES y el formulario envía | en main | PR #1 y PR #2 en GitHub (`redesign-portfolio`, `fix-www-urls`) |
| F2 | Mejora integral: una URL por idioma pre-renderizada, móvil, textos exactos, formulario accesible, pruebas y CI | F1 | Se cumple "Terminada cuando" del spec | en main | [Spec](superpowers/specs/2026-12-24-mejora-integral-design.md) · [Plan](superpowers/plans/2026-12-25-mejora-integral.md) · `feat/mejora-integral` |
| F3 | Ticketera como proyecto 01, en los dos idiomas | F2 | Se cumple "Terminada cuando" del spec | integrada | [Spec](superpowers/specs/2026-12-28-ticketera-design.md) · [Plan](superpowers/plans/2026-12-28-ticketera.md) · `feat/ticketera` |

<!-- Estados: pendiente | diseño | plan | en curso | integrada | en main | descartada. -->

## Fuera del MVP

- Añadir un proyecto nuevo cuando esté listo: editar `works` en `src/content.js` y su captura en `src/assets/works/`.
- Analítica ligera respetuosa con la privacidad (sin cookies), si hace falta medir visitas.
