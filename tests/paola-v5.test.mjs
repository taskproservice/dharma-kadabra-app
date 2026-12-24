import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
/** Fuentes de la landing de Paola: este test vive en tests/ pero audita app/paola/. */
const source = name => readFileSync(new URL(`../app/paola/${name}`, import.meta.url), 'utf8');

test('v5 conserva los siete bloques en orden', () => {
  const landing = source('paola-landing.tsx');
  const positions = ['Hero', 'Quien', 'Mundo', 'Tienda', 'Pulsera', 'Limpieza', 'Cierre']
    .map(name => landing.indexOf(`<${name}`));
  assert.ok(positions.every((n, i) => n >= 0 && (!i || n > positions[i - 1])));
});

test('assets reales y catálogo único con las doce piezas', () => {
  const piezas = JSON.parse(readFileSync(new URL('../data/piezas.json', import.meta.url), 'utf8'));
  assert.equal(new Set(piezas.map(p => p.id)).size, 12);
  for (const p of piezas) assert.ok(existsSync(new URL(`../public${p.imagen}`, import.meta.url)));
  assert.match(source('components/tienda.tsx'), /import piezas from "@\/data\/piezas.json"/);
  for (const asset of ['mh-dorada', 'mh-noche', 'paola-retrato']) {
    assert.ok(existsSync(new URL(`../public/media/${asset}.webp`, import.meta.url)));
  }
});

test('TSX sin HTML serializado ni imágenes base64', () => {
  for (const file of readdirSync(new URL('../app/paola/components/', import.meta.url))) {
    assert.doesNotMatch(source(`components/${file}`), /dangerouslySetInnerHTML|innerHTML|base64|data:text\/html/);
  }
});

test('calendario conserva precios, zona, bloqueo de fechas y contrato de agenda', () => {
  const calendar = source('components/modal-calendario.tsx');
  for (const text of ['civilDateKey(new Date())', 'detalleDeServicio("registros-akashicos")', 'detalleDeServicio("lectura-de-runas")', '9:00 a 18:00', 'date < today || date.getDay() === 0', '/agenda?servicio=${services[service].id}&fecha=${day}', ': "/agenda"']) {
    assert.ok(calendar.includes(text), text);
  }
  // Los precios NO se escriben a mano: salen del catálogo único.
  assert.doesNotMatch(calendar, /\$\d[\d,]* MXN/);
  assert.match(calendar, /aria-modal="true"/);
  assert.match(calendar, /e.key !== "Tab"/);
});

test('bucles observan visibilidad y movimiento reducido', () => {
  assert.match(source('components/shared.tsx'), /visible && pageVisible/);
  assert.match(source('components/shared.tsx'), /visibilitychange/);
  for (const file of ['hero', 'globo', 'pulsera']) {
    assert.match(source(`components/${file}.tsx`), /useVisible/);
    assert.match(source(`components/${file}.tsx`), /useReducedMotion/);
    assert.match(source(`components/${file}.tsx`), /cancelAnimationFrame/);
  }
  assert.match(source('paola.css'), /animation-play-state:paused/);
  assert.match(source('paola.css'), /prefers-reduced-motion:reduce/);
});


test('calendario lunar reutiliza la fuente del sitio sin fechas duplicadas', () => {
  const calendar = source('components/modal-calendario.tsx');
  assert.match(calendar, /import \{ proximasFases \} from "@\/lib\/lunares"/);
  assert.match(calendar, /civilDateKey\(phase\.fecha\)/);
  assert.doesNotMatch(calendar, /referenceMoons|29\.530|2027-01-07/);
});
