# F2 · Mejora integral del portfolio

[Volver al inicio](../../00-inicio.md) · [Specs](README.md)

**Estado:** Aprobado (2026-12-25).

## Intención

Quien llega desde un CV o LinkedIn decide en uno o dos minutos si Alejandro entrega software terminado. El diseño actual ya cuenta bien esa historia; lo que falla son detalles que la contradicen. F2 los corrige sin rediseñar.

## Hallazgos

Medidos el 2026-12-24 en el sitio en vivo (375 y 1440 px), en el código y en una copia temporal de las dependencias.

| # | Hallazgo | Evidencia | Prioridad |
| --- | --- | --- | --- |
| H1 | El HTML llega vacío: sin JavaScript no hay contenido | `<div id="root"></div>` en la respuesta de producción | Alta |
| H2 | La versión en español no se puede enlazar ni indexar | Una sola URL; el idioma vive en `localStorage` | Alta |
| H3 | En móvil no hay menú y la página mide unas 11 pantallas | `nav` con `display: none`; 9103 px de alto a 375 px | Alta |
| H4 | El texto promete más de lo que hay | El hero dice que los productos quedan en línea y la descripción SEO dice "with live demos"; solo 2 de 4 tienen demo | Alta |
| H5 | En móvil el terminal de Rastro se corta y casi no se lee | Contenido de 226 px en una caja de 156 px; letra de 8,8 px | Alta |
| H6 | Los bordes del formulario casi no se ven | Contraste 1,44:1; WCAG 1.4.11 pide 3:1 | Alta |
| H7 | Los avisos del formulario salen en el idioma del navegador, no en el del sitio | Validación nativa con `required` | Media |
| H8 | Las demos se abren en un idioma distinto al del sitio | Los enlaces no llevan idioma; PhoneCaseMaker redirigió a `/es`. Ambas demos responden en `/en` y `/es` | Media |
| H9 | 23 vulnerabilidades en herramientas de desarrollo, 3 críticas; ninguna en producción | `npm audit`. Actualizar sin cambios mayores deja 3 (1 crítica); el resto exige Vite 8 | Media |
| H10 | El repo no tiene pruebas ni CI, aunque el sitio dice "tests, documentation and a demo" | Sin suite ni `.github/` | Media |
| H11 | Faltan datos estructurados, `hreflang`, icono para iOS y cabeceras de seguridad (salvo HSTS) | `index.html` y cabeceras de respuesta | Media |
| H12 | Detalles: "Stripe" está en "Testing & delivery"; `aria-label="Main"` no se traduce; la fuente se descubre tarde; al saltar a una sección asoma la anterior | `content.js`, `Header.jsx`, `index.css` | Baja |

## Objetivos

1. Contenido completo en el HTML, en inglés (`/`) y en español (`/es/`), cada uno con su título, descripción y Open Graph.
2. Navegación y lectura cómodas a 375 px.
3. Ninguna frase del sitio que el visitante pueda desmentir con un clic.
4. Formulario accesible y en el idioma elegido.
5. Pruebas de los flujos principales, en CI, y 0 vulnerabilidades conocidas en `npm audit`.

## Fuera de alcance

- Rediseño visual, color, modo oscuro o animaciones nuevas. La paleta monocroma y la metáfora de exposición se mantienen.
- CV, experiencia laboral, foto, email visible (decisiones del 2026-12-15).
- Backend, analítica, blog, React 19 y Tailwind 4: no resuelven ningún hallazgo.
- Demos en línea de Rastro y DocSense: son trabajo de esos repositorios.

## Enfoques

| Enfoque | A favor | En contra |
| --- | --- | --- |
| **A. Pre-render con Vite en `/` y `/es/`** (recomendado) | Resuelve H1 y H2, conserva los componentes y no añade dependencias de ejecución. Comprobado: la app actual ya se renderiza en servidor sin errores, con los cuatro proyectos | Un script de build propio, pequeño |
| B. Migrar a Astro o Next.js | Rutas y SEO de serie | Reescribe un sitio que funciona para servir dos páginas |
| C. Solo parches, sin rutas | Lo más corto | Deja H1 y H2 sin resolver |

**A cambia el [ADR-001](../../decisiones/ADR-001-sitio-bilingue.md)**, que mantuvo una sola URL. El propio ADR prevé este paso si hace falta SEO en español. Al aprobar, un ADR-002 lo sustituye en ese punto; el inglés sigue siendo el idioma por defecto.

## Diseño

### Idioma y pre-render (H1, H2, H11)

- La URL decide el idioma. `/` es inglés y `/es/` es español. Nunca se redirige según el navegador.
- EN/ES pasan de botones a enlaces reales, con `hreflang` y `aria-current`, y conservan la sección (`#work`).
- Deja de usarse `localStorage`: con dos URLs, una preferencia guardada podría contradecir el enlace compartido.
- El build genera ambos HTML desde `content.js`, con `lang`, título, descripción, canonical propio, `hreflang` (`en`, `es`, `x-default`), Open Graph y JSON-LD `Person` con solo datos ya públicos en el sitio.
- El sitemap lista las dos URLs. Se añaden `apple-touch-icon` y la precarga de la fuente latina.

### Móvil (H3, H5)

```
┌───────────────────────────────┐
│ Alejandro Sobarzo   EN/ES Menú│
├───────────────────────────────┤
│ Proyectos                     │
│ Stack                         │  panel bajo la cabecera, solo < 768 px
│ Sobre mí                      │
│ Contacto                      │
│ GitHub ↗        LinkedIn ↗    │
└───────────────────────────────┘
```

- Botón con texto "Menu"/"Menú", `aria-expanded` y `aria-controls`. Se cierra al elegir, con Escape (el foco vuelve al botón) y al pasar a escritorio.
- GitHub y LinkedIn pasan al panel en móvil. Los controles de la cabecera y del panel miden al menos 44 px en móvil.
- Bajo 640 px, el terminal muestra `column`, `verdict` y `conf.`, crece según su contenido y usa letra de 12 px o más. Nada se corta.

### Contenido (H4, H8, H12)

| Dónde | Inglés | Español |
| --- | --- | --- |
| Hero | I build complete products, from the data model and the API to the interface and the deploy. The code is public, and two of them are live for you to try. | Construyo productos completos, desde el modelo de datos y la API hasta la interfaz y el despliegue. El código es público y dos están en línea para que los pruebes. |
| Descripción SEO y OG | Full-stack developer in Chile. Four complete products with public source code, two of them live: Rastro, FlowDesk, DocSense and PhoneCaseMaker. | Desarrollador full stack en Chile. Cuatro productos completos con código público, dos de ellos en línea: Rastro, FlowDesk, DocSense y PhoneCaseMaker. |
| Sobre mí, último párrafo | I work across the stack and I care about finishing: tests, documentation and code anyone can read. | Trabajo en todo el stack y me importa terminar: pruebas, documentación y código que cualquiera pueda leer. |

- La lista del hero marca los proyectos con demo: "Live demo" / "Demo en vivo", en texto.
- Cada demo se abre en el idioma del sitio (`/en` o `/es`).
- "Stripe" pasa a "Backend". La etiqueta de la navegación se traduce. El desplazamiento a secciones se ajusta a la altura de la cabecera.

### Formulario (H6, H7)

- Nuevo token `room-field` `#7b8087` para el borde de los campos, al menos 3:1 sobre `room` y `room-raised`.
- Mensajes propios en EN/ES junto a cada campo, con `aria-invalid` y `aria-describedby`. Se valida al enviar y, después, al salir de un campo con contenido. Al fallar, el foco va al primer campo con error.
- Si el envío falla, se conserva lo escrito. Un campo trampa invisible descarta envíos automáticos simples.
- Mientras envía, no se puede enviar dos veces.

### Calidad y seguridad (H9, H10, H11)

- Vite 8 y su plugin de React; el resto, a la última versión compatible con React 18 y Tailwind 3.
- Playwright con EmailJS simulado: nunca envía correos reales. GitHub Actions ejecuta lint, build, pruebas y `npm audit` en cada PR, en trabajos paralelos.
- `vercel.json` con CSP (permite solo el propio sitio y `api.emailjs.com`), `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`. La CSP se comprueba en la preview antes de producción.

## Pantallas y estados

Capturas a 375 y 1440 px, en ambos idiomas: hero; menú móvil abierto y cerrado; Rastro; formulario vacío, con errores, enviando, enviado y fallido.

## Terminada cuando

- `curl` de `/` y `/es/` devuelve los cuatro proyectos en su idioma, sin errores de hidratación en la consola.
- A 375 px se llega a cualquier sección desde la cabecera, sin scroll horizontal ni texto cortado.
- El formulario se completa solo con teclado y sus errores aparecen en el idioma del sitio.
- Lint, build, pruebas y `npm audit` pasan en CI.
- El propietario confirma que llega un mensaje de prueba desde el sitio en vivo (pendiente desde F1).

## Decisiones menores tomadas en este diseño

Menú como panel y no a pantalla completa; retirar `localStorage`; no pasar a React 19 ni Tailwind 4; los textos exactos de la tabla de contenido. Todas se pueden corregir al revisar.
