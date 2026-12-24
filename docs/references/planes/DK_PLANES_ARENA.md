# Landing «Planes y servicios» · Dharma Kadabra (para Arena)

Ruta sugerida: `/planes` · Preview: `DK_PLANES_PREVIO.html` · Fotos: `paola.jpg`, `elena.jpg`, `danilo.jpg` → `public/landing/`.
No toca header/footer (la barra `pv-nav` del preview es solo de contexto). Sin librerías extra; prefijo CSS `pl-` para convivir con las demás landings.

## Archivos
| Origen | Destino |
|---|---|
| `src/Planes.tsx` | `components/planes/Planes.tsx` (`'use client'`) |
| `src/planes.css` | `components/planes/planes.css` |
| fotos | `public/landing/{paola,elena,danilo}.jpg` |

## Uso
```tsx
import Planes from '@/components/planes/Planes';
import '@/components/planes/planes.css';

const colaboradores = [
  { slug:'paola',  nombre:'Paola Hernández', rol:'Fundadora · Canalizadora', foto:'/landing/paola.jpg',  enfoque:'50% 24%', resumen:'…' },
  { slug:'elena',  nombre:'Elena Naranjo',   rol:'Psicoterapia cognitivo conductual', foto:'/landing/elena.jpg', hrefPerfil:'/<ruta landing Elena>' },
  { slug:'danilo', nombre:'Danilo',          rol:'Acompañamiento espiritual', foto:'/landing/danilo.jpg', hrefPerfil:'/<ruta landing Danilo>' },
];
<Planes colaboradores={colaboradores}
  membresiaUSD={139} runasMXN={1111} registrosMXN={1333} duracionMin={77}
  horario={{desde:'09:00',hasta:'19:00'}}
  hrefMembresia="/<alta o checkout de membresía existente>" hrefAgenda="/agenda"
  hrefRunas="/lecturas/runas" hrefRegistros="/lecturas/akashicos"
  hrefLimpieza="/tienda#limpieza" hrefTienda="/tienda" hrefTarot="/tienda#tarot"
  onCotizar={(tipo)=>{/* tipo: ceremonia|bautizo|boda|medida → flujo existente (agenda/WhatsApp) */}} />
```
Valores por defecto = los entregados por el cliente. **Enlaces a conectar a lo existente:** `hrefMembresia`, `hrefPerfil` de Elena/Danilo y `onCotizar`. La agenda recibe `?guia=<slug>` (ajustar al parámetro que ya use la agenda rediseñada; ahí es `guias`).

## Contenido y datos del cliente
- Servicios: **Ceremonias, Bautizos, Bodas** y **personalizamos tu ceremonia espiritual** (4 paneles).
- Horario: **09:00 a 19:00 hrs**, sujeto a horario/disponibilidad de agenda de los colaboradores.
- Membresía anual: **$139 USD** — incluye una lectura de Registros Akáshicos, una lectura de Runas y atención con un colaborador. Sesión de **77 min** (aplica a ambas lecturas y a la atención).
- Precios por sesión: **Runas $1,111 MXN · Registros Akáshicos $1,333 MXN** (reemplazan los anteriores; actualizar también las páginas de cada lectura, que hoy dicen $1,600 / 60 min).
- Colaboradores: Paola, Elena y Danilo, cada uno con tarjeta «Atención con un colaborador · 77 min».

## Secciones
1. **Hero parallax**: halo y anillos a distinto ritmo que el scroll; tres fotos con velocidades distintas (efecto de profundidad).
2. **Cinta** de servicios que se desplaza con el scroll.
3. **Scroll de costado**: sección fija (~420vh) donde el scroll vertical mueve horizontalmente los paneles de ceremonias (`translate3d` escrito directo al DOM; sin estado React). Con «reducir movimiento» pasa a scroll horizontal nativo.
4. **Planes**: Runas · **Membresía** (destacada) · Registros.
5. **Colaboradores**, **Horario** (barra animada), **Más en Dharma Kadabra** (scroll lateral nativo con snap, arrastrable), **FAQ** y **CTA**.
Un solo listener de scroll con rAF; `--sy`, `--p`, `--k`, `--j` son variables CSS.

## ⚠️ Por validar con el cliente
- **Precio de la sesión con colaborador** (Elena/Danilo/Paola): no fue indicado. Se muestra «Consulta tu tarifa al agendar»; si hay tarifa pasar `precioMXN` en cada colaborador y se mostrará sola.
- Interpretación de la membresía: «una lectura de cada tipo + una atención» durante el año. Confirmar si son por año o mensuales y si la atención con colaborador es de 77 min.
- Textos de apoyo (descripciones de ceremonias, FAQ, «Más en Dharma Kadabra») son propuesta.
- Conversión USD→MXN: no se calcula; se muestran ambas monedas tal cual.

## Colores / tipografías
Crema #F8F5F0 · Oro #C59B5F · Tinta #2C221E · oro oscuro #7A5A24 · arena #EFE7DA. Playfair Display + Inter.

## Verificación
`tsc` sin errores; Chromium 1366 y 390: sin errores de consola ni scroll horizontal; revisado el scroll de costado en sus etapas. Nota: ningún contenedor padre debe tener `overflow:hidden` (rompe el `sticky`).
