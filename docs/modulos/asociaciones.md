# Asociaciones y sus socios (ANCO / FEDEANCO)

Dos tablas **globales** (sin `finca_id`), enlazadas a `terceros` y `prefijos`. Migración `20261212002701_asociaciones_y_socios.sql` (solo estructura).
Los datos salen de dos volcados MySQL de ANCO (`anco_asociaciones`, `anco_socios_asociacion`) y **no se versionan** (regla 11: contienen
documentos de personas); se cargaron una sola vez con SQL directo desde tablas de paso en el esquema `private` (`zz_stg_asoc`, `zz_stg_socios`).

## Tablas

- `asociaciones`: pk `nid` (NIT, solo dígitos), `nombre`, `departamento_dane`/`municipio_dane` (FK a `divipola_*`), `direccion`, `telefonos`, `correo`,
  `url`, `fecha_ingreso` (date), `tercero_id` (FK única a `terceros(id)`: la asociación como tercero, la fila con `nid_asociacion` vacío si hay varias).
  Lectura: `authenticated`. Escritura: nadie (ni `anon` ni `authenticated`).
- `asociacion_socios`: pk `(asociacion_id, tercero_id)`; `tipo_tercero` (DIRECTO, INDIRECTO, NO SOCIO, INDEPENDIENTE) y `tipo_socio` (Persona Natural,
  Con o Sin Animo de Lucro). Identifica personas, así que **solo la lee el superadmin** (`private.es_admin_plataforma()`), igual que `terceros`.
- `prefijos.asociacion_id` (FK a `asociaciones.nid`), llenada desde `prefijos.nid_asociacion` cuando coincide con un NIT de asociación.
  `terceros.nid_asociacion` y `prefijos.nid_asociacion` **no se tocan**.

## Reglas de limpieza aplicadas al cargar

- DEP/MUN del origen son enteros: se normalizan a los códigos DIVIPOLA con ceros (`5001` → `05001`). `0`, vacío y códigos que no existen van a NULL
  (el municipio `15331`, de Guicán y OVICAN, no existe en DIVIPOLA: queda sin municipio, con su departamento).
- `CORREO`/`URL` venían cruzados en varias filas: lo que lleva `@` es correo. Un valor sin `@` en CORREO (`ovigentechgmail.com`) se descartó.
- En socios, la punta que es una de las 65 asociaciones es la asociación (el orden de columnas venía mezclado); si ambas lo son (ANCO, `830091057`,
  tiene a las demás como socias) manda la que más veces aparece como padre. `TIPO_TERCERO` y `TIPO_SOCIO` estaban intercambiados en la mayoría de filas:
  se clasifican por el valor.
- El socio se une a `terceros` por `nid_propietario` (prefiriendo la fila con la misma `nid_asociacion`). Basura (`undefined`, `0`, vacío, `000000`) no se carga.

## Pendiente / cuidado

- `terceros.tipo_tercero`/`tipo_socio` tienen el mismo intercambio de valores del origen; no se corrigió aquí.
- Las asociaciones `800099202` y `9012513260` no son terceros aún (`tercero_id` NULL).
- Cuando una pantalla use estas tablas, leer con `leerTodo` (`prefijos` pasa de 1000 filas).

## Tarifas de afiliación (`tarifas_afiliacion`)

Catálogo global de solo lectura (regla 12) con las tarifas de FEDEANCO en **pesos colombianos**, por categoría: `afiliacion` (pago único) y `sostenimiento_trimestral` (null en el formulario). Filas: persona natural, persona jurídica sin y con ánimo de lucro, entidades estatales y universidades, y formulario de afiliación. Aún ninguna pantalla la lee; es distinta de `PRECIO_AFILIADO_FEDEANCO` (US$ 20, plan Hacienda).

## Cuenta de pago (`cuentas_pago_fedeanco`) y pantalla «Afiliarme a FEDEANCO»

Catálogo global de solo lectura: banco, tipo y número de cuenta (y titular, opcional) a la que se paga cada concepto (hoy solo `afiliacion`). Una sola fila `activa` por concepto (índice único parcial): para cambiar de cuenta se desactiva la anterior y se agrega otra, sin tocar el código. `/onboarding/afiliarme` muestra el valor de la fila «FORMULARIO DE AFILIACION» de `tarifas_afiliacion` y la cuenta activa (`PagoTransferencia`); todavía no recibe comprobante. Ya no existe `AFILIACION_MANUAL`.

### Soporte de pago en «Afiliarme»

Debajo de la cuenta, la persona adjunta el soporte (foto o PDF, hasta 5 MB; mismo `FormComprobante` que usa el afiliado, con otra acción). El archivo va a `comprobantes-pago/<user_id>/<uuid>.<ext>` (política `comprobantes_pago_subir_solicitud`: solo su carpeta, máximo 5 archivos) y `enviar_soporte_afiliacion` deja el registro en `solicitudes_afiliacion_soporte` (la persona ve lo suyo, el superadmin todo). Quien ya envió ve «en revisión» y no se le vuelve a cobrar. Aprueba FEDEANCO (su app; un disparador pasa la solicitud a `aprobado`) o el superadmin en `/admin/afiliaciones` («Soportes de “Afiliarme”»: ver el archivo, aprobar o rechazar con motivo). Aprobado el pago, sigue el flujo de datos de abajo.

## Datos del afiliado nuevo (`/onboarding/afiliarme/datos`)

Tres pasos, cada uno exige el anterior y soporte aprobado (lo comprueba la base): sus datos en `terceros` (con fecha y lugar de nacimiento, `cuenta_user_id`; el documento queda fijo), su criadero en `prefijos` y su inventario inicial en `inventario_inicial_afiliado` (por persona: aún no tiene finca). Al terminar entra a la app (ver abajo). El prefijo no se pide: al enviar el inventario la base asigna 4 letras al azar que no estén en `prefijos.prefijo` (`private.asignar_prefijo_afiliado`, una sola vez) y «Datos de la finca» lo muestra. «Volver» va al paso anterior; desde «Tus datos» cierra la sesión, y al entrar de nuevo se abre el primer paso sin guardar. Las razas salen del catálogo, por especie, y se marcan varias. La persona nunca escribe directo en esas tablas: solo con las funciones `guardar_*`. Un documento que ya está en la federación no se toca, se anota el intento (10 por hora) y se le pide entrar con documento y microchip. Una cuenta sin finca, con el pago aprobado y sin inventario, cae aquí (`lib/contexto.ts`).

Con el inventario enviado el afiliado nuevo **no elige plan**: `crear_mi_finca_afiliado` arma su finca (criadero, ubicación, especies según su inventario, prefijo; plan Cría) y entra a la app. Si ya la había enviado y vuelve a entrar, `/onboarding/afiliarme/entrar` hace lo mismo sin duplicar.
