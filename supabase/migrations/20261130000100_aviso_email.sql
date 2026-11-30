-- Trufing · Aviso por email de cada solicitud nueva
-- PENDIENTE: aplicar cuando RESEND_API_KEY esté en Supabase → Edge Functions → Secrets
-- y la función supabase/functions/aviso-solicitud esté desplegada.
-- El rol anónimo sigue pudiendo solo INSERTAR en solicitudes.

-- Llamadas HTTP desde la base de datos (asíncronas: no frenan el envío del formulario)
create extension if not exists pg_net with schema extensions;

-- Marca de aviso enviado. Anon no tiene privilegio sobre esta columna
-- (sus permisos de insert son columna a columna).
alter table public.solicitudes add column aviso_enviado_at timestamptz;

-- Al insertar una solicitud, avisa a la Edge Function «aviso-solicitud».
-- Solo envía el id: la función lee la fila con permisos de servidor.
create or replace function public.avisar_solicitud_nueva()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform net.http_post(
    url := 'https://lsvhkqqqribpdqqcxgwt.supabase.co/functions/v1/aviso-solicitud',
    body := jsonb_build_object('id', new.id),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 10000
  );
  return new;
end;
$$;

revoke all on function public.avisar_solicitud_nueva() from public, anon, authenticated;

create trigger solicitudes_aviso_email
  after insert on public.solicitudes
  for each row execute function public.avisar_solicitud_nueva();
