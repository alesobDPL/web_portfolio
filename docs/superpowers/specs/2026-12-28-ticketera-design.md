# F3 · Ticketera en el portfolio: diseño

[Volver al inicio](../../00-inicio.md) · [Diseños](README.md)

**Estado:** Aprobado (2026-12-28). El mismo día el propietario aprobó corregir la última frase de `hard`: las pruebas de carga reservan asientos, no los pagan.

## Intención

Mostrar la Ticketera como el primer proyecto del portfolio. Tiene código público (<https://github.com/alesobDPL/ticketera-microservicios>) y demo en vivo (<https://ticketera.alejandrosobarzo.cl>), y prueba algo que los otros proyectos no: coordinar servicios y responder bien cuando algo falla.

**Terminada cuando:** en `/` y `/es/` la Ticketera es el proyecto 01, su captura abre el hero, su demo y su código abren, y todos los textos que cuentan proyectos dicen cinco, con tres en línea.

**No se hace:** cambiar el diseño visual, tocar la Ticketera, traducir su demo ni agregar otros proyectos.

## Alternativas

1. **Contenido nuevo con los componentes actuales (elegida).** El catálogo ya está hecho para crecer: datos en `src/content.js` y una captura.
2. **Una lámina propia, como el terminal de Rastro.** Más trabajo, y la captura real ya cuenta la historia.
3. **Destacar la Ticketera con otra composición.** Rompe el catálogo uniforme sin que haga falta.

## Orden y datos

Orden: Ticketera, Rastro, FlowDesk, DocSense, PhoneCaseMaker. La numeración sale sola del orden.

| Campo | Valor |
| --- | --- |
| `id` · `title` · `year` | `ticketera` · `Ticketera` · `2026` |
| `medium` | `TypeScript · NestJS · Next.js · RabbitMQ` |
| `plate` | `ticketera.webp`, 1440 × 900 |
| `demo` | `https://ticketera.alejandrosobarzo.cl` |
| `source` | `https://github.com/alesobDPL/ticketera-microservicios` |

## Enlace a la demo

La demo existe solo en español y no tiene rutas por idioma: `/en` y `/es` responden 404. Su enlace va siempre a la portada, sin sufijo. Las demos de FlowDesk y PhoneCaseMaker siguen con `/en` o `/es`.

| Página | Texto del enlace |
| --- | --- |
| `/` | Open live demo (in Spanish) |
| `/es/` | Abrir la demo |

La marca «Live demo» / «Demo en vivo» del hero no cambia y ahora sale también en la Ticketera.

## Captura

`apps/web/e2e/visual/__screenshots__/consola-reintentando-1440x900-final.png` del repositorio de la Ticketera: el pago en proceso, con la consola «Detrás de escena» reintentándolo. Se convierte a WebP sin recortar, porque ya es 16:10. Peso: hasta 80 KB, con el texto legible.

## Textos

### Ticketera, inglés

- **summary:** A ticket shop built with microservices that shows what happens behind every purchase.
- **alt:** Ticketera during a purchase: the payment being processed and, next to it, a console with the four steps of the purchase, the state of each service and a live log of the retries.
- **problem:** When ticket sales open, many people want the same seat at the same time, and the payment provider can be slow or fail. The shop can’t sell a seat twice, or keep the money for a ticket it never issued.
- **built:** A shop with a seat map and simulated payments. Five services, each with its own PostgreSQL database, coordinate over HTTP and RabbitMQ. A live console shows every step of the purchase and has buttons to make payments fail, slow them down or expire the reservation.
- **hard:** Undoing a purchase halfway through. If the payment is rejected, the seats go back on sale; if it is approved after the reservation has expired, it is refunded. In nine load tests, with up to 500 simulated buyers, no seat was ever held by two people.

### Ticketera, español

- **summary:** Una tienda de entradas hecha con microservicios que muestra lo que pasa detrás de cada compra.
- **alt:** Ticketera durante una compra: el pago en proceso y, al lado, una consola con los cuatro pasos de la compra, el estado de cada servicio y un registro en vivo de los reintentos.
- **problem:** Cuando se abre una venta, muchas personas quieren el mismo asiento a la vez y la pasarela de pago puede tardar o fallar. La tienda no puede vender un asiento dos veces ni quedarse con el dinero de una entrada que no emitió.
- **built:** Una tienda con plano de asientos y pagos simulados. Cinco servicios, cada uno con su propia base PostgreSQL, se coordinan por HTTP y RabbitMQ. Una consola en vivo muestra cada paso de la compra y tiene botones para hacer fallar los pagos, volverlos lentos o vencer la reserva.
- **hard:** Deshacer una compra a medio camino. Si el pago se rechaza, los asientos vuelven a la venta; si se aprueba cuando la reserva ya venció, se reembolsa. En nueve pruebas de carga, con hasta 500 compradores simulados, ningún asiento quedó reservado por dos personas.

### Textos que cuentan proyectos

| Clave | Inglés | Español |
| --- | --- | --- |
| `meta.description` | Full-stack developer in Chile. Five complete products with public source code, three of them live: Ticketera, Rastro, FlowDesk, DocSense and PhoneCaseMaker. | Desarrollador full stack en Chile. Cinco productos completos con código público, tres de ellos en línea: Ticketera, Rastro, FlowDesk, DocSense y PhoneCaseMaker. |
| `hero.statement` | I build complete products, from the data model and the API to the interface and the deploy. The code is public, and three of them are live for you to try. | Construyo productos completos, desde el modelo de datos y la API hasta la interfaz y el despliegue. El código es público y tres están en línea para que los pruebes. |
| `work.intro` | Five products, with what I built in each one and what was hard about it. The source code is public, and three of them run live. | Cinco productos, con lo que construí en cada uno y lo que fue difícil. El código fuente es público y tres están en línea. |

## Stack

- `backend`: Node.js, Fastify, NestJS, FastAPI, RabbitMQ, REST APIs, Stripe.
- `data`: PostgreSQL, MySQL, Redis, Prisma, ChromaDB.

## Imágenes sociales

`npm run og` regenera `public/og.png` y `public/og-es.png`, porque cambia el hero.

## Pantallas clave

Hero y ficha de la Ticketera, en `/` y `/es/`, a 375 y 1440 px. Con cinco proyectos en la lista, el hero no debe cortarse ni desbordar.

## Dependencias nuevas

—
