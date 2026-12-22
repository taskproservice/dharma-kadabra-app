# Fase 1 · Auditoría y correcciones seguras

- **Fecha:** 22 de diciembre de 2026 (UTC)
- **Rama:** `arena/40487333-dharma-kadabra-app`
- **Base:** `cfc834b51cd017bda1ed0f0ebe1abe1e4192fcdc` (`main`)
- **Alcance:** revisión de enlaces y acciones, duplicaciones y código huérfano seguro. No se iniciaron las fases 2 ni 3. No se modificaron el catálogo de `/tienda`, `/paola`, Akáshicos, colaboradores, runas 360, Tarot ni Cozy. El único cambio bajo `components/dk/store` es el enlace del carrito; la implementación de Cozy no se modificó.

## Hallazgos y correcciones

| Área | Hallazgo | Cambio aplicado |
| --- | --- | --- |
| Enlaces según permisos | El acceso flotante a Cozy y «Editar el tour» se ofrecían incluso a roles que no podían abrir esas rutas. | El shell y Video consultan `isRouteAllowedForRole`. Cozy y Tour se ofrecen a ADMIN/ENGINEER; Marketing y Colaboradora no reciben el enlace. El mensaje vacío de Video no pide a Marketing editar una ruta prohibida. |
| Perfil del equipo | El formulario se ofrecía al equipo, pero la API rechazaba el guardado del nombre propio de Marketing y Colaboradora. Tras guardar, el botón seguía comparando con el nombre inicial. | PATCH permite exclusivamente `name` propio al equipo. No permite otra cuenta, `role` ni `active`; ADMIN/ENGINEER conservan gestión de cuentas y nadie puede cambiarse el rol ni auto-desactivarse. El formulario mantiene el nombre guardado y refresca la sesión visual del layout. |
| Agenda del dashboard | El mapa de citas conservaba una sola cita por hora; el conteo de huecos podía volverse negativo; Ingeniería veía acciones de creación/asignación que la API no permitía. Servidor UTC y navegador Tijuana mostraban distintos huecos y provocaban un error de hidratación. | Se muestran todas las citas simultáneas, se cuentan franjas únicas y se ocultan/deshabilitan creación y selección para Ingeniería. ADMIN y Colaboradora pueden crear según RBAC; solo ADMIN puede asignar. La agenda editorial usa `America/Tijuana` en servidor, navegador, FullCalendar y al guardar; la agenda pública conserva su comportamiento de zona del visitante. |
| Duplicación de disponibilidad | `lib/use-agenda.ts` y `lib/agenda-availability.ts` duplicaban cálculo de slots, bloqueos y claves. | El hook reexporta las funciones puras y usa la implementación compartida; se conservan sus nombres públicos. La plantilla pública sigue siendo 09:00–17:00; el dashboard editorial sigue 08:00–18:00. `lib/availability-settings.ts` es la parrilla semanal del colaborador, no un duplicado. |
| Marketing y Redes | Marketing ofrecía categorías de alta no admitidas por el catálogo; Redes decía que publicaba y sincronizaba automáticamente aunque solo guarda estado local. | Marketing usa `STORE_CATEGORIES`, como Inventario y la tienda, sin modificar el catálogo público. Redes identifica la cola y el botón como borradores locales y aclara que no publica automáticamente. No se añadió API ni persistencia. |
| KPI de stock | El Panel Admin calculaba el total a partir de una consulta limitada a cinco productos. | Se consulta el total con `count`; la lista se limita a cinco resultados y la interfaz muestra tres por diseño. |
| Carrito y marca | El enlace del carrito vacío apuntaba a `#piezas`, que no existe; el logo del header podía reducir su ancho en móvil y emitir un aviso de Next Image. | El enlace apunta a `/tienda#coleccion`, destino existente; el logo conserva su ancho con `shrink-0` sin cambiar su diseño. |
| Código huérfano | `components/home/home-effects.tsx` no tenía importadores; `components/home/main.js` solo lo importaba ese componente. | Se eliminaron ambos. Se conservaron `components/home/chakras-section.tsx` y `chakras-3d.js` (sí usados), `components/store/pieza.tsx` (huérfano conservado por prudencia), `docs/memoria-hero/{hero.css,hero.js}` (Akáshicos los importa) y assets sin referencias textuales. Se quitaron imports muertos en home, agenda, info, Redes y Prisma. |

## Verificación

| Comando / comprobación | Resultado |
| --- | --- |
| `npm test` | **56/56**; incluye permisos, perfil propio, citas simultáneas, huecos y zona horaria editorial. Node avisa que algunos `.ts` se reparsan como ES modules; no falla. |
| `npx tsc --noEmit` | Correcto, sin errores. |
| `npm run build` | Correcto; Next 15.5.29, compilación de producción y 18 páginas estáticas. El script generó Prisma WASM (`--no-engine`) porque el mirror de motores no estaba accesible. |
| `TZ=America/Los_Angeles node --test tests/agenda-availability.test.mjs` | **12/12**; además del servidor UTC y navegador Tijuana de las pruebas visuales. |
| `git diff --check` | Sin errores de whitespace. |
| Navegador público | `/`, `/agenda`, `/tienda`, `/login` a **360, 768 y 1440 px**: 12/12 respuestas HTTP 200, cero desbordamientos horizontales, cero imágenes cargadas rotas detectadas y cero `pageerror` de JavaScript. |
| Enlaces y acciones públicas | `#paola` y `#rituales` existen; clic de «Ver próximos rituales» comprobado. Carrito vacío abre, enlaza a `/tienda#coleccion`, llega al destino y se cierra. También HTTP 200 en `/lecturas`, `/lecturas/akashicos`, `/lecturas/runas`, `/servicios/runas`, `/registros-akashicos`, `/equipo`, `/mi-cuenta` y los tres enlaces legales. |
| Dashboard autenticado con datos de prueba | 7 comprobaciones: agenda ADMIN/ENGINEER/COLLABORATOR; enlaces de Video ADMIN/MARKETING; guardado del nombre propio y restricciones; KPI total de stock. ADMIN e Ingeniería ven citas simultáneas; Colaboradora ve solo las suyas. Marketing obtuvo 403 al intentar editar otra cuenta, cambiar rol o desactivarse. Sin errores de JavaScript ni hidratación. |
| Dashboard sin sesión | `/dashboard` y `/dashboard/agenda` devuelven **307** al login con `callbackUrl`. |

### Límites del entorno

- No hay `DATABASE_URL` configurada en este checkout. `/agenda` devuelve 503 en `/api/collaborators` y `/api/availability?month=2026-12`; `/tienda` devuelve 200 pero registra errores de Prisma al leer catálogo y registrar visitas. No se verificó el catálogo real, la compra ni una reserva persistida. La captura pública se realizó sin fixture.
- Las pruebas autenticadas usaron sesiones locales cifradas y un fixture externo de Prisma, no una base real ni un login con credenciales reales. Se comprobó el flujo del formulario y el 403 de la API; no se afirma persistencia de producción. El fixture y los scripts de navegador no forman parte del repositorio.
- En `/tienda` se observó `net::ERR_ABORTED` en `/media/limpieza-energetica.mp4` con movimiento reducido, a los tres anchos. El componente pausa el video fuera de vista y con movimiento reducido; no se verificó reproducción normal ni se modificó ese componente. NextAuth avisó de `NEXTAUTH_URL` en el primer acceso a `/login` sin configuración.
- Se dejaron intactos los controles que ya se anuncian como pendientes: notificaciones del topbar, foto/Instagram/sitio del perfil, generador de video de Inventario y pasarela de pagos. Las publicaciones de Redes siguen siendo una demostración local, sin API ni persistencia; no se confunden con enlaces rotos.

## Evidencia

| Evidencia | Archivos |
| --- | --- |
| Inicio | [360 px](capturas/inicio-360.webp) · [768 px](capturas/inicio-768.webp) · [1440 px](capturas/inicio-1440.webp) |
| Agenda pública | [360 px](capturas/agenda-360.webp) · [768 px](capturas/agenda-768.webp) · [1440 px](capturas/agenda-1440.webp) |
| Tienda | [360 px](capturas/tienda-360.webp) · [768 px](capturas/tienda-768.webp) · [1440 px](capturas/tienda-1440.webp) |
| Login | [360 px](capturas/login-360.webp) · [768 px](capturas/login-768.webp) · [1440 px](capturas/login-1440.webp) |
| Dashboard con fixture | [Agenda ADMIN](capturas/dashboard-agenda-admin-1440.webp) · [Video MARKETING, 360 px](capturas/dashboard-video-marketing-360.webp) · [Perfil MARKETING](capturas/dashboard-perfil-marketing-1440.webp) |
| Datos de navegador | [Resultados públicos](capturas/resultados.json) · [Resultados dashboard](capturas/dashboard-resultados.json) · [Enlaces y acciones](capturas/enlaces-resultados.json) |

Las capturas son del primer viewport, en WebP y con movimiento reducido; el indicador de desarrollo de Next se ocultó únicamente al capturar, no los errores del JSON. Los nombres y datos del dashboard son sintéticos.
