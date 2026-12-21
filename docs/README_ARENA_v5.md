# Paola Hernández · referencia vigente de implementación (v5)

Este documento sustituye la referencia obsoleta `README_ARENA_v4.md`. Describe la implementación activa de `/paola` en Next.js; el código de `app/paola/` es la fuente de verdad y no se copia HTML serializado desde prototipos.

## Estructura

`app/paola/page.tsx` monta el header y footer compartidos y carga `paola.css`. `paola-landing.tsx` compone las secciones en este orden:

1. Hero cinematográfico: `/media/mh-dorada.webp` y `/media/mh-noche.webp`, copy, reservar, conocer la tradición y «Ver próximos rituales →».
2. Quién te acompaña: `/media/paola-retrato.webp`, biografía y experiencia.
3. Paola va donde la necesites: servicios de acompañamiento y atención en distintos lugares.
4. La tienda: colección visual con `/media/piezas/p-01.webp` a `p-12.webp`.
5. Diseño personalizado de pulsera.
6. Limpieza y canalización.
7. Cierre con enlaces a reserva y tienda.

Los componentes de esta página viven en `app/paola/components/`. El inicio (`app/page.tsx`) ofrece un teaser de Paola que enlaza a esta página; no duplica la biografía ni el bloque de acciones de la landing. Ambos conservan sus propias composiciones del sistema visual correspondiente.

## Reglas de implementación

- Mantener los componentes en TSX y los estilos en `app/paola/paola.css`; no guardar capturas, prototipos, HTML serializado o pruebas dentro de `app/paola/`.
- Usar las imágenes originales en `/public/media/` y los datos de catálogo de piezas compartidos, no duplicar archivos de imágenes dentro de la ruta.
- Respetar `prefers-reduced-motion`; los efectos continuos deben apagarse o quedar estáticos cuando está activo.
- No alterar `/registros-akashicos` ni el flujo de reserva existente en `/agenda` desde esta landing.
- Enlaces de navegación comunes: header único del sitio; las secciones de Paola usan anclas propias y no recrean un segundo menú de servicios en el hero.

## Limpieza energética de `/tienda`

La selección se alimenta de `components/boutique/limpieza-energetica.data.ts`, agrupada por Hogar, Empresa y Personal. Las etiquetas visibles y textos actuales (Casa, Negocio y Personal) y la interacción permanecen sin cambios; la escena conserva sus identificadores existentes.

## Verificación

Ejecutar `npm run build`, `npx tsc --noEmit` y `npm test`. Revisar el hero de `/paola` al menos a 360, 768 y 1440 px, incluyendo el respeto a movimiento reducido.
