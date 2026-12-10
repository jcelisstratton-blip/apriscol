# Registro con la federación (FEDEANCO)

Apriscol es una aplicación independiente de FEDEANCO. **La federación no ve nada de una finca ni de un animal hasta que un empleado suyo lo aprueba**, y la aprobación es definitiva. Lo económico (gastos, ventas, costos, nómina) nunca se comparte.

**Solo animales nuevos:** los animales que ya están en el libro genealógico de la federación (`animales.libro_id`, traídos con «Traer mis animales») ya le pertenecen y no tienen solicitud; la ficha lo dice («Ya registrado») y el disparador de la base rechaza la solicitud. Aplica a nacimientos y altas individuales (sin `libro_id`).

## Flujo (por animal)
1. **Solicitado:** el propietario o el administrador pulsa «Solicitar registro con FEDEANCO» en la ficha del animal (activo) y acepta el texto (`TEXTO_AUTORIZACION`). No se comparte nada.
2. **En visita:** la federación asigna a un empleado que va a la finca y revisa si el animal cumple las condiciones.
3. **Aprobado (definitivo):** se implanta el chip y se emite el registro genealógico; la solicitud guarda `chip`, `numero_registro` y `aprobado_en`. Solo desde aquí la federación ve la trazabilidad del animal. No hay botón de retirar y la base no lo permite.
4. **Con observaciones:** no se aprueba; cada visita deja sus observaciones por escrito. No se comparte nada. Al resolverlas, el criador pide una nueva revisión y la solicitud vuelve a «solicitado» (misma fila; el historial queda en las visitas).

## Qué hay
- **`solicitudes_registro_federacion`** (una fila por animal y federación): `estado` (`solicitado`, `en_visita`, `con_observaciones`, `aprobado`), `chip`, `numero_registro`, `aprobado_en`, `version_politica` (la versión del texto que se aceptó). Llave compuesta `(animal_id, finca_id)` hacia `animales`. Lee cualquier miembro de la finca y el superadmin; inserta quien gestiona (`private.puede_gestionar`). **Quien gestiona solo puede mover `con_observaciones` → `solicitado`**; las demás transiciones (`solicitado → en_visita`, `en_visita → con_observaciones | aprobado`) las hace el superadmin, que hoy hace de federación hasta que exista la app de FEDEANCO. Un aprobado no se puede cambiar ni borrar (disparador `solicitudes_registro_federacion_guardia`; check: aprobado ⇔ chip, registro y fecha). Nadie borra (`authenticated` sin `delete` ni `truncate`).
- **`visitas_registro_federacion`:** historial de visitas (`resultado` observaciones o aprobado, `observaciones` obligatorias si hay observaciones, `verificador`, `visitado_en`). Solo se agrega: la escribe el superadmin (la federación) y no se edita ni se borra.
- **Pantalla** `/mas/federacion` (Mi finca → «Registro con FEDEANCO»): cómo funciona y la lista de animales solicitados con su estado.
- **Tarjeta «Registro con FEDEANCO»** en la ficha (`fichas/TarjetaFederacion.tsx`): estado, últimas observaciones, chip y registro si está aprobado, y el botón de solicitar o de pedir nueva revisión (solo quien gestiona).
- **Acciones** `solicitarRegistro` / `pedirNuevaRevision` (`app/(app)/mas/federacion/actions.ts`): comprueban el rol en el servidor y la base lo vuelve a comprobar con RLS. Un doble toque no falla.
- **Reglas** en `lib/federacion.ts` (`animalCompartido`, `accionPosible`, `infoEstado`) con pruebas en `tests/federacion.test.mjs`.

## Pendiente
- **El texto (`TEXTO_AUTORIZACION`) está pendiente de revisión legal** (Ley 1581 de 2012), en especial que la aprobación sea definitiva. Al aprobar uno definitivo se cambia ahí y se sube `VERSION_TEXTO_FEDERACION`. Los términos (`/terminos`) y la política (`/privacidad`) deben nombrar a FEDEANCO como destinatario opcional.
- La **app de FEDEANCO** (bandeja de solicitudes, visitas, aprobación y lectura de lo aprobado) no vive en este repo: se resuelve con permisos sobre estas mismas tablas cuando se construya.

## Afiliación con correo, pago y aprobación (entrada endurecida)

El afiliado entra en este orden y nadie se salta un paso (la base lo exige, no solo la pantalla):

1. **Registro:** casilla «Soy afiliado a FEDEANCO» (`FormAuth`). Va en los datos del registro (`afiliado: "true"`); el disparador `private.afiliacion_al_registrarse` compara el correo con `terceros.correo` (`private.tercero_afiliado_libre`: sin fecha de retiro y no «NOSOCIO»; `estado_tercero` no se usa, y sin otra cuenta con ese tercero verificado) y, si coincide, crea la fila en `afiliaciones_federacion` (`correo_pendiente`). **La respuesta es siempre la misma** (no se revela si el correo existe) y los fallos del disparador se tragan. Tope: 8 registros «soy afiliado» por hora y por IP (`registrarse`).
2. **Correo verificado:** `confirmar_correo_afiliado()` (se llama desde `/auth/confirm` y desde `/onboarding/afiliacion`) pasa a `correo_verificado` solo si Supabase Auth marca el correo confirmado y sigue siendo el del tercero. Un tercero lo reclama una sola cuenta, y solo cuando está verificado (índice único parcial): registrarse con un correo ajeno sin poder abrirlo no bloquea al dueño.
3. **Pago:** `/onboarding/afiliacion` muestra US$ 20 (primer mes de Hacienda con tarifa de afiliado, no «una afiliación» única) y los datos de Nequi de `datosNequi()` (variables `NEQUI_NUMERO` / `NEQUI_TITULAR`).
4. **Comprobante:** foto o PDF al bucket privado `comprobantes-pago` (`<finca>/<uuid>.<ext>`, 5 MB, política de subida solo para el propietario con afiliación `correo_verificado`/`pago_enviado`); `enviar_comprobante_afiliacion` lo registra → `pago_enviado`.
5. **Aprobación:** el superadmin, en `/admin/afiliaciones`, abre el comprobante (URL firmada de 5 min) y aprueba con un clic (`admin_aprobar_afiliacion`: tarifa `afiliado_fedeanco` + `admin_confirmar_pago(hacienda, mensual, 20)`, queda en `pagos` y en la bitácora) o rechaza con motivo (`admin_rechazar_afiliacion`; la persona vuelve a adjuntar). Hasta entonces la finca sigue en Cría.
6. **Animales:** `/onboarding/animales` (documento + microchip) solo con la afiliación aprobada; `traer_animales_libro` lo exige y además que el titular del documento sea el enlazado al tercero verificado (`terceros.titular_id`, si lo tiene). `marcar_tarifa_afiliado` ya no se puede llamar: la tarifa solo la pone la aprobación.

`afiliaciones_federacion` es una tabla de la plataforma (llave: la cuenta; `finca_id` se llena al enviar el comprobante), sin escritura desde el navegador y con lectura solo propia (sin `tercero_id` ni ruta del comprobante) o del superadmin. Reglas y textos: `lib/afiliacion.ts`.
