# Documentación · Dharma Kadabra

Este es el índice. Aquí vive solo la documentación vigente del proyecto; lo que
se retiró (prototipos de las fases 2 y 3, contratos de integración iniciales y
auditorías ya superadas) sigue disponible en el historial de Git.

## Para operar

| Documento | Para qué sirve |
| --- | --- |
| [`DATABASE_SETUP.md`](./DATABASE_SETUP.md) | Conectar Supabase/Postgres, crear las tablas, cargar el catálogo y crear usuarios del equipo |
| [`../VERCEL_ENV_VARS.md`](../VERCEL_ENV_VARS.md) | Variables de entorno obligatorias y recomendadas en Vercel |
| [`../README.md`](../README.md) | Arranque del proyecto, RBAC, agenda, inventario |
| [`auditoria-fase-1/README.md`](./auditoria-fase-1/README.md) | Fase 1: auditoría de enlaces y acciones, correcciones seguras y evidencia |

## Diseño y producto

| Documento | Para qué sirve |
| --- | --- |
| [`tienda-2027.md`](./tienda-2027.md) | Tienda: hero ritual, tarjetas editoriales, ficha por SKU, pedestal 3D, cómo subir los clips y qué queda pendiente |
| [`STORE_2027_MASTER.md`](./STORE_2027_MASTER.md) | Dirección de arte maestra del rediseño (hero, tarjetas, rejilla); se conserva como referencia |
| [`STORE_REDESIGN_2027.md`](./STORE_REDESIGN_2027.md) | La especificación original del Ingeniero (se conserva como referencia) |
| [`fase-4.md`](./fase-4.md) | Qué quedó conectado a la base de datos en el panel, decisiones «Próximamente» y checklist de prueba |
| [`santuario-ancestral.md`](./santuario-ancestral.md) | Sistema visual de la landing: paleta, contrastes verificados y reglas de legibilidad |

## Paleta (resumen de bolsillo)

Tienda y panel comparten la misma familia clara:

| Token | Hex | Uso |
| --- | --- | --- |
| `dk-crema` | `#F8F5F0` | Fondo general |
| `dk-arena` | `#EFE6D8` | Superficies y bandas |
| `dk-oro` | `#C59B5F` | Acento metálico: filetes, iconos, botones |
| `dk-oro-tinta` | `#765421` | Texto dorado legible (AA sobre crema) |
| `dk-cafe` / tinta | `#2C221E` | Títulos y texto principal |
| `dk-humo` | `#5D4F45` | Texto secundario |

`#C59B5F` **no** se usa para texto corrido sobre crema (2.35:1): para eso está
`#765421` (6.31:1). El oro puro se reserva para metal, filetes e iconografía.

## Convenciones del repositorio

- `tsc --noEmit`, `next build` y `node --test tests/*.test.mjs` deben pasar antes de fusionar.
- El esquema de Prisma no se toca sin migración acordada; lo que falta se marca «Próximamente».
- El checkout real es por WhatsApp; no hay pasarela de tarjeta instalada.
