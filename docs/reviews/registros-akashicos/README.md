# /registros-akashicos · caché y revisión

Se eligió la opción B: `app/registros-akashicos/page.tsx` exporta `dynamic = "force-dynamic"`. La ruta usa textos y precios de `data/akashic-content.ts` y `lib/data/services.ts`; no consulta datos mutables ni depende de ISR. No se creó endpoint de revalidación ni se necesita token/secret nuevo. El diseño, los textos y el comportamiento de la lectura no se cambiaron.

## Verificar después de desplegar

```bash
curl -fsS -D - -o /dev/null https://dharma-kadabra.vercel.app/registros-akashicos
```

Respuesta esperada: `200 OK` y `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`; no deben aparecer `X-Nextjs-Stale-Time` ni `X-Nextjs-Prerender`. No se invoca `revalidatePath`: cada solicitud obtiene HTML del despliegue activo. Si el alias aún muestra `PRERENDER` inmediatamente después del deploy, comprobar que el despliegue activo sea el del PR y esperar la propagación del alias; el endpoint antiguo no puede invalidar el HTML de un despliegue nuevo. La purga del CDN no sustituye este cambio de ruta.

Comprobado en `next start` (producción local), en cuatro tamaños, con 200 y las cabeceras anteriores; no hubo errores de página. [Datos de navegador y cabeceras](../equipo/verificacion.json).

## Rendimiento

- **LCP:** puede añadir renderizado/TTFB y un arranque en frío frente a HTML prerenderizado. El contenido es local, el LCP es el titular y las fuentes ya están autoalojadas y precargadas; no se añadieron imágenes, dependencias ni JS. Medición local orientativa: 180 ms (360), 256 ms (768), 228 ms (1440), 240 ms (2560); no es medición de campo ni de Vercel.
- **CLS:** se espera 0; no se insertan datos asíncronos ni se cambió el layout. Se midió 0 en las cuatro resoluciones locales. Confirmar con datos reales de Vercel tras el deploy si se necesita una referencia de producción.

## Capturas

- [360 px](registros-akashicos-360.webp) · [Hero 360](registros-akashicos-360-hero.webp)
- [768 px](registros-akashicos-768.webp)
- [1440 px](registros-akashicos-1440.webp) · [Hero 1440](registros-akashicos-1440-hero.webp)
- [2560 px](registros-akashicos-2560.webp)
