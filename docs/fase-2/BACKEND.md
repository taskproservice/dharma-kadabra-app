# Agenda, colaboradores y tienda

Usar la base de datos, autenticación y correo que el proyecto **ya tenga**. Revisar antes de crear nada.

## Agenda electrónica
Tabla `citas`: id, servicio, colaborador_id, inicio (timestamptz), nombre, correo, estado (`solicitada`, `confirmada`, `cancelada`), creada.
Índice único en (colaborador_id, inicio) para citas no canceladas.

Conectar `dk/Agenda.jsx` desde un componente cliente:
- `ocupados(fecha, guia)` → `GET /api/citas/ocupadas?fecha=&guia=` → `["10:00"]`. No devolver nombres ni correos.
- `onReservar(datos)` → `POST /api/citas`; lanzar error si la respuesta no es exitosa.

En el servidor: validar fecha futura, día y hora dentro de `HORARIO` (zona America/Tijuana), servicio y colaborador válidos; asignar colaborador libre si viene "sin preferencia"; tomar el precio del servidor; limitar envíos repetidos; responder 409 si el horario se ocupó.
Correo al cliente y al equipo. Enlazar el aviso de privacidad bajo el botón.
En el panel existente: lista de citas con confirmar y cancelar, solo para el equipo.
Cobro en línea: no incluido; preguntar al dueño.

## Colaboradores
Cuando haya base de datos: slug, nombre, rol, foto, frase, bio, servicios[], activo. Sustituir `EQUIPO` de `datos.js`.

## Tienda
Producto: nombre, categoría (pulsera, cadena, runa, piedra, talismán), piedra, chakra, precio, existencias, fotos, descripción, activo.
No describir las piedras con promesas de salud.
