-- Trufing · «Latido» para que el plan gratuito de Supabase no pause el proyecto por inactividad.
-- La tarea programada de GitHub (.github/workflows/latido-supabase.yml) la llama cada 3 días.
-- No expone datos: devuelve siempre 1.
create or replace function public.latido()
returns integer
language sql
stable
set search_path = ''
as $$ select 1 $$;

revoke all on function public.latido() from public;
grant execute on function public.latido() to anon;
