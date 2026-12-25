# portfolio_web

Portfolio bilingüe (EN/ES) de Alejandro Sobarzo: muestra sus proyectos reales y recibe contactos por formulario.

## Estado actual · actualizado 2026-12-25

- **Fase:** implementación de F2 (F1 en producción: https://www.alejandrosobarzo.cl)
- **Funcionalidad activa:** F2, mejora integral ([spec](superpowers/specs/2026-12-24-mejora-integral-design.md) · [plan](superpowers/plans/2026-12-25-mejora-integral.md)), en `feat/mejora-integral`.
- **Lote en curso:** ninguno; los cuatro lotes están integrados y en revisión final. Implementan subagentes Sonnet 5.6 mientras Codex no esté disponible (indicación del propietario, 2026-12-25).
- **Último avance:** rediseño publicado (EN por defecto con cambio a ES, casos de estudio de Rastro, FlowDesk, DocSense y PhoneCaseMaker, solo formulario de contacto) y proyecto adoptado con `proyecto-ordenado`.
- **Bloqueos:** ninguno.
- **Siguiente paso:** Claude: ejecutar los lotes del plan de F2, auditar e integrar en la rama.
- **Última bitácora:** `privado/bitacora/2026-12-15-1647-adopcion.md` (repo privado).

| Encargo | Lote | Estado | Siguiente paso |
| --- | --- | --- | --- |

<!-- Fases: descubrimiento | diseño | plan | implementación | revisión | despliegue.
     Este bloque es el índice; el detalle de cada encargo vive en su Seguimiento (docs/privado/encargos/).
     Mantenerlo en unas 20 líneas. Repo público: si es público, sin datos sensibles aquí. -->

## Mapa de la documentación

| Carpeta | Contenido | ¿Va a GitHub? |
| --- | --- | --- |
| [hoja-de-ruta.md](hoja-de-ruta.md) | Funcionalidades en orden, con su estado: cuánto falta para terminar | Sí |
| [arquitectura/](arquitectura/README.md) | Visión general, convenciones y [criterios de desarrollo](arquitectura/criterios-desarrollo.md) | Sí |
| [decisiones/](decisiones/README.md) | Un ADR por decisión de arquitectura | Sí |
| [superpowers/specs/](superpowers/specs/README.md) | Diseños (brainstorming) | Sí |
| [superpowers/plans/](superpowers/plans/README.md) | Planes de implementación con lotes (writing-plans) | Sí |
| [privado/](privado/README.md) | Bitácora, encargos y sus ejecuciones, pruebas, infraestructura y producto | No: repo git propio |

## Estado de las decisiones

- **Pendiente:** no hay decisión; no usarla como requisito.
- **Propuesto:** alternativa presentada, sin aprobación.
- **Aprobado:** acuerdo explícito del propietario, con fecha y contexto.
