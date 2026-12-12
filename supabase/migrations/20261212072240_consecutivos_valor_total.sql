-- Valor total de cada solicitud (una por código de formulario). Columna generada: siempre es cantidad × valor unitario, no se puede desfasar.
alter table public.federacion_solicitudes_consecutivos add column valor_total bigint generated always as (cantidad::bigint * valor_unitario) stored;
