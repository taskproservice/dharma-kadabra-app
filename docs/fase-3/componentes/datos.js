// Toda la información editable vive aquí. Sustituir por la base de datos cuando exista.
export const href = p => (typeof window !== 'undefined' && window.DK_HASH ? '#' : '') + p;

export const SERVICIOS = [
  { slug: 'akashicos', nombre: 'Lectura de Registros Akáshicos', lema: 'La memoria del alma', min: 60, precio: 1600, glifo: '✧',
    texto: 'Todo lo que tu alma ha vivido y aprendido habita en una memoria sutil. En esta sesión abrimos ese espacio para escuchar sus respuestas, traer luz a tus encrucijadas y reconectar con tu verdad interior.' },
  { slug: 'runas', nombre: 'Lectura de Runas', lema: 'La brújula terrenal', min: 60, precio: 1200, glifo: 'ᚱ',
    texto: 'Las runas son una brújula terrenal: símbolos antiguos que leen tu momento presente y orientan tus próximos pasos con claridad. Donde los Registros guardan la memoria del alma, las runas iluminan el camino concreto que caminas hoy.' }
];

// servicios: confirmar con cada colaborador. bio: null mientras no la entregue.
export const EQUIPO = [
  { slug: 'paola-hernandez', nombre: 'Paola Hernández', rol: 'Fundadora · Guía espiritual', foto: 'paola', servicios: ['akashicos', 'runas'],
    frase: 'Un puente entre la sabiduría antigua y tu vida de hoy.',
    bio: 'Paola fundó este espacio después de años de acompañar procesos de sanación. Su trabajo combina lecturas, rituales y prácticas cotidianas para que cada persona encuentre su propia brújula, sin dogmas y sin prisas.' },
  { slug: 'lucia-moreno', nombre: 'Lucía Moreno', rol: 'Terapeuta holística', foto: 'lucia', servicios: [], frase: null, bio: null },
  { slug: 'mateo-sanchez', nombre: 'Mateo Sánchez', rol: 'Lector de runas', foto: 'mateo', servicios: ['runas'], frase: null, bio: null },
  { slug: 'isabel-vega', nombre: 'Isabel Vega', rol: 'Guía de meditación', foto: 'isabel', servicios: [], frase: null, bio: null }
];

// Asociaciones tradicionales. No presentarlas como efectos de salud.
export const CHAKRAS = [
  { slug: 'raiz', chakra: 'Raíz', piedra: 'Jaspe rojo', intencion: 'Arraigo y firmeza', c: ['#4a0f0a', '#a8321f', '#d9745a'] },
  { slug: 'sacro', chakra: 'Sacro', piedra: 'Cornalina', intencion: 'Creatividad y movimiento', c: ['#7a2a06', '#e06a1b', '#ffc07a'] },
  { slug: 'plexo', chakra: 'Plexo solar', piedra: 'Citrino', intencion: 'Confianza y voluntad', c: ['#8a5a00', '#eab22a', '#fff0b0'] },
  { slug: 'corazon', chakra: 'Corazón', piedra: 'Aventurina verde', intencion: 'Apertura y afecto', c: ['#0d3b2a', '#2f8a62', '#a6e0bd'] },
  { slug: 'garganta', chakra: 'Garganta', piedra: 'Sodalita', intencion: 'Expresión y verdad', c: ['#0b1a45', '#2b55a8', '#dfe8ff'] },
  { slug: 'tercer-ojo', chakra: 'Tercer ojo', piedra: 'Amatista', intencion: 'Intuición y claridad', c: ['#2a0f4a', '#7a45b0', '#dcc2f5'] },
  { slug: 'corona', chakra: 'Corona', piedra: 'Cuarzo blanco', intencion: 'Calma y conexión', c: ['#a9a6b8', '#e9e7f0', '#ffffff'] }
];

export const HORARIO = { dias: [1, 2, 3, 4, 5, 6], abre: 9, cierra: 18, zona: 'America/Tijuana' }; // confirmar: el sitio anterior decía 19:00
export const CORREO = 'hola@dharmakadabra.mx';
export const dinero = n => '$' + n.toLocaleString('es-MX') + ' MXN';

// ---- DATOS DE EJEMPLO: sustituir por la base de datos. No publicar estos precios. ----
export const PRODUCTOS = [
  { id: 1, nombre: 'Pulsera de Obsidiana', tipo: 'Pulseras', chakra: 'raiz', precio: 320, stock: 14, c: ['#050505', '#2b2a30', '#8d8c99'] },
  { id: 2, nombre: 'Pulsera Ojo de Tigre', tipo: 'Pulseras', chakra: 'plexo', precio: 340, stock: 9, c: ['#3a1f05', '#a8671a', '#f4c766'] },
  { id: 3, nombre: 'Esfera de Amatista', tipo: 'Piedras', chakra: 'tercer-ojo', precio: 480, stock: 6, c: ['#3c1d63', '#8e5cc0', '#e6d2f7'] },
  { id: 4, nombre: 'Esfera de Cuarzo Blanco', tipo: 'Piedras', chakra: 'corona', precio: 450, stock: 11, c: ['#b7b3c4', '#e9e7f0', '#ffffff'] },
  { id: 5, nombre: 'Esfera de Aventurina', tipo: 'Piedras', chakra: 'corazon', precio: 420, stock: 3, c: ['#1d5c40', '#48a878', '#c2ecd3'] },
  { id: 6, nombre: 'Esfera de Cornalina', tipo: 'Piedras', chakra: 'sacro', precio: 430, stock: 0, c: ['#8f3208', '#e8742a', '#ffcf94'] },
  { id: 7, nombre: 'Talismán Flor de la Vida', tipo: 'Talismanes', chakra: 'corona', precio: 590, stock: 8, img: 'flor' },
  { id: 8, nombre: 'Talismán Sri Yantra', tipo: 'Talismanes', chakra: 'tercer-ojo', precio: 620, stock: 5, img: 'yantra' },
  { id: 9, nombre: 'Dije de Sodalita', tipo: 'Cadenas', chakra: 'garganta', precio: 390, stock: 7, img: 'gota' },
  { id: 10, nombre: 'Juego de Runas', tipo: 'Runas', chakra: 'raiz', precio: 750, stock: 4, glifo: 'ᚱ' }
];
export const CITAS_EJEMPLO = [
  { id: 1, dia: 0, hora: '10:00', cliente: 'Cliente de ejemplo A', servicio: 'akashicos', guia: 'paola-hernandez', estado: 'solicitada' },
  { id: 2, dia: 0, hora: '13:00', cliente: 'Cliente de ejemplo B', servicio: 'runas', guia: 'mateo-sanchez', estado: 'confirmada' },
  { id: 3, dia: 1, hora: '11:00', cliente: 'Cliente de ejemplo C', servicio: 'runas', guia: 'mateo-sanchez', estado: 'solicitada' },
  { id: 4, dia: 3, hora: '16:00', cliente: 'Cliente de ejemplo D', servicio: 'akashicos', guia: 'paola-hernandez', estado: 'confirmada' }
];
