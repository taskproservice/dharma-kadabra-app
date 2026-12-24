/**
 * Textos de /planes. Fuente: `docs/references/planes/DK_PLANES_PREVIO.html`.
 *
 * Los precios de las lecturas y la duración salen de `lib/`, que es lo que cobra
 * y valida la agenda; aquí no se repiten.
 */
import { SESSION_MINUTES } from "@/lib/agenda-availability";
import { danilo } from "@/lib/data/danilo-contreras";
import { elena } from "@/lib/data/elena-naranjo";
import { MEMBERSHIP } from "@/lib/data/membership";
import { formatSessionPrice, services } from "@/lib/data/services";

const priceOf = (serviceId: string) => formatSessionPrice(services.find(({ id }) => id === serviceId)!.price);

const MIN = SESSION_MINUTES;
/**
 * Horario de atención que publica el previo. La agenda en línea termina a las
 * 18:00; el último inicio (16:30) es el mismo con cualquiera de los dos cierres.
 */
const HORARIO = { desde: "09:00", hasta: "19:00" };
const RUNAS = "/lecturas/runas";
const REGISTROS = "/lecturas/akashicos";

export const membershipPrice = `$${MEMBERSHIP.price} ${MEMBERSHIP.currency}`;
export const membershipIncludes = [
  "Una lectura de Registros Akáshicos",
  "Una lectura de Runas",
  `Atención con un colaborador · ${MIN} min`,
  "Sujeto a disponibilidad de agenda",
];

export type CeremoniaId = "ceremonia" | "bautizo" | "boda" | "medida";

export const planesContent = {
  seo: {
    title: "Planes y membresía · Dharma Kadabra",
    description: `Lecturas de Runas y Registros Akáshicos, ceremonias personalizadas y membresía anual de ${membershipPrice}. Sesiones de ${MIN} minutos.`,
  },
  horario: HORARIO,
  hero: {
    eyebrow: "Planes y servicios · Dharma Kadabra",
    lead: "Ceremonias, bautizos y bodas personalizados, lecturas de Runas y Registros Akáshicos, y atención uno a uno con quienes te acompañan. Elige un plan o arma el tuyo.",
    chips: [`${MIN} min por sesión`, `${HORARIO.desde} – ${HORARIO.hasta} hrs`, `Membresía anual ${membershipPrice}`],
  },
  cinta: ["Ceremonias", "Bautizos", "Bodas", "Runas", "Registros Akáshicos", "Membresía"],
  ceremonias: [
    { id: "ceremonia", n: "I", title: "Ceremonias", text: "Rituales de apertura, agradecimiento y cierre de ciclo. Un espacio sagrado para marcar los momentos que importan, con intención y acompañamiento." },
    { id: "bautizo", n: "II", title: "Bautizos", text: "Una bienvenida consciente para quien llega. Palabra, agua e intención para bendecir un nuevo comienzo en familia." },
    { id: "boda", n: "III", title: "Bodas", text: "Une dos caminos con una ceremonia espiritual íntima y significativa, diseñada con ustedes, no sobre una plantilla." },
    { id: "medida", n: "IV", title: "A tu medida", text: "Personalizamos tu ceremonia espiritual: símbolos, elementos, palabras y ritmo, hasta que sea inconfundiblemente tuya." },
  ] satisfies { id: CeremoniaId; n: string; title: string; text: string }[],
  planes: {
    intro: `Sesiones de ${MIN} minutos. Paga por sesión o, mejor, reúnelo todo en tu membresía anual.`,
    items: [
      {
        eyebrow: "Lectura",
        name: "Runas",
        essence: "La brújula terrenal",
        price: priceOf("lectura-de-runas"),
        unit: `${MIN} min`,
        features: ["Una lectura de Runas", `Sesión de ${MIN} minutos`, "Elige colaborador y horario"],
        cta: { label: "Ver esta lectura", href: RUNAS },
      },
      {
        eyebrow: "Todo en uno",
        name: MEMBERSHIP.name,
        essence: "Un año de acompañamiento",
        price: membershipPrice,
        unit: "al año",
        features: membershipIncludes,
        cta: { label: "Quiero mi membresía", href: "/planes/membresia" },
        featured: true,
      },
      {
        eyebrow: "Lectura",
        name: "Registros Akáshicos",
        essence: "La memoria del alma",
        price: priceOf("registros-akashicos"),
        unit: `${MIN} min`,
        features: ["Una lectura de Registros Akáshicos", `Sesión de ${MIN} minutos`, "Elige colaborador y horario"],
        cta: { label: "Ver esta lectura", href: REGISTROS },
      },
    ] as { eyebrow: string; name: string; essence: string; price: string; unit: string; features: string[]; cta: { label: string; href: string }; featured?: boolean }[],
  },
  colaboradoresIntro: `Sesión uno a uno de ${MIN} minutos con quien mejor se adapte a lo que necesitas.`,
  colaboradores: [
    {
      slug: "paola-hernandez",
      name: "Paola Hernández",
      role: "CEO y fundadora",
      summary: "Lecturas de Runas y Registros Akáshicos y ceremonias personalizadas.",
      photo: "/media/colaboradores/paola-hernandez.webp",
      focus: "50% 24%",
      profile: null,
    },
    {
      slug: "elena-naranjo",
      name: "Elena Naranjo",
      role: "Psicoterapia cognitivo conductual",
      summary: "Acompañamiento psicológico uno a uno, con calidez y método.",
      photo: elena.foto.src,
      focus: "50% 20%",
      profile: "/colaboradores/elena-naranjo",
    },
    {
      slug: "danilo-contreras",
      name: "Danilo",
      role: "Acompañamiento espiritual",
      summary: "Guía de acompañamiento espiritual y desarrollo de la conciencia.",
      photo: danilo.foto.src,
      focus: "50% 22%",
      profile: "/colaboradores/danilo-contreras",
    },
  ],
  mas: [
    { title: "Limpieza energética", text: "Hogar, empresa o personal, con copal y humo. Una escena para cada espacio.", href: "/tienda#limpieza-energetica" },
    { title: "Tienda de runas y pulseras", text: "Piezas con intención: runas, pulseras y cadenas, con envío a todo México.", href: "/tienda" },
    { title: "Tarot virtual", text: "Una tirada que cambia cada vez y te lleva a agendar tu lectura.", href: "/tienda#lectura-tarot" },
    { title: "Agenda en línea", text: "Elige colaborador, fecha y horario en pocos pasos.", href: "/agenda" },
    { title: "Lectura de Registros", text: "La memoria del alma: escucha sus respuestas.", href: REGISTROS },
    { title: "Lectura de Runas", text: "La brújula terrenal para tus decisiones.", href: RUNAS },
  ],
  faq: [
    { q: "¿Qué incluye la membresía anual?", a: `Una lectura de Registros Akáshicos, una lectura de Runas y una atención con un colaborador (${MIN} minutos por sesión). Su costo es de ${membershipPrice} al año.` },
    { q: "¿Cuánto dura cada sesión?", a: `${MIN} minutos, tanto las lecturas como la atención con un colaborador.` },
    { q: "¿Cuál es el horario?", a: `De ${HORARIO.desde} a ${HORARIO.hasta} hrs, sujeto al horario y la disponibilidad de agenda de cada colaborador.` },
    { q: "¿Cómo organizo una ceremonia?", a: "Cuéntanos qué quieres celebrar (ceremonia, bautizo, boda o una ceremonia a tu medida) y la personalizamos contigo. Se agenda según la disponibilidad del colaborador." },
    { q: "¿Puedo elegir con quién me atiendo?", a: "Sí. Al agendar eliges colaborador y horario disponible; cada perfil tiene su propia página." },
  ],
  cta: `${MIN} min · ${HORARIO.desde} a ${HORARIO.hasta} hrs · Membresía ${membershipPrice} al año`,
};
