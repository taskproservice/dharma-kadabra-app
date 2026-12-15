import type { Receta } from './joyas';
/* Leídas de las fotos actuales. La marca debe confirmarlas pieza por pieza. */
const t = ['tigre'];
export const RECETAS: Record<string, Receta> = {
  'Pulsera de Ojo de Tigre con Citrino': { base: t, centro: { material: 'citrino', n: 5 } },
  'Pulsera Roja del Nudo Celta': { base: ['onix'], hilo: 'rojo', soloHilo: true, dije: { tipo: 'nudo', color: 'plata' } },
  'Pulsera de Protección Triple': { base: ['onix', 'tigre', 'granate'] },
  'Pulsera de Ojo de Tigre con Medalla de San Benito': { base: t, dije: { tipo: 'medalla', color: 'oro' } },
  'Pulsera de Ojo de Tigre con Pluma de Plata': { base: t, dije: { tipo: 'pluma' } },
  'Pulsera de Ojo de Tigre con Cuarzo Champagne': { base: t, centro: { material: 'champan', n: 5 } },
  'Pulsera de Ojo de Tigre con Lapislázuli': { base: t, centro: { material: 'lapis', n: 3 } },
  'Pulsera de Ojo de Tigre con Coral Rojo': { base: t, centro: { material: 'coral', n: 3 } },
  'Pulsera de Ojo de Tigre con Turquesa': { base: t, centro: { material: 'turquesa', n: 3 } },
  'Pulsera de Ojo de Tigre': { base: t },
  'Collar de Cuarzo Esmerilado y Om de Plata': { base: ['cuarzo'], dije: { tipo: 'om', color: 'plata' } },
  'Mala Tibetano de Granate y Borla Carmesí': { base: ['granate'], dije: { tipo: 'borla', color: 'rojo' } },
  'Collar de Amatista': { base: ['onix', 'tigre'], dije: { tipo: 'punta', color: 'amatista' } },
  'Collar Mala del Loto Sagrado': { base: ['madera'], dije: { tipo: 'borla', color: 'rojo' } },
  'Cadena Dorada con Punta de Cuarzo Cristal': { base: ['oro', 'perla'], dije: { tipo: 'punta', color: 'cuarzo' } },
  'Collar de Turmalina Negra y Perla Solar': { base: ['turmalina', 'perla'], dije: { tipo: 'punta', color: 'turmalina' } },
  'Collar de Cuarzo Maestro y Medallón Om': { base: ['cuarzo', 'cuarzo', 'coral'], dije: { tipo: 'om', color: 'turquesa' } },
  'Collar de Sodalita Real y Sándalo': { base: ['sodalita', 'sandalo'], dije: { tipo: 'punta', color: 'sodalita' } },
  'Cadena de Luz Lunar con Cuarzo Blanco': { base: ['perla', 'oro'], dije: { tipo: 'punta', color: 'cuarzo' } },
  'Collar de Ojo de Tigre y San Benito': { base: t, dije: { tipo: 'medalla', color: 'oro' } },
};
