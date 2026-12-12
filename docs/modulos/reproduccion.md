# Reproducción

Movido desde `CLAUDE.md`; sigue siendo ley del repo. Si cambia el proceso, se actualiza aquí en el mismo commit.

## Empadre (temporada de monta)

Se trabaja en **Hato → filtro «Empadre»** (`/hato?vista=empadronamiento`: crear, agregar hembras, cerrar) y **Reproducción → Empadre** (`/reproduccion?vista=empadronamiento`) es el resumen global con filtros de estado y fechas y con qué hembras se hizo cada temporada. Las hembras se eligen **ya al crear la temporada** (hoja con endogamia por pareja) o después con «Agregar hembras», y **solo entran hembras libres**: sin gestación, sin servicio esperando diagnóstico y fuera de otra temporada abierta (UI, acción y disparador lo exigen). El semental puede ser **del hato o de otro hato** (prestado: `sementales_externos` con chip, hato de origen, dueño, préstamo y sanidad; sin genealogía, así que no hay endogamia que calcular). **Cada semental tiene su número de hembras** (`empadronamiento_machos.num_hembras`, obligatorio): es un **tope exacto** y, al crear la temporada, las hembras elegidas deben ser justo ese número (UI, acción y disparador lo exigen). El máximo recomendado por especie y edad (`capacidadSemental`) solo avisa cuando el número lo supera. La endogamia de una pareja **se calcula y se bloquea antes de asignarla** (`empadronamiento_endogamia`, disparador `emp_hembras_validar`): «llega al umbral» = misma regla que el color «Alta» (`private.sobre_umbral`); solo entra como **excepción registrada**. Al cerrar, cada hembra queda **servida** (monta natural en la fecha base) y de ahí manda `v_repro_hembras`; nunca se guarda una fecha de parto aparte. Una temporada cerrada no se cambia.

**Sin señal:** las montas y los diagnósticos de gestación (ecografía o palpación) también se anotan en «Registrar sin señal» (`/campo`) y se envían solos al volver la señal; crear, asignar y cerrar la temporada sigue siendo con señal. Ver `docs/modulos/sin-senal.md`.

## Servicios (monta, inseminación y transferencia de embrión)

Se registran desde la ficha de la hembra (`FormServicio`) y cada tipo pide solo lo suyo; la acción (`leerServicio`) lo exige y **solo guarda en cada tipo los datos que le corresponden** (no queda una pajilla en una monta):

- **Monta natural:** reproductor obligatorio, del hato o de otra finca (`macho_id` / `macho_externo`). Sin pajilla.
- **Inseminación artificial:** reproductor donante (hato, otra finca o banco), **código o banco de la pajilla / lote** (`semen_lote`) y **tipo de inseminación** (`tecnica_inseminacion`: cervical, transcervical, laparoscópica, como tarjetas); técnico opcional (`responsable`).
- **Transferencia de embrión:** la hembra del servicio es la **receptora**. Padre genético (`macho_id` / `macho_externo`), **madre genética** (`madre_genetica_id` hembra del hato de la misma especie y distinta de la receptora, o `madre_genetica_externa`), **código o lote del embrión** (`embrion_codigo`) y **tipo de transferencia** (`tipo_transferencia`: fresco, vitrificado, congelado, como tarjetas); técnico opcional.

**Endogamia al elegir el macho** (`EndogamiaServicio`, `lib/cruza-cliente.ts`): en cuanto hay macho y pareja, el formulario muestra el porcentaje de endogamia de la cría, su nivel frente al umbral de la finca (aceptable, a vigilar, alta, muy alta), la recomendación, un aviso si algún pedigrí está incompleto y «Ver de dónde viene» (ancestros repetidos y rutas). Usa los mismos cálculos del simulador de cruza (`simular_endogamia`, `completitud_pedigri`, `explicar_cruza`). La pareja es **la hembra** en la monta y la inseminación, y **la madre genética** en la transferencia de embrión (la receptora no aporta genes). Con un macho o una madre de otra finca no hay pedigrí: dice «Sin dato de endogamia», nunca 0 %. **Solo informa, no bloquea**: el servicio es un hecho que ya ocurrió (a diferencia del empadre, que sí pide excepción antes de asignar la pareja); no se guarda, se calcula.

Migración `20261024135534_servicios_datos_por_tipo` (solo agrega columnas). `v_servicios` no incluye las columnas nuevas (la usa solo el inicio). Los servicios antiguos que no tengan estos datos se leen igual; al editarlos se piden los que falten.

## Diagnóstico de gestación

Se registra desde la ficha de la hembra (`FormDiagnostico`). **Siempre cuelga de un servicio activo**: `servicioVigente` (`lib/servicio-vigente.ts`) lo busca en el servidor (el navegador no lo elige) y es el último servicio de la hembra mientras no haya un parto o aborto desde entonces y su último diagnóstico no sea «Vacía». Sin él no se guarda (la pantalla lo explica y lleva a «Registrar servicio»; la acción y el disparador `diagnosticos_validar_servicio` lo exigen). Al editar, el diagnóstico conserva su servicio.

Cada método pide lo suyo y solo guarda sus datos (opciones como tarjetas). Las reglas viven en `reglasDiagnostico` (`lib/diagnostico-reglas.ts`), que usan la ficha y el registro sin señal:

- **Ecografía** (si el resultado no es «Vacía»): días de gestación estimados, fetos detectados (único, mellizos, trillizos, cuatro o más) y viabilidad fetal (latido / sin actividad). Con «Gestante» los tres son obligatorios y «Sin actividad» no confirma gestación; los días no pueden superar los transcurridos desde el servicio (+10).
- **Palpación:** indicador (no volvió a celo, retornó al celo, llenado uterino, revisión manual; «retornó al celo» no puede quedar gestante) y condición corporal (obligatoria si queda vacía: decide si vuelve al lote de reproducción).
- **Otro método:** prueba o kit y su resultado, ambos obligatorios.

El estado sale de `v_repro_hembras`, no se guarda: **Gestante** → estado gestante y parto previsto = servicio + días de gestación de la especie en la finca (150 caprinos, 147 ovinos por omisión); **Vacía** → disponible otra vez (servicio, sincronización o empadre); **Dudoso** → sigue «servida» y se muestra como **«En observación»** (`enObservacion`), y el panel avisa para repetir la prueba entre **14 y 21 días** después (`ventanaRepetirDx`, tarjeta «Diagnósticos para repetir»). Migración `20261024140929_diagnosticos_datos_por_metodo` (solo agrega columnas y un disparador de inserción).

## Parto (normal, asistido, cesárea y aborto)

`FormParto` se adapta al tipo de evento (`datosPorTipoParto`, `lib/parto-reglas.ts`, lo exige la acción y solo se guarda lo del tipo):

- **Parto normal:** sin asistencia. Crías (una fila por cría, hasta 8: sexo, **estado viva/muerta** como tarjetas, peso al nacer en kg, arete opcional y nombre), complicaciones y observaciones. Una cría viva con arete se crea también como animal del hato (madre y padre del servicio); una muerta no. **Al corregir un parto** se puede cambiar el sexo, el peso y si nació **viva o muerta** de las crías que todavía no son animales (`corregir_crias`; las que ya son animal se corrigen en su ficha). La lista de partos y la ficha dicen cuántas nacieron vivas y cuántas muertas (`resumenCrias`).
- **Parto asistido:** lo mismo más **«Asistido por» (obligatorio)**.
- **Cesárea:** la misma sección de crías vivas y muertas, más **«Asistido por» (obligatorio)**, las **complicaciones quirúrgicas** (`complicaciones`) y el **protocolo posoperatorio y fármacos administrados** (`protocolo_posoperatorio`).
- **Aborto:** sin crías ni pesos. Pide fecha, **causa aparente obligatoria** (`causa_aborto`: infecciosa, nutricional, trauma o estrés, tóxica o medicamentos, desconocida, como tarjetas; con «Infecciosa» avisa de aislar a la hembra y manejar el feto con guantes) y complicaciones y **observaciones clínicas** (`observaciones`) para el control epidemiológico; «Asistido por» es opcional.

Al corregir un parto cambian la fecha, el tipo (dentro de su grupo: un aborto no se vuelve parto ni al revés) y los datos clínicos; las crías se corrigen desde su ficha. Migración `20261024143319_partos_datos_por_tipo` (solo agrega columnas y amplía `registrar_parto`).

## Asistido por (veterinario de la finca u otra persona)

`AsistidoPor` son **dos tarjetas excluyentes: «Veterinario» u «Otra persona»**. Con «Veterinario» se elige entre los veterinarios del equipo (con uno solo ya viene elegido) o se **agrega uno ahí mismo** (nombre, tarjeta profesional y teléfono; solo el propietario o un administrador, y solo si el plan incluye personal: `agregar_veterinario` lo deja en Equipo como prestación de servicios, sin valor definido y sin acceso a la app); con «Otra persona» se escribe su nombre. El nombre **se copia en el registro** (no se enlaza): si cambia el equipo, el historial sigue diciendo quién asistió en su momento. Las especialidades del veterinario no filtran ni bloquean nada.

Dónde va: **parto asistido y cesárea** (obligatorio, `partos.asistido_por`), **aborto** (opcional), **inseminación y transferencia de embrión** (`servicios.responsable`, opcional) y **diagnóstico de gestación** (`diagnosticos_gestacion.responsable`, opcional). **No aplica en el parto normal** (ni en la monta natural, que conserva su campo «Responsable» de texto). `partos.responsable_quirurgico` quedó en desuso: sus datos se copiaron a `asistido_por` y el propietario la retira en una migración aparte.

Quién aparece como veterinario: el personal activo con `es_veterinario` (se marca al agregar a alguien con el perfil «Veterinario», **con o sin correo**: un veterinario externo no necesita la app). Salen de `veterinarios_finca(p_finca)` (`lib/veterinarios-servidor.ts`), una función `security definer` porque `personal` es del módulo de contabilidad (tiene sueldos) y quien registra reproducción no puede leerla: entrega solo nombre y tarjeta profesional, nunca sueldo, teléfono ni correo. Migraciones `20261024152659_veterinarios_finca_y_responsable_diagnostico` y `20261024154239_asistencia_veterinario_y_asistido_por`.

## Trazabilidad de la cría

`/reproduccion/crias/<id de la cría>` (`app/(app)/reproduccion/crias/[id]/page.tsx`; reglas puras en `lib/trazabilidad.ts`): de quién nació (madre, padre del servicio o del animal, tipo de parto, peso al nacer), **dónde está hoy y dónde estaba en cualquier fecha**, y todo lo que le ha pasado en una sola línea de tiempo (nacimiento, registro con arete, entradas a corrales, pesajes, sanidad con su lote, baja). Nada se guarda aparte: sale de `crias`, `partos`, `movimientos_animales`, `pesajes`, `v_eventos_animal` y `bajas`. Un movimiento cubre desde su fecha de entrada hasta antes de la salida (el día del traslado ya cuenta en la nueva instalación; `estanciaEn`).
- **Cría sin arete:** todavía no es un animal y no tiene movimientos propios, así que se sigue a **su madre desde el nacimiento** y la pantalla lo dice (se asume que la cría está con ella). Cuando se crea el animal con esta madre, la línea de tiempo pasa a usar los movimientos de la cría.
- **Dónde se entra:** en el parto (`/reproduccion/partos/<id>`) la tarjeta «Trazabilidad de las crías» lista cada cría; y en la ficha de un animal nacido de un parto registrado, la tarjeta Ubicación trae «Ver trazabilidad desde el nacimiento».
- Cada parte respeta el módulo: los corrales solo si el rol ve Corrales, la sanidad solo si ve Sanidad.

**Sin señal:** monta, diagnóstico y **parto con sus crías** también se anotan en «Registrar sin señal» (`/campo`) con las mismas reglas (`lib/servicio-reglas.ts`, `lib/diagnostico-reglas.ts`, `lib/parto-reglas.ts`) y se envían solos sin duplicar; ver `docs/modulos/sin-senal.md`.

## Solicitar CRG en un nacimiento

En `/reproduccion/partos/<id>` (solo quien gestiona la finca) la tarjeta «Certificado de registro (CRG)» (`TarjetaCrg.tsx`) lista las crías **vivas, activas y con arete** que no vienen del libro genealógico. Por cada una, sin solicitud todavía:
- **Afiliado a FEDEANCO** (afiliación aprobada o vínculo verificado): botón «Solicitar CRG» (`solicitarCRG` en `app/(app)/mas/federacion/actions.ts`). Antes de crear la solicitud (la misma de «Solicitar registro con FEDEANCO») se revisan sus consecutivos con `consecutivos_para_crg(parto)`: tabla `consecutivos` (`tercero_id` del afiliado, `formulario_codigo`, **`estado = 0` = disponible**; 1 = usado con animal y fecha; solo la lee el superadmin, por eso la función es `security definer` y devuelve solo conteos). Se exige el formulario **del servicio con que quedó preñada la hembra** más **A04** (denuncia de nacimiento): monta directa **A01**; monta grupal o empadronamiento **A01a** (monta natural cuyo servicio salió de un empadre cerrado de esa hembra, `fecha_base` = fecha del servicio); inseminación **A02**; transferencia de embriones **A03**; sin servicio, A01. **A08 (lavado de embriones) y A10 (colecta de semen) no se exigen:** son de la donante y del macho. **Se usa un consecutivo de cada formulario por cría:** «Solicitar CRG» abre la lista de los consecutivos disponibles de cada uno (el más bajo ya elegido; hasta 100 por formulario) y «Confirmar solicitud» llama a `solicitar_crg(parto, animal, consecutivos, versión)`, que en **una sola transacción** comprueba que son del afiliado y están en estado 0, los pasa a **estado 1** (`fecha_uso` = hoy en Bogotá, `solicitud_registro_id` = la solicitud) y crea la solicitud de registro; un doble toque no gasta nada. Si falta alguno, el aviso dice cuál y que debe adquirir los consecutivos; si no tiene ninguno, que para registrar al nuevo animal debe adquirir los consecutivos correspondientes. 
- **No afiliado:** botón «Afiliarse a FEDEANCO» → `/onboarding/afiliarme` (valor y cuenta de pago desde la base, con soporte adjunto).
Reglas de aviso en `lib/crg.ts` (pruebas en `tests/crg.test.mjs`); la regla de qué formularios exige vive solo en la función SQL.
