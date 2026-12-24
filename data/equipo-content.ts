/** Textos del previo de colaboración de `/equipo`. Los miembros vienen de `lib/data/collaborators.ts`. */
export const equipoContent = {
  hero: {
    eyebrow: "Invitación · Colabora con nosotros",
    title: "Únete a quienes",
    accent: "acompañan.",
    text: "Buscamos personas con vocación para ofrecer, juntos, un espacio cálido para crecer. Si acompañas procesos con presencia y ética, este puede ser tu lugar.",
    primary: "Quiero ser colaborador/a",
    secondary: "Conoce al equipo",
  },
  comunidad: {
    eyebrow: "Nuestra comunidad",
    title: "Personas que",
    accent: "acompañan.",
    text: "Un equipo diverso de profesionales, unidos por una vocación: ofrecerte un espacio cálido para crecer.",
    profile: "Ver su espacio",
    note: "Dharma Kadabra nació del acompañamiento de",
    guide: "y guía del espacio.",
    readings: "Ver las lecturas",
  },
  historia: {
    eyebrow: "Una invitación",
    hint: "Sigue bajando",
    frases: [
      ["Cada persona que llega", "trae una historia."],
      ["Algunas buscan", "claridad."],
      ["Otras, simplemente", "un lugar donde respirar."],
      ["Tú puedes ser", "quien las acompañe."],
    ],
    estatica: "Cada persona que llega trae una historia. Algunas buscan claridad; otras, simplemente un lugar donde respirar. Tú puedes ser quien las acompañe.",
  },
  beneficios: {
    eyebrow: "Lo que encontrarás",
    title: "Un lugar para",
    accent: "ejercer tu vocación",
    items: [
      ["Tu propio espacio", "Un perfil y una página tuya dentro de Dharma Kadabra, con tu foto, tu enfoque y tus servicios."],
      ["Agenda en línea", "Tus clientes eligen fecha y horario en tu agenda digital; tú decides tu disponibilidad."],
      ["Una comunidad", "Trabajas junto a otros profesionales unidos por una vocación: ofrecer un espacio cálido para crecer."],
      ["Una marca con alma", "Sabiduría ancestral, presencia viva: una identidad cuidada que respalda tu trabajo."],
    ],
  },
  pasos: {
    eyebrow: "Cómo funciona",
    title: "Cuatro pasos para",
    accent: "sumarte",
    items: [
      ["Cuéntanos de ti", "Llena la postulación: quién eres, qué ofreces y cómo acompañas."],
      ["Conversamos", "Te escribimos para conocernos y platicar de valores, enfoque y forma de trabajo."],
      ["Creamos tu espacio", "Armamos tu perfil, tus servicios y tu agenda."],
      ["Empiezas a acompañar", "Tu espacio se publica y comienzas a recibir personas."],
    ],
  },
  postulacion: {
    eyebrow: "Postulación",
    title: "Cuéntanos",
    accent: "de ti",
    text: "Escríbenos unas líneas sobre quién eres y cómo acompañas. Leemos cada mensaje personalmente.",
    contacto: "O escríbenos a",
    correo: "hola@dharmakadabra.mx",
    especialidades: ["Terapia holística", "Lectura de runas", "Registros Akáshicos", "Meditación y respiración", "Psicoterapia", "Acompañamiento espiritual", "Ceremonias", "Otra"],
    enviar: "Enviar postulación",
    enviando: "Enviando…",
    enviado: "Gracias. Recibimos tu postulación y te escribiremos pronto.",
    correoAbierto: "Se preparó tu postulación en tu aplicación de correo. Envíala desde allí; si no se abrió, usa el enlace de abajo.",
    error: "No pudimos enviarla. Inténtalo de nuevo o escríbenos por correo.",
  },
  faq: {
    eyebrow: "Antes de postular",
    title: "Preguntas",
    accent: "frecuentes",
    items: [
      ["¿Quién puede postularse?", "Profesionales y guías con formación o trayectoria en acompañamiento: terapia, lectura de runas, meditación, psicoterapia, ceremonias y más. Lo importante es la vocación y el trato humano."],
      ["¿Cómo se define la colaboración?", "Lo platicamos en la conversación inicial: servicios, horarios y forma de trabajo se acuerdan contigo."],
      ["¿Tengo que atender en Tijuana?", "Depende del servicio. Hay atención presencial en el estudio (Tijuana, B.C.) y por videollamada; lo definimos juntos."],
      ["¿Cuánto tarda la respuesta?", "Leemos cada postulación personalmente y te escribiremos por correo o WhatsApp."],
    ],
  },
  cierre: {
    title: "Tu vocación tiene",
    accent: "un lugar aquí",
    text: "Dharma Kadabra · Sabiduría ancestral, presencia viva",
    cta: "Postularme ahora",
  },
};

export type Postulacion = {
  nombre: string;
  correo: string;
  whatsapp: string;
  especialidad: string;
  mensaje: string;
};

/** La referencia usa mailto cuando no hay un backend de postulaciones. */
export function postulacionMailto(correo: string, datos: Postulacion) {
  const cuerpo = `Nombre: ${datos.nombre}\nCorreo: ${datos.correo}\nWhatsApp: ${datos.whatsapp}\nEspecialidad: ${datos.especialidad}\n\n${datos.mensaje}`;
  return `mailto:${correo}?subject=${encodeURIComponent(`Quiero ser colaborador/a · ${datos.nombre}`)}&body=${encodeURIComponent(cuerpo)}`;
}
