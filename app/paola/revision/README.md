# Revisión de Paola v5 · 21 diciembre 2026

Referencia: README_ARENA_v5.md y memoria-landing-preview.html adjuntos por el usuario.
El HTML coincide byte por byte con el primer adjunto «Paola Hernández · Landing 3D (2).html».
Los tres WebP adjuntos coinciden byte por byte con public/media; el JSON adjunto es
semánticamente idéntico a data/piezas.json. Se conservan los assets y el catálogo únicos.
No se almacena el HTML con base64 ni se ejecuta como documento o cadena.

## Resultado

Se mantienen los siete bloques de referencia en componentes TSX. Los ajustes v5
incluyen bucles solo visibles, movimiento reducido, audio opt-in, parallax,
fuente Noto Sans Runic autoalojada (OFL), separación del botón de audio en móvil,
y lunas estimadas desde **lib/lunares.ts**, la fuente del calendario del sitio,
convertidas al día civil de America/Tijuana.

La ruta /agenda ya normaliza `akashicos` y `runas`, y pasa `fecha` al flujo de
reserva. Solo se inspeccionó su código; no se modificó. No se realizaron reservas,
pagos ni envíos reales. El modal no representa disponibilidad real por terapeuta:
permite lunes–sábado y deriva la selección de hora a la agenda.

## Validaciones

- `npm run build`: OK.
- `npx tsc --noEmit`: OK.
- `npm test`: 48/48 (cantidad vigente de main).
- `node --test app/paola/v5.test.mjs`: 6/6.
- Chromium/Playwright sobre build de producción local, zona America/Tijuana:
  360, 768, 1440 y 2560 px, alto 800 px, sin overflow horizontal.
- Capturas `*-sol`, `*-medio`, `*-luna`: hero en p=0/.5/1.
  Las demás capturas muestran cada sección tras la entrada animada.
- Audio apagado inicialmente, encendido/apagado por clic; apertura del modal,
  fallback /agenda, Tab/Shift+Tab contenidos, Escape y restauración de foco;
  selección de Runas y fecha con URL esperada; domingos deshabilitados;
  acordeón, arrastre de globo, selección de Amatista, pausa fuera de pantalla
  y prefers-reduced-motion: comprobados en navegador.
- Sin excepciones JavaScript (`pageerror`) en ese recorrido.
- Las capturas se comprimieron a WebP para revisión; no son assets de la landing.

## Pendientes antes de publicación

Confirmar con Paola cargo, proceso de limpieza/canalización de las piezas,
servicios para empresas y visitas, nombres y descripciones del catálogo,
tal como pide el README adjunto. No se implementa el video de fase 2.

LCP <2.5 s móvil, CLS 0 y contraste AA **no están certificados** por estas
pruebas locales: requieren auditoría de rendimiento y accesibilidad en el
entorno final. La validación de interacción anterior no equivale a probar pagos,
confirmaciones de correo/WhatsApp ni disponibilidad del backend.

PR independiente #115, sin fusionar. Alcance de los cambios: solo app/paola.
