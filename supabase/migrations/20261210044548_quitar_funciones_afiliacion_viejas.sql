-- Funciones que quedaron de cuando el pago se hacía después de crear la finca: ya nadie las llama.
drop function if exists public.enviar_comprobante_afiliacion(uuid, text);
drop function if exists private.prefijos_del_tercero(uuid);
