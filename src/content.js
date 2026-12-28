import ticketera from './assets/works/ticketera.webp';
import flowdesk from './assets/works/flowdesk.webp';
import docsense from './assets/works/docsense.webp';
import phonecasemaker from './assets/works/phonecasemaker.webp';

export const links = {
  github: 'https://github.com/alesobDPL',
  linkedin: 'https://www.linkedin.com/in/matsob',
};

// Facts shared by both languages.
export const works = [
  {
    id: 'ticketera',
    title: 'Ticketera',
    year: '2026',
    medium: 'TypeScript · NestJS · Next.js · RabbitMQ',
    plate: { kind: 'image', src: ticketera, width: 1440, height: 900 },
    demo: 'https://ticketera.alejandrosobarzo.cl',
    // The demo only exists in this language and has no language routes.
    demoLang: 'es',
    source: 'https://github.com/alesobDPL/ticketera-microservicios',
  },
  {
    id: 'rastro',
    title: 'Rastro',
    year: '2026',
    medium: 'Python · PostgreSQL · MySQL · OpenAI API',
    plate: { kind: 'terminal' },
    source: 'https://github.com/alesobDPL/rastro',
  },
  {
    id: 'flowdesk',
    title: 'FlowDesk',
    year: '2026',
    medium: 'TypeScript · Next.js · Fastify · PostgreSQL',
    plate: { kind: 'image', src: flowdesk, width: 1280, height: 800 },
    demo: 'https://flowdesk.alejandrosobarzo.cl',
    source: 'https://github.com/alesobDPL/flowdesk',
  },
  {
    id: 'docsense',
    title: 'DocSense',
    year: '2026',
    medium: 'Next.js · FastAPI · ChromaDB · OpenAI API',
    plate: { kind: 'image', src: docsense, width: 1440, height: 900 },
    source: 'https://github.com/alesobDPL/docsense',
  },
  {
    id: 'phonecasemaker',
    title: 'PhoneCaseMaker',
    year: '2024–2026',
    medium: 'Next.js · Prisma · PostgreSQL · Stripe',
    plate: { kind: 'image', src: phonecasemaker, width: 1280, height: 800 },
    demo: 'https://phonecase.alejandrosobarzo.cl',
    source: 'https://github.com/alesobDPL/PhoneCaseMaker',
  },
];

export const stack = [
  { key: 'languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL'] },
  { key: 'frontend', items: ['React', 'Next.js', 'Tailwind CSS'] },
  { key: 'backend', items: ['Node.js', 'Fastify', 'NestJS', 'FastAPI', 'RabbitMQ', 'REST APIs', 'Stripe'] },
  { key: 'data', items: ['PostgreSQL', 'MySQL', 'Redis', 'Prisma', 'ChromaDB'] },
  // "rag" is a key of copy.*.stack.terms: the only name here that is translated.
  { key: 'ai', items: ['OpenAI API', 'rag', 'Embeddings'] },
  { key: 'delivery', items: ['Docker', 'GitHub Actions', 'Playwright', 'Vercel'] },
];

export const copy = {
  en: {
    meta: {
      title: 'Alejandro Sobarzo · Full-stack developer',
      description:
        'Full-stack developer in Chile. Five complete products with public source code, three of them live: Ticketera, Rastro, FlowDesk, DocSense and PhoneCaseMaker.',
      jobTitle: 'Full-stack developer',
    },
    nav: { work: 'Work', stack: 'Stack', about: 'About', contact: 'Contact', skip: 'Skip to content', label: 'Main', menu: 'Menu' },
    langLabel: 'Language',
    hero: {
      role: 'Full-stack developer · Chile',
      statement:
        'I build complete products, from the data model and the API to the interface and the deploy. The code is public, and three of them are live for you to try.',
      seeWork: 'See the work',
      contact: 'Write to me',
      checklist: 'On view',
      live: 'Live demo',
    },
    work: {
      heading: 'Selected work',
      intro: 'Five products, with what I built in each one and what was hard about it. The source code is public, and three of them run live.',
      problem: 'The problem',
      built: 'What I built',
      hard: 'The hard part',
      number: 'Catalogue no.',
      year: 'Year',
      medium: 'Built with',
      demo: 'Open live demo',
      source: 'Read the source',
      synthetic: 'Illustrative output · synthetic data',
      items: {
        ticketera: {
          summary: 'A ticket shop built with microservices that shows what happens behind every purchase.',
          alt: 'Ticketera during a purchase: the payment being processed and, next to it, a console with the four steps of the purchase, the state of each service and a live log of the retries.',
          demo: 'Open live demo (in Spanish)',
          problem:
            'When ticket sales open, many people want the same seat at the same time, and the payment provider can be slow or fail. The shop can’t sell a seat twice, or keep the money for a ticket it never issued.',
          built:
            'A shop with a seat map and simulated payments. Five services, each with its own PostgreSQL database, coordinate over HTTP and RabbitMQ. A live console shows every step of the purchase and has buttons to make payments fail, slow them down or expire the reservation.',
          hard:
            'Undoing a purchase halfway through. If the payment is rejected, the seats go back on sale; if it is approved after the reservation has expired, it is refunded. In nine load tests, with up to 500 simulated buyers, no seat was ever held by two people.',
        },
        rastro: {
          summary: 'A local compliance copilot for Chile’s new personal data law, Ley 21.719.',
          problem:
            'Under the new law, companies need to know where personal data lives in their databases. Most of them can’t hand that data to a third party just to find out.',
          built:
            'A command-line tool that reads the schema and a small read-only sample of every column in PostgreSQL or MySQL, classifies each column as personal, ambiguous or non-personal with a category and a confidence, and writes HTML, Markdown or CSV reports with every value masked. It also scans source code for personal data leaking into logs and analytics calls.',
          hard:
            'Keeping the data on the user’s machine. The optional AI review only sees masked samples, can raise a verdict but never lower it, shows the exact payload in a dry run and stops at a cost cap. Detection quality is measured against a labelled synthetic dataset.',
        },
        flowdesk: {
          summary: 'Software access requests that go from request to approval to grant, with a record of every step.',
          alt: 'FlowDesk request detail: an access request with its status, the approver’s comment and the full history of each step.',
          problem:
            'Access to tools like Salesforce is often asked for in a chat and approved from memory, so nobody can say later who allowed what, or when.',
          built:
            'A workflow app with three roles. Employees request access, approvers decide with a comment, and IT grants it and closes the request, with the full history kept on each one. The interface works in English and Spanish.',
          hard:
            'Every visitor to the demo gets an isolated workspace with sample data that expires and resets itself, so anyone can try every role without seeing or breaking someone else’s data.',
        },
        docsense: {
          summary: 'Ask questions about your PDFs and check every answer against its source.',
          alt: 'DocSense answer with numbered citations, next to the PDF open at the cited page with the passage highlighted.',
          problem:
            'Chat answers about long documents are hard to trust when you can’t see where each statement came from.',
          built:
            'A workspace that organises PDFs into collections and answers questions with numbered citations. Opening a citation jumps to the exact page with the passage highlighted. It also summarises, compares documents and maps topics across a collection.',
          hard:
            'Placing each highlight where the cited text really sits on the page, saying so when the documents don’t hold enough evidence, and a demo mode that runs without an API key. Covered by end-to-end tests and CI.',
        },
        phonecasemaker: {
          summary: 'An online shop where customers design their own phone case and pay for it.',
          alt: 'PhoneCaseMaker design step: an uploaded image placed on the phone case, with colour, model and material options and the price.',
          problem:
            'A custom product needs a design step, live pricing and a payment flow that can’t be faked from the browser.',
          built:
            'The shop and the case designer started from a public YouTube tutorial. On that base I built the admin dashboard, with sample orders that signed-in visitors can see but not change, permission checks on the server, and automated tests with CI.',
          hard:
            'Recording each payment only once. Stripe can send the same event again, even twice at the same moment, so only the first one marks the order as paid and saves its addresses. The thank-you page waits for that confirmation instead of trusting the browser redirect.',
        },
      },
    },
    stack: {
      heading: 'Stack',
      intro: 'What I reach for, grouped by where it sits in a product.',
      groups: {
        languages: 'Languages',
        frontend: 'Frontend',
        backend: 'Backend',
        data: 'Data',
        ai: 'AI',
        delivery: 'Testing & delivery',
      },
      terms: { rag: 'RAG with citations' },
    },
    about: {
      heading: 'About',
      body: [
        'I studied Computer Engineering (Ingeniería de Ejecución en Computación e Informática) at Universidad del Bío-Bío, in Chile.',
        'I’m drawn to problems where the hard part isn’t the screen but what sits behind it: data that has to stay private, workflows with several people in them, answers that have to be checkable.',
        'I work across the stack and I care about finishing: tests, documentation and code anyone can read.',
      ],
    },
    contact: {
      heading: 'Have a role or a project in mind?',
      intro: 'Tell me about it. I answer every message by email.',
      name: 'Name',
      email: 'Email',
      message: 'Message',
      send: 'Send message',
      sending: 'Sending…',
      success: 'Thanks, your message is on its way. I’ll reply by email.',
      error: 'Your message couldn’t be sent. Check your connection and try again, or reach me on LinkedIn.',
      elsewhere: 'Also on',
      errors: {
        nameRequired: 'Enter your name.',
        emailRequired: 'Enter your email address.',
        emailInvalid: 'Enter a valid email address, like name@example.com.',
        messageRequired: 'Write a message.',
      },
    },
    footer: { built: 'Designed and built by Alejandro Sobarzo.' },
  },

  es: {
    meta: {
      title: 'Alejandro Sobarzo · Desarrollador full stack',
      description:
        'Desarrollador full stack en Chile. Cinco productos completos con código público, tres de ellos en línea: Ticketera, Rastro, FlowDesk, DocSense y PhoneCaseMaker.',
      jobTitle: 'Desarrollador full stack',
    },
    nav: { work: 'Proyectos', stack: 'Stack', about: 'Sobre mí', contact: 'Contacto', skip: 'Ir al contenido', label: 'Principal', menu: 'Menú' },
    langLabel: 'Idioma',
    hero: {
      role: 'Desarrollador full stack · Chile',
      statement:
        'Construyo productos completos, desde el modelo de datos y la API hasta la interfaz y el despliegue. El código es público y tres están en línea para que los pruebes.',
      seeWork: 'Ver proyectos',
      contact: 'Escríbeme',
      checklist: 'En exhibición',
      live: 'Demo en vivo',
    },
    work: {
      heading: 'Proyectos',
      intro: 'Cinco productos, con lo que construí en cada uno y lo que fue difícil. El código fuente es público y tres están en línea.',
      problem: 'El problema',
      built: 'Qué construí',
      hard: 'Lo difícil',
      number: 'N.º de catálogo',
      year: 'Año',
      medium: 'Hecho con',
      demo: 'Abrir la demo',
      source: 'Ver el código',
      synthetic: 'Salida ilustrativa · datos sintéticos',
      items: {
        ticketera: {
          summary: 'Una tienda de entradas hecha con microservicios que muestra lo que pasa detrás de cada compra.',
          alt: 'Ticketera durante una compra: el pago en proceso y, al lado, una consola con los cuatro pasos de la compra, el estado de cada servicio y un registro en vivo de los reintentos.',
          problem:
            'Cuando se abre una venta, muchas personas quieren el mismo asiento a la vez y la pasarela de pago puede tardar o fallar. La tienda no puede vender un asiento dos veces ni quedarse con el dinero de una entrada que no emitió.',
          built:
            'Una tienda con plano de asientos y pagos simulados. Cinco servicios, cada uno con su propia base PostgreSQL, se coordinan por HTTP y RabbitMQ. Una consola en vivo muestra cada paso de la compra y tiene botones para hacer fallar los pagos, volverlos lentos o vencer la reserva.',
          hard:
            'Deshacer una compra a medio camino. Si el pago se rechaza, los asientos vuelven a la venta; si se aprueba cuando la reserva ya venció, se reembolsa. En nueve pruebas de carga, con hasta 500 compradores simulados, ningún asiento quedó reservado por dos personas.',
        },
        rastro: {
          summary: 'Un copiloto local de cumplimiento para la nueva ley de datos personales de Chile, la Ley 21.719.',
          problem:
            'Con la nueva ley, las empresas necesitan saber dónde viven los datos personales en sus bases. La mayoría no puede entregarle esos datos a un tercero solo para averiguarlo.',
          built:
            'Una herramienta de línea de comandos que lee el esquema y una muestra pequeña, de solo lectura, de cada columna en PostgreSQL o MySQL. Clasifica cada columna como personal, ambigua o no personal, con su categoría y una confianza, y genera reportes en HTML, Markdown o CSV con todos los valores enmascarados. También revisa el código fuente en busca de datos personales que se filtran a logs y a llamadas de analítica.',
          hard:
            'Que los datos no salgan de la máquina del usuario. La revisión opcional con IA solo ve muestras enmascaradas, puede subir un veredicto pero nunca bajarlo, muestra el contenido exacto en una ejecución de prueba y se detiene en un tope de costo. La calidad de la detección se mide contra un dataset sintético etiquetado.',
        },
        flowdesk: {
          summary: 'Solicitudes de acceso a software que van de la solicitud a la aprobación y al otorgamiento, con registro de cada paso.',
          alt: 'Detalle de una solicitud en FlowDesk: una solicitud de acceso con su estado, el comentario de quien aprueba y el historial completo de cada paso.',
          problem:
            'El acceso a herramientas como Salesforce se suele pedir por chat y aprobar de memoria, y después nadie puede decir quién autorizó qué, ni cuándo.',
          built:
            'Una aplicación de flujo de trabajo con tres roles. Quien solicita pide acceso, quien aprueba decide con un comentario y TI lo otorga y cierra la solicitud, con el historial completo guardado en cada una. La interfaz funciona en inglés y en español.',
          hard:
            'Cada visitante de la demo recibe un espacio aislado con datos de ejemplo que expira y se reinicia solo, así cualquiera puede probar todos los roles sin ver ni romper los datos de otra persona.',
        },
        docsense: {
          summary: 'Haz preguntas sobre tus PDF y comprueba cada respuesta en su fuente.',
          alt: 'Respuesta de DocSense con citas numeradas, junto al PDF abierto en la página citada con el pasaje resaltado.',
          problem:
            'Es difícil confiar en las respuestas de un chat sobre documentos largos si no se ve de dónde sale cada afirmación.',
          built:
            'Un espacio de trabajo que organiza PDF en colecciones y responde con citas numeradas. Al abrir una cita, el visor salta a la página exacta con el pasaje resaltado. También resume, compara documentos y arma un mapa de temas de la colección.',
          hard:
            'Ubicar cada resaltado donde realmente está el texto citado en la página, avisar cuando los documentos no tienen evidencia suficiente y un modo demo que funciona sin clave de API. Con pruebas de punta a punta e integración continua.',
        },
        phonecasemaker: {
          summary: 'Una tienda en línea donde cada cliente diseña su propia carcasa de teléfono y la paga.',
          alt: 'Paso de diseño de PhoneCaseMaker: una imagen subida ubicada sobre la carcasa, con opciones de color, modelo y material y el precio.',
          problem:
            'Un producto personalizado necesita un paso de diseño, precios en vivo y un pago que no se pueda falsear desde el navegador.',
          built:
            'La tienda y el diseñador de carcasas partieron de un tutorial público de YouTube. Sobre esa base construí el panel de administración, con pedidos de ejemplo que los visitantes con sesión pueden ver pero no modificar, los permisos comprobados en el servidor y las pruebas automatizadas con integración continua.',
          hard:
            'Registrar cada pago una sola vez. Stripe puede enviar el mismo evento de nuevo, incluso dos veces a la vez, así que solo el primero marca el pedido como pagado y guarda sus direcciones. La página de gracias espera esa confirmación en lugar de confiar en la redirección del navegador.',
        },
      },
    },
    stack: {
      heading: 'Stack',
      intro: 'Lo que uso, agrupado según dónde va en un producto.',
      groups: {
        languages: 'Lenguajes',
        frontend: 'Frontend',
        backend: 'Backend',
        data: 'Datos',
        ai: 'IA',
        delivery: 'Pruebas y despliegue',
      },
      terms: { rag: 'RAG con citas' },
    },
    about: {
      heading: 'Sobre mí',
      body: [
        'Soy Ingeniero de Ejecución en Computación e Informática de la Universidad del Bío-Bío, en Chile.',
        'Me atraen los problemas donde lo difícil no es la pantalla sino lo que hay detrás: datos que tienen que seguir siendo privados, flujos con varias personas involucradas, respuestas que se tienen que poder comprobar.',
        'Trabajo en todo el stack y me importa terminar: pruebas, documentación y código que cualquiera pueda leer.',
      ],
    },
    contact: {
      heading: '¿Tienes un cargo o un proyecto en mente?',
      intro: 'Cuéntame. Respondo cada mensaje por correo.',
      name: 'Nombre',
      email: 'Correo',
      message: 'Mensaje',
      send: 'Enviar mensaje',
      sending: 'Enviando…',
      success: 'Gracias, tu mensaje va en camino. Te respondo por correo.',
      error: 'No se pudo enviar tu mensaje. Revisa tu conexión y vuelve a intentarlo, o escríbeme por LinkedIn.',
      elsewhere: 'También en',
      errors: {
        nameRequired: 'Escribe tu nombre.',
        emailRequired: 'Escribe tu correo.',
        emailInvalid: 'Escribe un correo válido, como nombre@ejemplo.com.',
        messageRequired: 'Escribe un mensaje.',
      },
    },
    footer: { built: 'Diseñado y desarrollado por Alejandro Sobarzo.' },
  },
};
