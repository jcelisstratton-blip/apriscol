-- A qué cuenta paga quien se afilia a FEDEANCO. Catálogo global de solo lectura (regla 12): si la federación cambia de cuenta, se desactiva la fila y se agrega otra (queda el historial); nada va quemado en el código.
create table public.cuentas_pago_fedeanco (
  id            smallint primary key generated always as identity,
  concepto      text not null default 'afiliacion' check (concepto in ('afiliacion')),
  banco         text not null,
  tipo_cuenta   text not null check (tipo_cuenta in ('Ahorros', 'Corriente')),
  numero_cuenta text not null check (numero_cuenta ~ '^[0-9]+$'),
  titular       text,
  activa        boolean not null default true,
  created_at    timestamptz not null default now()
);
comment on table public.cuentas_pago_fedeanco is 'Cuenta bancaria de FEDEANCO a la que se paga cada concepto (afiliación). Una sola activa por concepto; para cambiarla se desactiva la anterior.';
-- Una sola cuenta activa por concepto.
create unique index cuentas_pago_fedeanco_activa_uk on public.cuentas_pago_fedeanco (concepto) where activa;

alter table public.cuentas_pago_fedeanco enable row level security;
revoke all on public.cuentas_pago_fedeanco from anon, authenticated;
grant select on public.cuentas_pago_fedeanco to authenticated;
create policy cuentas_pago_fedeanco_select on public.cuentas_pago_fedeanco for select to authenticated using (activa);

insert into public.cuentas_pago_fedeanco (concepto, banco, tipo_cuenta, numero_cuenta) values ('afiliacion', 'Bancolombia', 'Ahorros', '03386803411');
