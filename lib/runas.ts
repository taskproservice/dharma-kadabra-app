/**
 * Runas · palabras clave públicas
 *
 * Solo el nombre y una palabra. Los textos completos de cada runa viven en
 * `data/runes.ts`, que es el contenido de la página de lectura; aquí no se
 * duplican ni se traen al navegador desde la tienda.
 *
 * Las palabras clave son propuestas de dirección de arte: **la dueña de la
 * marca debe aprobarlas** antes de publicar (ver `docs/STORE_2027_FIX.md` §3).
 *
 * `futhark` no es una runa del alfabeto: es el sello del juego completo de 24
 * piedras, y se usa cuando la pieza es un set y no una runa suelta.
 */

const r = (glifo: string, nombre: string, clave: string) => ({ glifo, nombre, clave });

export const RUNAS = {
  fehu: r("ᚠ", "Fehu", "Abundancia"),
  uruz: r("ᚢ", "Uruz", "Fuerza"),
  thurisaz: r("ᚦ", "Thurisaz", "Defensa"),
  ansuz: r("ᚨ", "Ansuz", "Inspiración"),
  raidho: r("ᚱ", "Raidho", "Camino"),
  kenaz: r("ᚲ", "Kenaz", "Claridad"),
  gebo: r("ᚷ", "Gebo", "Ofrenda"),
  wunjo: r("ᚹ", "Wunjo", "Alegría"),
  hagalaz: r("ᚺ", "Hagalaz", "Cambio"),
  nauthiz: r("ᚾ", "Nauthiz", "Paciencia"),
  isa: r("ᛁ", "Isa", "Quietud"),
  jera: r("ᛃ", "Jera", "Cosecha"),
  eihwaz: r("ᛇ", "Eihwaz", "Resistencia"),
  perthro: r("ᛈ", "Perthro", "Misterio"),
  algiz: r("ᛉ", "Algiz", "Protección"),
  sowilo: r("ᛊ", "Sowilo", "Vitalidad"),
  tiwaz: r("ᛏ", "Tiwaz", "Justicia"),
  berkana: r("ᛒ", "Berkana", "Renacer"),
  ehwaz: r("ᛖ", "Ehwaz", "Confianza"),
  mannaz: r("ᛗ", "Mannaz", "Humanidad"),
  laguz: r("ᛚ", "Laguz", "Intuición"),
  ingwaz: r("ᛜ", "Ingwaz", "Semilla"),
  dagaz: r("ᛞ", "Dagaz", "Despertar"),
  othala: r("ᛟ", "Othala", "Herencia"),
  /** Sello del juego completo (24 piedras), no una runa individual. */
  futhark: r("ᚠᚢᚦ", "Futhark", "24 runas"),
} as const;

export type RunaId = keyof typeof RUNAS;

export function esRunaId(valor: string): valor is RunaId {
  return valor in RUNAS;
}
