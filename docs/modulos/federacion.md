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

1. **Registro:** sin casilla ni pregunta. El disparador `private.afiliacion_al_registrarse` compara el correo con el que se registra la persona con `terceros.correo` (`private.tercero_afiliado_libre`: sin fecha de retiro y no «NOSOCIO»; `estado_tercero` no se usa, y sin otra cuenta con ese tercero verificado) y, si coincide, se deduce que es afiliado y crea la fila en `afiliaciones_federacion` (`correo_pendiente`). **La pantalla y la respuesta son siempre las mismas** (no se revela si el correo existe) y los fallos del disparador se tragan: solo quien abre el correo de verificación pasa al pago. Quien llega por una invitación a una finca sigue a la invitación.
2. **Correo verificado:** `confirmar_correo_afiliado()` (se llama desde `/auth/confirm` y desde `/onboarding/afiliacion`) pasa a `correo_verificado` solo si Supabase Auth marca el correo confirmado y sigue siendo el del tercero. Un tercero lo reclama una sola cuenta, y solo cuando está verificado (índice único parcial): registrarse con un correo ajeno sin poder abrirlo no bloquea al dueño.
3. **Pago:** `/onboarding/afiliacion` muestra US$ 20 (primer mes de Hacienda con tarifa de afiliado, no «una afiliación» única) y los datos de Nequi de `datosNequi()` (variables `NEQUI_NUMERO` / `NEQUI_TITULAR`).
4. **Comprobante:** foto o PDF al bucket privado `comprobantes-pago` (`<user_id>/<uuid>.<ext>`: el pago va ANTES de la finca, 5 MB, política de subida solo para la propia persona con afiliación `correo_verificado`/`pago_enviado`); `enviar_comprobante_afiliacion` lo registra → `pago_enviado`.
5. **Aprobación:** el superadmin, en `/admin/afiliaciones`, abre el comprobante (URL firmada de 5 min) y aprueba con un clic (`admin_aprobar_afiliacion`: tarifa `afiliado_fedeanco` + `admin_confirmar_pago(hacienda, mensual, 20)`, queda en `pagos` y en la bitácora) o rechaza con motivo (`admin_rechazar_afiliacion`; la persona vuelve a adjuntar). Hasta entonces la finca sigue en Cría. Si la persona no tiene finca, la aprobación **la crea** (nombre del criadero del libro genealógico, o «Mi finca») con ella de propietaria; quien inicia sesión sin finca cae en `/onboarding/afiliacion` (`lib/contexto.ts`), y con el pago aprobado el panel la lleva a `/onboarding/animales` mientras no resuelva el paso. No se envía correo de aprobación (no hay servicio de correo propio): la persona entra con su usuario y su contraseña y la app la lleva al paso que le toca.
6. **Animales:** `/onboarding/animales` (documento + microchip) solo con la afiliación aprobada; `traer_animales_libro` lo exige y además que el titular del documento sea el enlazado al tercero verificado (`terceros.titular_id`, si lo tiene). `marcar_tarifa_afiliado` ya no se puede llamar: la tarifa solo la pone la aprobación.
7. **Datos:** probados documento + microchip, `traer_animales_libro` anota `datos_verificados_en` y `/onboarding/datos` muestra lo que FEDEANCO tiene de su finca (`prefijos`, el del libro genealógico primero; si hay varios se elige) y de ella (`terceros`) mediante `datos_afiliado_federacion()` (la base lo niega sin esa prueba). Todo editable: el formulario de la finca (`FormFinca` con `siguiente`) y «Mis datos» (`perfiles.direccion/departamento/municipio/profesion`); nada se guarda sin que lo confirme. **Después** (`lib/datos-federacion.ts`), al traer los animales y al abrir «Mis datos» / «Datos de la finca», lo de `terceros` y `prefijos` se guarda mientras no haya nada propio (nunca se vuelve a poner si la persona lo borra). «Mis datos» muestra además, solo informativos, tipo y número de identificación, correo y fecha de ingreso (`datos_afiliado_federacion`) y tiene `perfiles.url` editable; «Datos de la finca» lista los prefijos del afiliado para llenar el formulario con uno; la moneda no se pregunta (todas COP por ahora). Los nombres DANE se igualan con las listas de la app en `lib/ubicacion-nombres.ts`.

`afiliaciones_federacion` es una tabla de la plataforma (llave: la cuenta; `finca_id` se llena al enviar el comprobante), sin escritura desde el navegador y con lectura solo propia (sin `tercero_id` ni ruta del comprobante) o del superadmin. Reglas y textos: `lib/afiliacion.ts`.

## Cuentas anteriores al registro de afiliados (vínculo)

Una cuenta creada antes del flujo de afiliación no tiene fila en `afiliaciones_federacion`, así que `datos_afiliado_federacion()` la negaba y «Mis datos» / «Datos de la finca» salían sin lo de FEDEANCO. Ahora esas pantallas ofrecen «¿Eres afiliado a FEDEANCO?» (`FormVincularFederacion`, acción `vincularFederacion`): documento + microchip llaman a `vincular_datos_federacion(finca, documento, chip)`, con las mismas protecciones de `traer_animales_libro` (10 intentos/hora por persona, 30 fallidos/hora por titular, respuesta neutra) pero **sin importar animales**. Si pasa, guarda `vinculos_federacion(user_id, tercero_id)` (el tercero es el que tiene el `titular_id` del documento) y `datos_afiliado_federacion()` usa la afiliación verificada **o** el vínculo. Al vincular, la ubicación escrita a mano de la finca (sin vereda) se reemplaza una vez por la oficial. Limitación: si el titular no tiene animales con chip en `libro_genealogico` (caso de la finca de prueba WALY), no hay chip que probar y el vínculo no es posible por esta vía.

## Quien no es afiliado: elegir plan

Si el correo del registro no está en `terceros`, no hay afiliación y la cuenta sin fincas va a `/onboarding`, que la manda primero a `/onboarding/plan` (los cuatro planes de `lib/planes.ts`). El plan elegido viaja como `?plan=` y como campo oculto `plan` de `FormFinca`; `crearFinca` crea la finca (siempre en Cría) y, si el plan es superior, lleva a `/mas/plan?elegido=<plan>`, donde está «Mejorar mi plan» con el pago por Nequi (la base vuelve a comprobar que solo se suba). Si elige Cría sigue a «¿Cómo quieres empezar?». El afiliado nunca pasa por aquí: `crearFinca` lo manda al pago antes. «Agregar otra finca» no cambia.

Debajo de los planes hay un botón «Afiliarme a FEDEANCO» que lleva a `/onboarding/afiliarme`: el valor y la cuenta de pago salen de la base y se adjunta el soporte (ver [`asociaciones.md`](asociaciones.md)). Lo aprueba FEDEANCO o el superadmin, y después llena sus datos (ver [`asociaciones.md`](asociaciones.md)).

## Solicitar CRG desde un nacimiento

El botón «Solicitar CRG» (o «Afiliarse a FEDEANCO» si la persona no es afiliada) está en el parto de cada cría y valida los consecutivos en estado 0 del servicio de la hembra (A01, A01a, A02 o A03), A04 y A05 (CRG), deja elegir uno de cada uno y los marca usados (estado 1) al crear la solicitud. Detalle en [`reproduccion.md`](reproduccion.md#solicitar-crg-en-un-nacimiento). Nota: «Solicitar registro con FEDEANCO» desde la ficha del animal sigue sin esa validación (la regla del dueño es solo para nacimientos).

### En qué va el pago de quien no está en terceros

`/onboarding/afiliarme` lee `solicitudes_afiliacion_soporte` (`estadoSoporte` en `lib/afiliacion.ts`): sin envíos o `rechazado` muestra cuánto pagar y el adjunto (con el motivo); `enviado` muestra «en revisión» y «Revisar verificación de pago»; `aprobado` manda sobre cualquier otro y lleva a `/onboarding/afiliarme/datos`. Una cuenta sin fincas con algún soporte vuelve a esta pantalla y no a la elección de plan. La aprobación de FEDEANCO (`federacion_aprobaciones_afiliacion`) pasa sola la solicitud a `aprobado` (disparador `federacion_aprobacion_marca_soporte`); el superadmin también puede resolverla en la base con `admin_resolver_soporte_afiliacion`.

## Consecutivos

«Consecutivos» (Mi finca → `/mas/consecutivos`, quien gestiona): el afiliado pide consecutivos de cualquiera de los `formularios` (1 a 200; una solicitud pendiente por formulario) y ve sus solicitudes en `federacion_solicitudes_consecutivos`; FEDEANCO las aprueba en su app y genera los números en `consecutivos`. Todo pasa por `mis_consecutivos()` y `solicitar_consecutivos()`. «Afiliado» se define una sola vez (`private.tercero_afiliado_federacion`): solicitud aprobada, vínculo, o afiliado nuevo con soporte de pago aprobado; `crg_contexto` usa la misma.

Cada solicitud exige un **documento soporte** (bucket privado `soportes-consecutivos`, carpeta de la persona; columna `soporte_ruta`; `anexar_soporte_consecutivos` para las pendientes anteriores). El afiliado nuevo queda con la tarifa de afiliado, y «Afiliarme a FEDEANCO» compara Hacienda con y sin afiliación (`BeneficioAfiliado`).

La pantalla calcula el **valor a pagar** (cantidad × valor del formulario) y muestra la cuenta de `cuentas_pago_fedeanco` (la de concepto `afiliacion`). Cada solicitud guarda el `valor_unitario` con que se pidió.

Cada solicitud tiene además `valor_total` (columna generada: cantidad × `valor_unitario`), para que FEDEANCO lo lea por código de formulario.

**Nacimientos:** al registrar un parto con crías vivas con arete, quien gestiona pasa a «Nacimiento guardado» (`/reproduccion/partos/<id>?nuevo=1`): afiliado → «Solicitar CRG»; no afiliado → «Afiliarse a FEDEANCO» (el mismo recorrido de los planes; con finca ya creada no crea otra: le pone prefijo y tarifa de afiliado).
