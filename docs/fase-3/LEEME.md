# Fase 3: tonos claros, panel y tienda

El dueño **rechazó el fondo oscuro**. Aplicar encima de la fase 2. Referencia: `prototipo.html`.

## 1. Corregir lo que se ve en la captura actual
1. **Globo rojo "1 Issue"** de Next: probablemente un error de hidratación en los círculos de `Rituales.jsx`, ya corregido (reemplazar el archivo). Abrir el globo y confirmarlo; si dice otra cosa, resolverlo.
2. **Iconos negros del menú** (sigue el menú anterior): usar `dk/Menu.jsx`, o como mínimo
   `header nav svg { fill: none; stroke: currentColor; stroke-width: 1.5; }`
3. **Huecos bajo el banner:** el nuevo `dk/altar3d.js` deja el banner en una sola pantalla. Si conservaron su propio componente, quitar la altura de `300vh`/`320vh`.
4. **Fondo oscuro de chakras:** `dk.css` ya es claro. Si adaptaron los estilos, sustituir todo índigo (`#1D1830`, `#3a2f55`, `#130f20`) por `radial-gradient(90% 80% at 50% 45%, #fffefb, #f7f0e4 60%, #eee2cd)` con texto `#2C221E`.

## 2. Archivos
- Reemplazar `dk/Rituales.jsx`, `dk/dk.css`, `dk/datos.js`, `dk/altar3d.js`, `dk/chakras3d.js`, `dk/Menu.jsx`. Si se modificaron en la fase 2, **fusionar**, sin perder los textos reales.
- Agregar `dk/Tienda.jsx`, `dk/Panel.jsx` y las dos rutas.
- Si ya existe un panel o `app/panel`, no sobrescribir: avisar al dueño y aplicar solo el diseño.

## 3. Panel (`/panel`)
Vistas: resumen, agenda (confirmar y cancelar), inventario y equipo.
- Proteger en el **servidor** con la autenticación existente y rol de equipo; las acciones del servidor verifican el rol también. Hasta entonces la ruta da 404 en producción.
- Pasar `citasIniciales` y `productosIniciales` desde la base de datos, y `onCita`, `onStock` que guarden (lanzar error si fallan).
- En las citas, `dia` = días desde hoy (zona America/Tijuana).
- El menú muestra "Panel" para la vista previa: **mostrarlo solo al equipo**.

## 4. Tienda
`/tienda-nueva` es para revisar el diseño sin tocar `/tienda`. Cuando el dueño apruebe:
pasar a `/tienda` con `<Tienda productos={reales} envioGratis={monto} onPagar={cobroActual} />`.
- Campos: id, nombre, tipo, chakra, precio, stock y `img` (nombre en `/images/home/`), o `c` (3 colores) o `glifo`. Para fotos reales, ampliar `Pieza`.
- Precios, existencias y el envío gratis desde $999 son **ejemplos**: confirmar con el dueño.
- El servidor calcula el total; no confiar en el carrito del navegador. El carrito no se guarda al recargar.

## 5. Listo cuando
Sin errores en consola, sin zonas oscuras nuevas, sin huecos ni iconos negros; panel cerrado a visitantes; probado en celular, tableta y computadora. Vista previa antes de publicar.
