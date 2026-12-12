# Eventos de FEDEANCO

Menú → **Eventos** (`/eventos`), **solo para afiliados a FEDEANCO** (por persona, `private.tercero_afiliado_federacion`; el resto no ve la entrada ni el atajo).

- **Los publica la federación** en `federacion_eventos` (nombre, fecha, lugar, descripción, imagen en el bucket privado `eventos-imagenes`) desde su propio panel. Apriscol solo los lee (`eventos_federacion`, hasta 50: primero los que vienen).
- **Cada persona responde** «Inscribirme» o «No me interesa» (`responder_evento`), y puede cambiarlo mientras el evento no haya pasado. Se guarda en `federacion_evento_respuestas` (con `tercero_id`, para que la federación sepa quién es); solo lo escribe esa función. No hay cobro.
- **Etiqueta «Nuevo»** en el menú (computador y «Más») y en la tarjeta mientras haya un evento por venir sin responder (`resumen_eventos`).
