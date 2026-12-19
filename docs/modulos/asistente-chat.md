# Chat web del asistente de atención al cliente

El chat de apriscol.shop que responde dudas sobre **qué hace Apriscol y cómo se usa**, y que registra a cada persona y sus preguntas en el CRM
([`asistente-crm.md`](asistente-crm.md)). **Estado (5 dic 2026): construido y probado, apagado hasta que exista el flujo de IA** (ver «Para encenderlo»).
No ve ni responde nada de los datos de una finca (eso es del MCP, `mcp.md`).

## Reglas del dueño que cumple

- **Sin plan:** pide como mínimo el celular y da **5 preguntas en total**. **Con plan** (cualquier rol de una finca vigente, por vencer o en gracia): no pide nada y da **15 al día** (día de Colombia). El cupo lo calcula la base (`bot_cupo`); aquí solo se muestra.
- Responde **solo lo que Apriscol soporta**, con palabras propias y cercano; no hay pruebas gratis ni plan gratuito; el soporte humano es por **correo** (`CORREO_SOPORTE` en `lib/asistente/chat.ts`, de 8 a. m. a 5 p. m.). Todo eso vive en la base de conocimiento del flujo (`Documents\Chatbots\apriscol\conocimiento.md`), no en este repo.
- Empieza en la web; WhatsApp viene después y solo respondiendo (reutilizará el mismo flujo y el mismo CRM, `canal = 'whatsapp'`).

## Dónde se ve

Un solo componente, `components/AsistenteChat.tsx`, montado **una vez en el layout raíz** (`app/layout.tsx`): se ve en las pantallas de la app, en la pantalla de entrada/login y en las páginas públicas (términos, privacidad, registro…) y conserva la conversación mientras la persona navega. No se ofrece en `/campo` (modo sin señal: no hay red; `chatVisibleEn`, `lib/asistente/chat.ts`). Sí está en `/admin`: ahí llega el administrador de la plataforma al iniciar sesión.

- **Botón flotante** de 48 px (≥ 44 px), abajo a la derecha. En el celular, en pantallas con la barra inferior (`BottomNav` lleva `data-barra-inferior`) el botón sube para quedar **encima de la barra** y sin tapar «Al grano» (que está al centro); desde `lg` baja a la esquina. La regla es CSS (`.asistente-flotante` en `globals.css`), sin JavaScript.
- **Ventana pequeña encima del botón** (no bloquea ni oscurece la pantalla; se cierra con el mismo botón, la X o Escape): mensajes arriba, campo de 16 px y botón de enviar abajo, «Hablar con una persona» y cuántas preguntas le quedan. Enter envía; Mayús + Enter, línea nueva.
- Sin la variable `ASISTENTE_WEBHOOK_URL` (y su clave) **el botón no se dibuja**: el layout raíz llama a `asistenteConfigurado()`. Tras definir las variables en Vercel hay que **volver a desplegar**.

## Audios

Con el campo vacío, el botón de enviar es un **micrófono**: se graba (hasta 1 minuto; se puede descartar), se envía, el servidor lo convierte en texto (**voz a texto**) y ese texto sale como el mensaje de la persona, marcado «Tu audio». Desde ahí es un mensaje normal: mismo cupo, mismo flujo de n8n y mismo CRM (queda el texto; **el audio no se guarda**).

- `POST /api/asistente/voz` (`lib/asistente/atender-voz.ts`): antes de transcribir comprueba quién es y que le queden preguntas (transcribir cuesta); máximo 3 MB y 20 audios por hora por IP. No gasta cupo: lo gasta el mensaje de texto que sigue.
- El servicio (`lib/asistente/transcribir.ts`) es por defecto el de **voz a texto de DeepSeek** (`https://api.deepseek.com/v1/tools/asr`): basta `ASISTENTE_VOZ_CLAVE` (variable del servidor en Vercel) con una clave de DeepSeek. Para uno con formato OpenAI (OpenAI, Groq) se definen además `ASISTENTE_VOZ_URL` y `ASISTENTE_VOZ_MODELO`. **Sin la clave no se muestra el micrófono.** Tras definirlas hay que volver a desplegar.
- Grabación en `lib/asistente/useGrabadora.ts`. DeepSeek solo recibe WAV u Ogg Opus, así que el navegador convierte lo grabado (webm o mp4) a **WAV mono de 16 kHz** antes de enviarlo. Requiere `microphone=(self)` en `Permissions-Policy`.
- El audio viaja a ese proveedor externo: **debe quedar en el aviso de datos** pendiente de revisión legal.

## Flujo de un mensaje (`POST /api/asistente`, `lib/asistente/atender.ts`)

1. La ruta valida la entrada (`EntradaChat`, zod: mensaje ≤ 600 caracteres, uuid de conversación y de petición, historial ≤ 8 turnos), rechaza llamadas de otro sitio (`Sec-Fetch-Site`) y aplica los límites (abajo).
2. **Quién es:** el `userId` sale **solo** de `supabase.auth.getUser()` en el servidor (sesión verificada, nunca `getSession`, nunca del cuerpo de la petición; el esquema ni siquiera conoce ese campo). Sin sesión hace falta un celular que pase `normalizarCelular`; si falta o no sirve responde `pedir_celular` sin tocar la base.
3. `identificar` → si **no tiene plan, ni su contacto tiene celular, ni lo dio ahora** → `pedir_celular` (el chat muestra el formulario y reenvía la pregunta sola).
4. **«Hablar con una persona»** (`accion: "persona"`): `pasarAPersona` y la tarjeta con el correo y el horario. No gasta cupo ni IA.
5. `reservarPregunta` **siempre**, antes de llamar a la IA (comprueba el cupo con el contacto bloqueado: dos preguntas a la vez no se saltan el tope; idempotente por `idPeticion`). Si ya no hay cupo, la pregunta **queda guardada como «sin cupo»** (se ve en el CRM) y se responde el **mensaje de tope sin llamar a la IA** (`mensajeTope`).
6. **La IA** (`lib/asistente/ia.ts`) con la pregunta y los turnos anteriores. Éxito → `guardarRespuesta` (si falla, se reintenta una vez; si falla otra vez la persona igual recibe su respuesta y la pregunta queda «pendiente»). Si la IA marcó el caso (`pasar_a_persona` o la marca `[[PERSONA]]` al final del texto, que se quita antes de mostrarlo) → también `pasarAPersona`.
7. **Si la IA falla** (error, tiempo, respuesta vacía o ilegible) → `guardarRespuesta(…, error)` (la pregunta **no** gasta cupo), `pasarAPersona("falla técnica")` y a la persona se le dice con amabilidad que escriba al correo. En los registros queda `[apriscol:asistente]` con el motivo técnico, **nunca** el contenido de la conversación.

**Sin tope para el administrador de la plataforma:** quien tenga sesión y esté en `plataforma_admins` (se comprueba en la ruta con su propia sesión, no con la llave de servicio) pregunta sin límite: `private.bot_cupo` le da un tope de 1.000.000 (migración `20261205170000_bot_cupo_superadmin`) y el chat muestra «Sin límite de preguntas». **Su conversación queda en el CRM** como la de cualquiera (con su respuesta, para poder revisarla en `/admin/asistente`), no se le pide el celular y una falla técnica suya no lo pasa a «una persona» ni deja notas. Si la base no deja registrar (error, o migración sin aplicar), responde igual sin guardar: nunca se queda sin respuesta. Un celular, sea el que sea, **nunca** da este permiso: sin sesión son las 5 de siempre. Si no se puede comprobar, se trata como una persona más. Sigue valiendo el límite por IP.

**Forma de la respuesta:** la IA debe escribir párrafos cortos separados por una línea en blanco (lo dice su instrucción en el flujo). Si aun así llega un bloque largo, `partirEnParrafos` (`lib/asistente/chat.ts`) lo parte al mostrarlo: agrupa de a dos oraciones, deja la pregunta final sola y no corta «8 a. m.» ni decimales. Solo cambia lo que se ve, no lo que se guarda.

Estados que devuelve la ruta (`RespuestaChat`): `ok`, `tope`, `pedir_celular`, `persona`, `error`, `en_curso`, `no_disponible` (503, sin proveedor), más `invalido` (400/413) y `demasiadas` (429).

## Seguridad

- **El celular no se verifica.** A quien se identificó solo con celular el chat **nunca** le muestra historial ni datos de una cuenta: la respuesta lleva únicamente la respuesta a su pregunta y **cuántas preguntas le quedan, sin pasar de 5** (`cupoVisible`: el tope y el periodo solo se dicen a quien tiene sesión), y al agotarse recibe un mensaje de tope genérico (`mensajeTopeGenerico`): así escribir el número de otra persona no revela si tiene un plan. Lo que sí queda (límite ya aceptado en `asistente-crm.md`) es que ese número gana el cupo de la cuenta que lo tenga en «Mi celular». El historial que ve la persona es el de esta pestaña, en memoria del navegador (solo el celular queda en `sessionStorage`); se vacía si entra o sale de su cuenta.
- Las funciones `bot_*` corren **solo con `service_role`** (`SUPABASE_SECRET_KEY`, solo servidor; la prueba `tests/asistente-chat.test.mjs` impide `NEXT_PUBLIC_` en la ruta, la orquestación y el componente). El navegador no conoce ni la llave ni el webhook.
- **A la IA no viaja nada que identifique a la persona:** ni celular, ni cuenta, ni correo; solo la pregunta, los turnos anteriores y el id al azar de la conversación.
- La respuesta se muestra como **texto plano** (nunca como HTML). El historial lo manda el navegador (no está en la base) y se trata como entrada no confiable: se valida, se recorta y la base nunca confía en él.
- **Límites contra el abuso, en memoria por instancia** (como el del MCP; no son exactos entre instancias, el cupo de verdad es el de la base): `lib/asistente/limite.ts` — 80 mensajes por hora por IP (alto a propósito: una red móvil comparte IP) y **5 celulares distintos por hora por IP** (sin esto se podrían inventar números para ganar 5 preguntas gratis cada uno). `/api/asistente` es pública en `lib/supabase/proxy.ts` (reconoce la sesión por su cuenta, sin exigirla). Si algún día hace falta un freno global, sería una tabla o Redis; hoy el peor caso por contacto está acotado por el cupo.
- **CSP:** el chat solo llama a su propio origen (`connect-src 'self'`); el webhook lo llama el servidor. No cambia la política.

## Datos en vivo y videos

Con cada pregunta el servidor manda al flujo, además del historial:

- `datos` (`lib/asistente/datos.ts`, lectura en `servidor.ts#datosEnVivo`, con la llave secreta): los **formularios** de FEDEANCO (`formularios`: código, nombre, valor, año; el más reciente de cada código, y cada texto de observaciones una sola vez, sin HTML) y el valor del **formulario de afiliación** (`tarifas_afiliacion`). Lo que la federación cambie lo sabe el bot en la siguiente pregunta. Si la lectura falla se pregunta sin `datos` y el bot dice que no lo puede confirmar. Estos datos **no se escriben en la base de conocimiento fija**.
- `videos`: número, título y resumen de los tutoriales publicados (`lib/tutoriales.ts`), sin direcciones.

La IA puede cerrar con `[[VIDEO:n]]`; la web quita la marca y devuelve `video: { titulo, url }`, que el chat muestra como botón «Ver el video» (abre YouTube en otra pestaña, dentro de la lista del canal). La dirección sale siempre de nuestra lista, nunca de la IA; quien abra el video ve la dirección en YouTube (no es un control de acceso). No se ofrece video si el caso es de una persona.

Un flujo anterior de n8n ignora `datos` y `videos`. El flujo nuevo necesita esta versión de la app: **primero se publica la app y después se importa el flujo**.

## Aviso de datos personales (Ley 1581) — PENDIENTE DE REVISIÓN LEGAL

El texto **no está escrito**. `lib/asistente/aviso.ts` tiene `AVISO_TEXTO` (un marcador entre corchetes que la persona vería bajo el campo del celular) y `AVISO_VERSION = "pendiente-revision-legal"`, que es lo único que queda como **constancia** en `bot_contactos.aviso_version` (con fecha y canal), y solo cuando la persona dio su celular. Cuando llegue el texto legal: reemplazar `AVISO_TEXTO`, cambiar `AVISO_VERSION` a una versión nueva (p. ej. `2026-12-xx`) y poner `AVISO_ES_MARCADOR` en falso. **No encender el chat con el marcador.**

## El puente con la IA (`lib/asistente/ia.ts`)

El servidor no sabe qué modelo responde. Llama a un proveedor `{ responder(pedido) → { texto, pasarAPersona } }`; hoy hay uno, el **webhook de n8n**: `POST ASISTENTE_WEBHOOK_URL` (solo `https`, o `http` en localhost) con la cabecera `x-apriscol-clave: ASISTENTE_WEBHOOK_CLAVE`, sin seguir redirecciones, con 25 s de espera (la ruta tiene `maxDuration = 30`).

```
entrada  { "canal": "web", "conversacion": "<uuid>", "pregunta": "…", "historial": [{ "rol": "usuario" | "asistente", "texto": "…" }], "datos": {…}, "videos": […] }
salida   { "respuesta": "…", "pasar_a_persona": false }      // pasar_a_persona es opcional
```

El flujo debe cargar la base de conocimiento, responder **sin recitarla**, no inventar cifras ni plazos, y pasar a una persona en los casos de la sección 13 (reclamo, pagos, cancelación, problema para entrar, algo que no está en la base), ya sea con `pasar_a_persona: true` o cerrando el texto con `[[PERSONA]]`. Un `Respond to Webhook` que devuelva ese JSON basta. El modelo y la base se cambian en el flujo, sin desplegar la web; WhatsApp usará el mismo.

## Para encenderlo

1. Que el flujo exista en n8n y pase la batería de `probar-chatbot` (sobre todo: que al reformular no invente cifras, que no diga que el plan es obligatorio al registrarse, que no pida contraseñas ni datos de pago).
2. Revisión legal del aviso de datos (arriba).
3. En Vercel: `ASISTENTE_WEBHOOK_URL`, `ASISTENTE_WEBHOOK_CLAVE` y `SUPABASE_SECRET_KEY` (ya existe para Telegram), y volver a desplegar.
4. Probar con un celular: pregunta, tope a la sexta, «Hablar con una persona», y mirar el contacto en `/admin/asistente`.

## Pruebas

`tests/asistente-chat.test.mjs`: la entrada (y que un `userId` del navegador se descarta), todo el flujo contra una **base simulada en memoria** que se porta como las funciones `bot_*` (cupo de 5 y de 15, tope sin llamar a la IA, celular que falta o no sirve, con sesión sin plan, «hablar con una persona», marca de la IA, falla de la IA que no gasta cupo y no filtra la conversación al registro, doble envío), el contrato del webhook (https, clave, cuerpo, salida mal formada, espera agotada), los límites y una revisión del código (sesión verificada con `getUser`, nada `NEXT_PUBLIC_`, el navegador no maneja ids de usuario). Además se probó a mano en el navegador con una base y un webhook de mentira (360, 320, 768, 1024 y 1440 px, sin desbordes, botón sobre la barra inferior).

## Base de conocimiento y cómo se actualiza (5 dic 2026)

El asistente solo sabe lo que dice su base: `Chatbots/apriscol/conocimiento.md` (fuera del repo). `flujo-n8n/generar-flujo.py` la mete en la instrucción del flujo y escribe `apriscol-asistente-web.n8n.json`; para que el bot la use hay que **reimportar ese JSON en n8n**, volver a elegir sus credenciales (webhook: Header Auth con `x-apriscol-clave`; DeepSeek) y publicarlo. Cambiar la base no exige desplegar la web.

**Instalar la app (lo que debe decir el bot).** No está en tiendas: se instala desde el navegador. La guía vive dentro de la app, con sesión: pestaña «Más» → «Mi finca» → «Instalar la app» (`/mas/instalar`, `InstalarApp`; en el computador, el menú lateral). Los pasos salen de `PASOS` en `components/InstalarApp.tsx`: Android, Chrome → menú de tres puntos → «Instalar aplicación»; iPhone, solo Safari → Compartir → «Agregar a inicio» → «Agregar»; computador, Chrome o Edge → ícono de instalar en la barra de direcciones. Desde WhatsApp, Instagram o Gmail no se puede instalar. Si esos pasos cambian, se cambian también en la base (sección 8 y pregunta frecuente 11) y se regenera el flujo.

## Reglamento de FEDEANCO (`datos.reglamento`)

Además de los formularios, el servidor manda en `datos.reglamento` lo que el Reglamento de FEDEANCO dice de la pregunta. Sale de la función de la base `reglamento_para_bot(pregunta, es_afiliado, límite)` (solo `service_role`), que lee las fichas que FEDEANCO edita en su panel (**Reglamentación**): cambiar una regla no toca esta app ni el flujo. `lib/asistente/servidor.ts#datosEnVivo` la llama con la pregunta; `es_afiliado` es verdadero solo con la sesión verificada de alguien con una finca de tarifa `afiliado_fedeanco` (con solo el celular, nunca). Si la función no existe en esa base o falla, la pregunta sigue sin esa parte.

Forma: `{ fichas: [{ titulo, resumen, cita, plazo, quien, estado, nota, siguientes[], del_mismo_tema[] }], hay_mas_para_afiliados, indice[], contacto }` (`limpiarReglamento` en `datos.ts` la limpia). El flujo de n8n debe leerla en «Armar pedido» y el prompt debe tener la sección del Reglamento: el texto está en el repo de FEDEANCO, `docs/reglamento/bot-propuesta-prompt.md`. **Antes de activarlo**, probar con `probar-chatbot` sobre una copia del flujo.
