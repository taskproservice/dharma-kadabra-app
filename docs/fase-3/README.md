# Fase 3 · tonos claros, panel y tienda

Origen: paquete entregado por el dueño del proyecto (12-12-2026). Se archivó aquí
tal cual porque los archivos llegaron por chat y no a `main`; la integración vive
en el código, no en esta carpeta.

| Archivo | Qué es |
|---|---|
| `LEEME.md` | Documento de la fase 3: qué corregir, qué reemplazar, panel y tienda |
| `prototipo-3.html` | Referencia visual completa (abrir en el navegador) |
| `componentes/dk.css` | Hoja de la fase 3, ya clara. Es la que usa `app/fase3.css` |
| `componentes/datos.js` | `PRODUCTOS` y `CITAS_EJEMPLO` (datos de ejemplo) |
| `componentes/{Tienda,Panel,Menu,Rituales}.jsx` | Componentes de la fase 3 |
| `componentes/altar3d.js`, `chakras3d.js` | Versiones de la fase 3 (banner de una pantalla, piedras más luminosas) |
| `componentes/*-fase2.js` | Versiones anteriores, para comparar |

## Qué se integró y dónde

| Del paquete | En el sitio |
|---|---|
| `dk.css` (claro) | `app/fase3.css`, importado en `/tienda`. Renombres: `.mini`→`.dk-thumb`, `.cant`→`.dk-cant` |
| `datos.js` (`PRODUCTOS`, `CITAS_EJEMPLO`) | `lib/data/demo-store.ts`, marcado como ejemplo en pantalla |
| `Tienda.jsx` | `components/store/tienda-real.tsx` → **`/tienda`** (catálogo real de Prisma). `/tienda-nueva` se retiró al aprobarse el diseño |
| `Panel.jsx` | Se retiró el `/panel` de prueba: su diseño vive ahora en `/dashboard/*` (`app/dashboard/dashboard.css`) |
| `Menu.jsx` | `components/dk/site-header.tsx`: la cabecera única del sitio |
| `Rituales.jsx` | `components/home/ciclo-lunar.tsx` (coordenadas a 2 decimales) |
| `chakras3d.js` | `components/home/chakras-3d.js`, con la exposición de la fase 3 |
| `altar3d.js` | No se copia: nuestro hero ya es propio. Se adoptó su idea de **una sola pantalla** (ver abajo) |

## Correcciones de la fase 3

1. **Tema oscuro:** fuera. La sección de chakras, la portada de cada lectura y el
   perfil de cada colaborador usan `radial-gradient(90% 80% at 50% 45%, #fffefb,
   #f7f0e4 60%, #eee2cd)` con texto `#2C221E` (clase `.dk-claro`). No queda
   `#1D1830`, `#3a2f55` ni `#130f20` en el código.
2. **Globo rojo:** las coordenadas del círculo de la rueda se redondean a dos
   decimales, como en el `Rituales.jsx` nuevo.
3. **Iconos negros:** todos los SVG del menú llevan `fill="none"` y
   `stroke="currentColor"` como atributos, no solo como clases.
4. **Huecos bajo el banner:** `#inicio` pasó de `320vh` a `100svh`; las tres
   escenas se suceden solas cada 6 s o con flechas y puntos, sin scroll extra.
5. **Panel cerrado:** `/panel` responde 404 a quien no tenga sesión de equipo con
   permiso de citas, y las escrituras revalidan el rol en el servidor.
6. **Menú:** «Panel» solo aparece con sesión de equipo.

## Pendiente antes de publicar

- ~~Sustituir los datos de ejemplo de `/tienda-nueva`~~ → hecho: `/tienda` ya usa
  el diseño con el catálogo real. Falta confirmar el monto de envío gratis si
  vuelve a mostrarse la barra de progreso (no se inventó: hoy no se muestra).
- ~~Que el panel real (`/dashboard/*`) adopte este diseño~~: hecho. El reskin
  claro de las 20 vistas del dashboard vive en `app/dashboard/dashboard.css` y
  el `/panel` de vista previa se eliminó para no duplicar paneles.
- Cobro con tarjeta: **no existe pasarela** en el repositorio. El cierre real es
  el pedido asistido por WhatsApp (`NEXT_PUBLIC_STORE_WHATSAPP`) y el botón de
  tarjeta está deshabilitado como «Próximamente». Si se quiere Stripe, es un
  PR aparte: claves, webhook, conciliación de pedidos y avisos.
- Confirmar precios, existencias, envío gratis y horario (09:00–18:00 vs 19:00).
