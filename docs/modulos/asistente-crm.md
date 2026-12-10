# CRM del asistente de atención al cliente

Cada persona que habla con el asistente de Apriscol (primero el chat de la web apriscol.shop; después WhatsApp, solo respondiendo) queda registrada
con su celular, sus preguntas, las respuestas del asistente y un estado de seguimiento. **Solo lo ve el superadministrador de la plataforma**
(`plataforma_admins`), en `/admin/asistente`. **Estado (5 dic 2026):** hechos la base, las funciones con las que el bot registra todo, el panel y
«Mi celular» en la cuenta; el chat de la web que escribe aquí está en [`asistente-chat.md`](asistente-chat.md).

## Decisiones (del dueño del producto, 5 dic 2026)

- «El administrador» del CRM es el **superadministrador de la plataforma**, no el rol «administrador» de cada finca: los contactos del bot no son de ninguna finca.
- **Sin plan:** el bot pide como mínimo el celular antes de responder y da **5 preguntas en total**. **Con plan:** no pide nada y da **15 preguntas al día** (día calendario de Colombia).
- **«Con plan»** = la cuenta vinculada es miembro (**cualquier rol**) de una finca con el plan al día: `vigente`, `por_vencer` o `gracia` (no `bloqueada` ni `pendiente`).
  Ojo: hoy una finca nueva nace sin fecha de vencimiento (`vigente`), así que cualquiera que haya creado una finca cuenta como «con plan» hasta que exista el plan obligatorio para usuarios nuevos (ver `vigencia-plan.md`).
- **Cómo se reconoce al cliente**, en este orden: (1) **sesión**: si chatea con su cuenta abierta, el servidor pasa su `user_id` y no se le pide nada; (2) **celular**: el que da en el chat se cruza con «Mi celular» de las cuentas (`perfiles.telefono`); (3) **a mano**: el superadmin lo vincula por correo desde la ficha. Un vínculo manual el bot no lo cambia.
- **Datos personales (Ley 1581): pendiente de revisión legal.** El texto del aviso NO está escrito aquí. El contacto guarda solo la **constancia**: qué versión del aviso vio (`aviso_version`, la que mande el chat), cuándo y por qué canal; si la versión cambia, se actualiza la constancia.

## Datos (`20261205153251_crm_asistente`)

Tablas de **plataforma** (sin `finca_id`, fuera de `crear_politicas_finca`), como `pagos` y `libro_genealogico`: RLS activa, una sola política `select`
para el superadmin (`private.es_admin_plataforma()`), **ninguna política de escritura**, nada para `anon`. Se escriben solo con funciones.

| Tabla | Qué guarda |
|---|---|
| `bot_contactos` | uno por celular (normalizado `+57…`) o por cuenta (si chatea con sesión y no tiene celular): nombre si lo da, canal de llegada, primera y última vez, estado (`nuevo`, `en_conversacion`, `con_persona`, `cliente`, `descartado`), cuenta vinculada y cómo (`sesion`, `celular`, `manual`), constancia del aviso |
| `bot_mensajes` | una fila por pregunta: conversación (id de la sesión del chat), canal, pregunta, respuesta, resultado (`pendiente`, `respondida`, `sin_cupo`, `error`), `client_request_id` |
| `bot_notas` | notas del superadmin (con su correo) y las que deja el bot al pasar a una persona (`autor_id` nulo) |

**Lo derivado no se guarda:** el conteo de preguntas y el cupo salen de `bot_mensajes` (`private.bot_cupo`). Cuentan las `respondida` y las `pendiente`
de los últimos 10 minutos (una pregunta en curso); `error` y `sin_cupo` no cuentan. El estado «cliente» del seguimiento lo pone el bot al identificar a
alguien con plan (si estaba en `nuevo` o `en_conversacion`) o el superadmin; el cupo siempre se calcula en vivo con `bot_cuenta_con_plan`.

`private.normalizar_celular` (espejo `lib/asistente/crm.ts#normalizarCelular`, mismos casos en `tests/asistente.test.mjs`): «300 123 4567», «+57 300…»,
«573…» y «0057…» → `+573001234567`; otro país solo con `+` o `00`; un fijo de Colombia no es celular. El índice `perfiles_celular_idx` (sobre
`normalizar_celular(telefono)`) hace el cruce; por eso la función tiene permiso para `authenticated` (es pura y el índice la evalúa al editar `perfiles`).

## Lo que usa el bot (solo `service_role`, `lib/asistente/servidor.ts`)

Corre con `SUPABASE_SECRET_KEY` (la misma del bot de Telegram), nunca desde el navegador. Flujo de cada mensaje:

1. `identificar({ canal, celular?, userId?, avisoVersion?, nombre? })` → `bot_identificar`: busca o crea el contacto, cruza la cuenta y devuelve `{ contacto_id, estado, con_plan, tope, usadas, restantes, periodo, tiene_celular, aviso_version }`. `userId` **solo** si sale de la sesión verificada en el servidor. Sin sesión ni celular responde «Falta el celular.»; un celular que no sirve, «El celular no es válido.».
2. Si `restantes` es 0, el bot responde el mensaje de tope **sin llamar a la IA**.
3. `reservarPregunta({ contactoId, conversacion, canal, pregunta, clientRequestId })` → `bot_reservar_pregunta`: bloquea el contacto (dos preguntas a la vez no se saltan el tope), comprueba el cupo y deja la pregunta `pendiente`; sin cupo la anota como `sin_cupo` y devuelve `permitida: false`. Idempotente por `clientRequestId`.
4. La IA responde → `guardarRespuesta(mensajeId, respuesta)` (o con `error`, que la deja como `error` y no cuenta). Solo actúa sobre una pregunta pendiente.
5. Si la persona pide hablar con alguien o el bot no puede: `pasarAPersona(contactoId, motivo)` → estado `con_persona` y una nota del asistente. El soporte humano es por correo (apriscol.oficial@gmail.com, de 8 a. m. a 5 p. m.).

**Una cuenta nunca se cambia por otra:** `bot_identificar` solo pone la cuenta en un contacto que no tenía ninguna. Con sesión, si la cuenta no tiene contacto y el del celular ya es de **otra** cuenta, se crea un contacto propio sin celular: nadie toma el contacto ni la conversación de otra persona por escribir su número.

Límite conocido (aceptado por ahora): el celular que la persona escribe (en el chat o en «Mi celular») **no se verifica** con un código. Quien escriba el número de otro, sin sesión, cae en ese contacto o queda vinculado a la cuenta que tenga ese celular; lo peor que gana es el cupo de 15 preguntas. Por eso **el chat nunca debe mostrar el historial ni datos de la cuenta a quien se identificó solo con el celular** (solo con sesión). El superadmin ve cómo se hizo el vínculo («por el celular de su perfil») y puede corregirlo a mano. Verificar el número (código por SMS o WhatsApp) queda para cuando llegue WhatsApp.

## Panel del superadmin (`/admin/asistente`, pestaña «Asistente» de `NavAdmin`)

- **Lista** (`components/ListaContactosBot.tsx`): tarjetas de filtro por estado con su conteo (`admin_bot_resumen`), buscador por celular (sus dígitos, desde 3), nombre o correo, y `ListaEscalable` paginada en la base (`admin_bot_contactos`), lo más reciente arriba. Sin contactos muestra `EstadoVacio`.
- **Ficha** (`/admin/asistente/[id]`, `admin_bot_contacto` en un solo jsonb; vista en `components/FichaContactoBotVista.tsx`): datos, cupo dicho en palabras, constancia del aviso, cuenta vinculada con sus fincas (enlace a la ficha de la finca), **estado como tarjetas** (`admin_bot_cambiar_estado`), **vincular / cambiar / quitar la cuenta** en una hoja (`admin_bot_vincular`; quitar solo si el contacto tiene celular), **notas** (`admin_bot_agregar_nota`) y la **conversación** (`admin_bot_mensajes`, por tramos, de la más reciente a la más antigua, con la marca «Empezó la conversación»).
- Todas las funciones `admin_bot_*` validan `private.exigir_admin_plataforma()`.

## «Mi celular» de la cuenta (ahora dentro de «Mis datos», `/mas/datos`, en «Mi finca» del menú; `/mas/celular` redirige allí)

Antes ninguna pantalla llenaba `perfiles.telefono` (existía la columna, vacía en todas las cuentas). Ahora la persona escribe su celular; se guarda
normalizado (`normalizarCelular`) y vacío lo borra. Lo usan el cruce del asistente y los recordatorios de pago del superadmin (`admin_cobranza` ya lo mostraba).

## Pruebas

`tests/asistente.test.mjs`: normalización (mismos casos que la base), estados, textos del cupo, y una revisión de la migración (RLS en las tres tablas, sin políticas de escritura, nada para `anon`, `bot_*` solo `service_role`, toda `admin_bot_*` valida al superadmin, `search_path` vacío). Además se probó la migración contra la base en una transacción que se deshace: cupo de 5 y de 15, idempotencia, error que no cuenta, cruce por perfil, vínculo manual que el bot no pisa, el cliente que guarda su celular, y que ni un cliente ni `anon` ven o llaman nada.
