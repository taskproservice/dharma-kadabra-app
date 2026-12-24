/**
 * Contenido editorial de `/registros-akashicos`.
 *
 * Los componentes de `components/akashic/` solo presentan estos textos. Precio,
 * duración y nombre salen de `lib/data/services.ts`, la misma fuente que usa la
 * agenda, para que la página nunca anuncie algo distinto de lo que se reserva.
 */

import { services } from "../lib/data/services.ts";

/** Id del servicio en la agenda: es el `serviceId` que recibe la API. */
export const akashicServiceId = "registros-akashicos" as const;

/** Anticipo que confirma la reserva, en porcentaje. */
const ANTICIPO_PCT = 20;

const lectura = services.find((service) => service.id === akashicServiceId)!;
const mxn = (monto: number) => `$${monto.toLocaleString("es-MX")} MXN`;

const duracion = lectura.duration;
const duracionLarga = duracion.replace("min", "minutos");
const precio = mxn(lectura.price);
const anticipo = mxn(Math.round((lectura.price * ANTICIPO_PCT) / 100));

// Forma canónica pedida para los botones de reserva; `/agenda` acepta el slug
// `akashicos` (lo resuelve `safeService`) y preselecciona la lectura.
export const akashicAgendaHref = "/agenda?servicio=akashicos";

export const akashicContent = {
  seo: {
    title: "Lectura de Registros Akáshicos · Dharma Kadabra",
    description:
      "La memoria del alma. Una lectura guiada para escuchar sus respuestas, traer luz a tus encrucijadas y reconectar con tu verdad interior.",
  },

  hero: {
    eyebrow: `Lectura · ${duracion}`,
    titleLead: "Lectura de Registros",
    titleAccent: "Akáshicos",
    subtitle: `${lectura.essence}.`,
    text: lectura.description,
    price: precio,
    duration: duracion,
    primaryCta: "Reserva tu sesión",
    secondaryCta: "Conoce el método completo",
  },

  question: {
    title: "Prepara tu pregunta",
    label: "Escribe la pregunta que llevarías a tu sesión",
    placeholder: "¿Qué necesito comprender?",
    open: "Abrir el registro",
    close: "Cerrar el registro",
    pageLabel: "Tu registro",
    pageNote: "Respira. Llévala a tu sesión.",
    privacy: "Tu pregunta no se guarda ni se envía.",
  },

  /** El párrafo del hero, frase por frase, al ritmo del scroll. */
  memory: {
    eyebrow: "La memoria del alma",
    hint: "Sigue bajando",
    phrases: [
      ["Todo lo que tu alma", "ha vivido y aprendido"],
      ["habita en", "una memoria sutil."],
      ["Abrimos ese espacio", "para escuchar sus respuestas,"],
      ["traer luz", "a tus encrucijadas"],
      ["y reconectar con", "tu verdad interior."],
    ],
  },

  introduction: {
    eyebrow: "Para entender la lectura",
    titleLead: "¿Qué son los",
    titleAccent: "Registros Akáshicos?",
    paragraphs: [
      "Distintas tradiciones espirituales hablan de un campo sutil donde queda registrado todo lo que un alma ha vivido y aprendido. A esa memoria se le conoce como los Registros Akáshicos.",
      "Esta lectura es una conversación guiada para acercarte a esa memoria con respeto y calma: no para predecir, sino para escuchar lo que ya vive en ti y mirarlo con más claridad.",
    ],
  },

  method: {
    eyebrow: "Método",
    titleLead: "Un método sereno para",
    titleAccent: "abrir el registro",
    steps: [
      {
        number: "01",
        title: "Intención",
        text: "Comenzamos nombrando lo que te trae: una pregunta, un momento de encrucijada o simplemente la curiosidad de escuchar tu memoria.",
      },
      {
        number: "02",
        title: "Meditación guiada",
        text: "Con una respiración pausada y un espacio en calma, descendemos al silencio donde la memoria del alma se vuelve audible.",
      },
      {
        number: "03",
        title: "Escucha y lectura",
        text: "Comparto lo que emerge — imágenes, palabras, sensaciones — y lo exploramos juntos, sin juicios y sin imponer significados.",
      },
      {
        number: "04",
        title: "Integración",
        text: "Cerramos traduciendo lo escuchado a tu vida presente: qué mirar, qué soltar y qué paso dar con lo que ahora comprendes.",
      },
    ],
  },

  benefits: {
    eyebrow: "Lo que abre esta sesión",
    titleLead: "Tres",
    titleAccent: "intenciones",
    titleTail: "para tu lectura",
    items: [
      {
        number: "I",
        title: "Escuchar sus respuestas",
        text: "Abrimos el espacio para que tu memoria sutil responda a lo que hoy necesitas comprender.",
      },
      {
        number: "II",
        title: "Traer luz a tus encrucijadas",
        text: "Miramos con claridad esas decisiones y momentos en los que no sabes hacia dónde ir.",
      },
      {
        number: "III",
        title: "Reconectar con tu verdad interior",
        text: "Volvemos al centro: a lo que sabes de ti cuando todo lo demás hace silencio.",
      },
    ],
    disclaimer:
      "La lectura es un espacio de acompañamiento y reflexión. No sustituye el consejo médico, psicológico o legal, ni decide por ti.",
  },

  process: {
    eyebrow: "El camino",
    titleLead: "Así es",
    titleAccent: "tu sesión",
    steps: [
      {
        number: "01",
        title: "Prepara tu pregunta",
        text: "Antes de tu cita, escribe en el registro lo que necesitas comprender. Es tu intención: no se guarda ni se envía.",
      },
      {
        number: "02",
        title: "Aparta tu sesión",
        text: `Elige guía y horario en la agenda. Apartar no tiene costo ahora; el anticipo (${ANTICIPO_PCT} %) se confirma contigo después.`,
      },
      {
        number: "03",
        title: "Vive tu lectura",
        text: `${duracionLarga} uno a uno, presencial en el estudio o por videollamada, para escuchar, traer luz y reconectar.`,
      },
    ],
  },

  guide: {
    eyebrow: "Quien te acompaña",
    name: "Paola Hernández",
    role: "Fundadora · Canalizadora de energía",
    text: "Tu lectura se vive uno a uno, en un espacio de escucha y claridad. Puedes elegir a tu guía al apartar tu sesión en la agenda.",
    photo: "/media/colaboradores/paola-hernandez.webp",
    focus: "50% 24%",
  },

  faq: {
    eyebrow: "Antes de reservar",
    titleLead: "Preguntas",
    titleAccent: "frecuentes",
    items: [
      {
        question: "¿Cuánto dura la lectura?",
        answer: `${duracionLarga}, en una sesión uno a uno con tu guía.`,
      },
      {
        question: "¿Cuánto cuesta?",
        answer: `${precio}. Apartar tu espacio no tiene costo ahora: el anticipo (${ANTICIPO_PCT} %, ${anticipo}) se confirma contigo después.`,
      },
      {
        question: "¿Es presencial o en línea?",
        answer:
          "Presencial en el estudio (Tijuana, Baja California) o por videollamada, según lo que necesites. Sesiones presenciales para locales y foráneas solo en la ciudad de Tijuana, Baja California.",
      },
      {
        question: "¿Qué hago con mi pregunta?",
        answer:
          "Escríbela aquí para aterrizar tu intención y llévala a tu sesión. No se guarda ni se envía: es solo para ti.",
      },
      {
        question: "¿Cómo aparto mi sesión?",
        answer: "En la agenda digital eliges servicio, guía y horario en un mismo lugar.",
        link: { label: "Abrir la agenda digital", href: akashicAgendaHref },
      },
    ] as { question: string; answer: string; link?: { label: string; href: string } }[],
  },

  booking: {
    titleLead: "Tu alma ya tiene",
    titleAccent: "las respuestas",
    text: `${precio} · ${duracion} · presencial o por videollamada`,
    cta: "Reserva tu sesión",
    modalCta: "Reservar sin salir de aquí",
  },

  /**
   * NOTA de adaptación: el previo (`DK_AKASHICOS_PREVIO.html`) cierra con la
   * tarjeta «También puede acompañarte → Lectura de Runas». Aquí NO se porta:
   * en main la regla es que `/registros-akashicos` va SIN runas (sin mención
   * ni enlaces, lo verifica `tests/akashic-page.test.mjs`), y la cabecera real
   * con `sinRunas` sigue la misma convención. El enlace cruzado vive en el
   * menú y en `/lecturas`, no en esta página.
   */
};
