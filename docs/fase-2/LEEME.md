# Dharma Kadabra 2027 · Fase 2

Para el agente que trabaja en el proyecto (Next.js App Router, `localhost:3000`). Referencia visual: `prototipo.html`.
El código de `dk/` y `rutas/` compiló con Next 15, React 19 y three 0.160 en un proyecto limpio. **No se ha probado dentro del proyecto real.**

## 0. Reglas
- Rama nueva y vista previa antes de publicar. No tocar el backend ni el panel existentes sin permiso.
- Conservar los textos actuales del sitio. Si difieren de `dk/datos.js`, gana el sitio.
- Conservar logo, `#F8F5F0`, `#C59B5F`, `#2C221E`. Único color nuevo: índigo noche `#1D1830`, para chakras y landings.
- No inventar biografías, precios de piedras, fechas de rituales ni disponibilidad.

## 1. Primero: arreglar lo roto
| Síntoma | Causa probable | Arreglo |
|---|---|---|
| Dos pantallas en blanco bajo el banner | Un contenedor con `overflow` anula `position: sticky` (o la captura de página completa no lo reproduce) | Buscar el ancestro y usar `overflow: clip` o quitarlo. `Banner` además se compacta solo si lo detecta |
| Iconos del menú en negro | Se perdió `fill: none` al adaptar el CSS | Sustituir por `dk/Menu.jsx` (atributos dentro del SVG) |
| Símbolo fijo en "Próximos Rituales" | Imagen estática | Sustituir la sección por `dk/Rituales.jsx` |

Si por "dashboard" el dueño se refiere a un panel interno, pedirle capturas: este paquete no lo modifica.

## 2. Instalar
1. Copiar `dk/` a la raíz del proyecto (o a `src/`, ajustando los `import`). Copiar `rutas/app/` sobre `app/`, **sin sobrescribir** páginas existentes: avisar si hay choque.
2. `npm i three@0.160` si no está.
3. `import '../dk/dk.css';` en `app/layout.jsx`. Fuentes: definir `--font-serif` y `--font-sans` con las actuales.
4. Imágenes en `public/images/home/` (las mismas de la fase 1: flor, yantra, cuadro, ovalo, gota, rombo, aro, moneda, logo, paola, lucia, mateo, isabel). Si están en otra ruta, pasar `base` / `logo`.

## 3. Menú
Reemplazar el menú actual, conservando "Mi Cuenta":
```jsx
'use client';
import { usePathname } from 'next/navigation';
import Menu from '../dk/Menu';
export default function MenuActivo({ children }) {
  return <Menu actual={usePathname()}>{children}</Menu>;
}
```
`Menu` queda encimado sobre el primer bloque. En rutas antiguas (`/tienda`, cuenta) revisar el margen superior o dejar su encabezado actual.

## 4. Página principal (orden)
1. `<Banner />` (reemplaza el banner actual)
2. Fase lunar actual (la existente)
3. `<Chakras />` (nuevo)
4. Manifiesto y Paola (existentes)
5. `<Rituales eventos={...} />` (reemplaza)
6. Lecturas (existentes): enlazar cada tarjeta y su botón a `/lecturas/akashicos` y `/lecturas/runas`
7. `<Equipo />` (reemplaza Comunidad)
8. Refugio, beneficios, cierre y pie (existentes)

## 5. Rutas nuevas
`/agenda`, `/equipo`, `/equipo/[slug]` (4 landings), `/lecturas/akashicos`, `/lecturas/runas`.
La agenda sin `onReservar` es solo una vista previa: no publicarla así. Ver `BACKEND.md`.
`/tienda?piedra=slug`: añadir ese filtro a la tienda, o quitar el parámetro.

## 6. Pedir al dueño
- Biografía, foto original y servicios de cada colaborador (hoy solo Paola tiene biografía).
- Quién imparte cada lectura (en `datos.js` es un supuesto).
- Horario: el pie actual dice 09:00–18:00 y el anterior decía 19:00.
- Piezas reales por piedra, con foto, precio y existencias.
- Fechas de rituales. Las lunas se calculan y se muestran en hora de Tijuana: la llena de diciembre cae el 23 local (24 UTC); unificar con la tarjeta de fase lunar.

## 7. Listo cuando
- [ ] Sin pantallas en blanco ni iconos negros, en 1440×900, tableta y 390×844.
- [ ] Sin errores de consola ni desplazamiento horizontal.
- [ ] Probado en iPhone y Android reales.
- [ ] Todas las rutas abren y "Mi Cuenta", tienda y panel siguen funcionando.
- [ ] Una cita de prueba se guarda, llega por correo y no permite doble reserva.
