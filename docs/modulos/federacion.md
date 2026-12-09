# Compartir con la federación (FEDEANCO)

Apriscol es una aplicación independiente de FEDEANCO. **La federación no ve nada de una finca hasta que su propietario o administrador lo autoriza**, y puede dejar de compartir cuando quiera. Lo económico (gastos, ventas, costos, nómina) nunca se comparte.

## Qué hay
- **Tabla `autorizaciones_federacion`** (`finca_id`, `animal_id` nulo = toda la finca, `federacion`, `finalidad`, `version_politica`, quién y cuándo autorizó, quién y cuándo revocó). Una autorización **no se edita ni se borra: se revoca** (`revocado_en`); lo exige el disparador `autorizaciones_federacion_guardia`. Solo una autorización vigente por finca, animal y federación (índice único parcial).
- **Llave compuesta** `(animal_id, finca_id)` hacia `animales`: un animal solo se autoriza en su propia finca. Escribe quien gestiona (propietario y administrador, `private.puede_gestionar`); lee cualquier miembro de la finca (`fincas_miembro`) y el superadmin. `anon` no tiene acceso y `authenticated` no tiene `delete` ni `truncate`.
- **Pantalla** `/mas/federacion` (Mi finca → «Compartir con FEDEANCO», solo para quien gestiona): explica cómo funciona, muestra el texto que se acepta y autoriza o quita **toda la finca**; lista los animales compartidos uno a uno.
- **Tarjeta «Compartir con FEDEANCO»** en la ficha del animal (`fichas/TarjetaFederacion.tsx`, solo quien gestiona y en animales activos): autoriza o quita **ese animal**. Si la finca ya comparte todo, lo dice y no ofrece botón.
- **Acciones** `autorizarFederacion` / `revocarFederacion` (`app/(app)/mas/federacion/actions.ts`): comprueban el rol en el servidor y la base lo vuelve a comprobar con RLS. Un doble toque no falla.
- **Reglas** en `lib/federacion.ts` (`estadoCompartido`, `animalCompartido`) con pruebas en `tests/federacion.test.mjs`.

## Pendiente
- **El texto de autorización (`TEXTO_AUTORIZACION`) está pendiente de revisión legal** (Ley 1581 de 2012). Al aprobar uno definitivo se cambia ahí y se sube `VERSION_TEXTO_FEDERACION`, que queda guardada con cada autorización. Los términos (`/terminos`) y la política (`/privacidad`) deben nombrar a FEDEANCO como destinatario opcional.
- La **lectura de lo compartido por parte de FEDEANCO** (su propia aplicación) no vive en este repo: se resuelve con permisos sobre esta misma tabla cuando se construya.
