-- Helpers d'autorisation en schéma `private` (NON exposé à PostgREST : aucune
-- API surface). SECURITY DEFINER + owner postgres (BYPASSRLS) ⇒ ils
-- court-circuitent la RLS des tables qu'ils interrogent : une policy sur
-- `members` qui interrogerait `members` ne part donc PAS en récursion infinie.
-- STABLE + `set search_path = ''` (tables pleinement qualifiées).

create schema if not exists private;
revoke all on schema private from anon, authenticated;

-- Cabinets du membre courant (résolus via auth_user_id = auth.uid()).
create or replace function private.user_cabinet_ids()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select m.cabinet_id
  from public.members m
  where m.auth_user_id = (select auth.uid())
$$;

-- Espaces des cabinets du membre courant. Tous les membres d'un cabinet voient
-- tous ses espaces (pas de table workspace_members au MVP).
create or replace function private.user_workspace_ids()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select w.id
  from public.workspaces w
  where w.cabinet_id in (select private.user_cabinet_ids())
$$;

-- Identifiant du membre courant (pour les données PERSONNELLES : notifications).
-- Un seul membre par (cabinet, auth_user) au MVP ; on prend le premier.
create or replace function private.current_member_id()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select m.id
  from public.members m
  where m.auth_user_id = (select auth.uid())
  limit 1
$$;

-- Le membre courant est-il titulaire quelque part dans SES cabinets ?
-- Sert aux policies d'écriture réservées à la gestion d'équipe.
create or replace function private.current_is_titulaire()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.members m
    where m.auth_user_id = (select auth.uid())
      and m.role = 'titulaire'
  )
$$;

grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;
