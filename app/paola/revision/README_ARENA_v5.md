# README para Arena · v5 · Landing de Paola Hernández
Sustituye a v2, v3 y v4. `index.html` es el **código final de referencia** (HTML + CSS + JS vanilla; solo Google Fonts). Portarlo tal cual al stack del repo; no cambiar imágenes, valores ni textos. Marca intacta: oro #C49A5A · tinta #2B211C · crema #F8F4EE · bronce #7A5A28. Tipografías: Cormorant Garamond (título del hero), Playfair Display (secciones), Inter (texto), Noto Sans Runic (runas).

## Orden de la landing (sin información repetida)
1. **Hero cinematográfico** (se conserva; sol bajo → luna enorme con el scroll). Plus nuevo: parallax con el cursor (luna, sol, anillo, texto y escena a distintas profundidades), estrellas fugaces cuando sale la luna y botón **«♪ Sonido del mar»** (oleaje generado con Web Audio, apagado por defecto: el navegador solo permite audio tras un clic).
2. **Quién te acompaña**: Paola Hernández, **CEO y fundadora**. Dos bloques de pericia, sin repetir etiquetas: *Experta en creación de runas* y *Limpieza energética y canalización — su fuerte en cada pulsera y collar*.
3. **Paola va donde la necesites** (NUEVO, reemplaza «Tres caminos» y la órbita de runas): acordeón con 3 servicios — canalización uno a uno, limpieza energética para empresas, Paola viaja contigo — y un **globo 3D** con rutas desde Tijuana (arrastrable; las rutas cambian según el servicio elegido).
4. **La tienda** (NUEVO, reemplaza la galería): pared 3D inclinada con las 12 fotos reales que se desplaza con el scroll y una tarjeta que dirige a **/tienda** y **/tienda#personalizado**. No replica el carrusel de la tienda.
5. **Lo diseñamos a tu medida** (se conserva): pulsera 3D que gira y cambia de piedra.
6. **Limpieza y canalización** (se conserva): ondas con vela y 3 pasos.
7. **Cierre 2027** (se conserva).

## Reserva con calendario — instrucciones para Arena
- **Todos** los botones «Reservar con Paola», «Reservar mi lectura», «Reservar sesión» abren el **modal de calendario** (`#cal`): elegir sesión (Registros Akáshicos $1,600 · Lectura de Runas $1,200, 60 min) y día; domingos y días pasados deshabilitados (atención lunes a sábado, 9:00–18:00, hora de Tijuana); marca las lunas nueva/llena estimadas del calendario lunar del sitio.
- «Continuar a la agenda» navega a **`/agenda?servicio={akashicos|runas}&fecha=YYYY-MM-DD`**. La agenda real debe leer esos parámetros, preseleccionar el servicio y el día, y dejar elegir la **hora**, cobrar el **anticipo del 20 %** y confirmar por correo/WhatsApp.
- Los botones conservan `href="/agenda"` como respaldo sin JavaScript.
- **Pendiente de backend:** conectar la disponibilidad real. Mientras no exista, el modal no oculta días ocupados. Cuando exista la API, deshabilitar los días sin cupo en `cr()`.
- Las fechas lunares del arreglo `MOON` son las del sitio (estimadas, hora de Tijuana): reemplazarlas por la fuente del calendario lunar del sitio.

## Archivos
`index.html` (referencia completa; `site-h` es solo de prueba: usar el header/footer reales y definir `--site-header-h`) · `media/mh-dorada.webp`, `mh-noche.webp`, `paola-retrato.webp` · `media/piezas/p-01…p-12.webp` (fotos reales) · `data/piezas.json`.

## Reglas
- Banner full-bleed; `.mh-track` (340vh) obligatorio; ningún ancestro con `overflow` que rompa `position:sticky`.
- Todo el 3D es CSS 3D, canvas 2D y JS vanilla. Respetar `prefers-reduced-motion` (ya contemplado). Los bucles (globo, pared, pulsera) solo corren si el bloque es visible.
- Fotos reales sin filtros ni reencuadres de IA. Solo el banner y el retrato están retocados (cielo y mar).
- Enlaces: «Conocer los rituales» /#rituales · tienda /tienda · «Diseñar la mía» /tienda#personalizado · empresas y visitas: correo a hola@dharmakadabra.mx con asunto prellenado (sustituir por un formulario si existe).
- El globo es una esfera estilizada con rutas animadas; los nodos de destino son decorativos y sin nombres (solo se rotula «Desde Tijuana»). No afirmar ciudades, fechas ni giras que Paola no haya confirmado.

## Confirmar con Paola antes de publicar
1. Cargo: **CEO y fundadora** y «Guía espiritual».
2. **«Cada pieza se limpia y se canaliza antes de llegar a ti»** (pulseras y collares): confirmar que así es su proceso.
3. Servicios de **limpieza energética para empresas** y **visitas fuera de Tijuana** (alcance, precios, forma de contacto).
4. Nombres y descripciones de las 12 piezas (`verificar_con_paola` en `data/piezas.json`).

## Video (fase 2)
Con el MP4 de IA: reemplazar solo la primera `<img>` de `.mh-plate` por `<video autoplay muted loop playsinline poster="/media/mh-dorada.webp">` (16:9 y 9:16, ≤4 MB). Prompt en https://claude.ai/artifact/7bzJVh6DrQ1SLbtUB3LJiX. Autorización de Paola requerida.

## Aceptación
Capturas a 360, 768, 1440 y 2560 px · calendario operable con mouse, teclado (Esc cierra) y táctil · sin bloques vacíos ni errores de consola · LCP < 2.5 s móvil · CLS 0 · contraste AA.
Preview: memoria-landing-preview.html
