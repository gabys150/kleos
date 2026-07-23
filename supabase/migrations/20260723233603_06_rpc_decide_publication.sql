-- Décision client sur une publication à valider. Le SEUL cas d'écriture
-- multi-tables : « Demander une révision » change le statut ET insère le
-- commentaire du motif. En deux appels supabase-js (deux transactions), un
-- statut pourrait changer sans que le commentaire s'écrive. Une fonction
-- Postgres rend l'opération atomique.
--
-- SECURITY INVOKER : soumise à la RLS (le portail l'appelle en service_role
-- aujourd'hui, qui la contourne ; demain en authenticated, l'accès à l'espace
-- de la publication sera exigé). Motif obligatoire pour une révision — la même
-- règle que le bouton d'envoi désactivé de DecisionPanel, rejouée côté serveur.
create or replace function public.decide_publication(
  p_publication_id text,
  p_action text,
  p_reason text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status public.publication_status;
begin
  select status into v_status
  from public.publications
  where id = p_publication_id
  for update;

  if not found then
    raise exception 'Publication introuvable : %', p_publication_id using errcode = 'P0002';
  end if;

  -- La décision ne vaut que sur une publication à valider (défense en profondeur ;
  -- DecisionPanel ne s'affiche que dans ce cas).
  if v_status <> 'a-valider' then
    raise exception 'Décision impossible : la publication n''est pas à valider (statut %)', v_status
      using errcode = '22023';
  end if;

  if p_action = 'valider' then
    update public.publications set status = 'programmee' where id = p_publication_id;

  elsif p_action = 'revision' then
    if p_reason is null or btrim(p_reason) = '' then
      raise exception 'Un motif est obligatoire pour demander une révision'
        using errcode = '23514';
    end if;
    update public.publications set status = 'en-revision' where id = p_publication_id;
    insert into public.publication_comments(id, publication_id, author, body, created_at)
      values (gen_random_uuid()::text, p_publication_id, 'client', btrim(p_reason), now());

  else
    raise exception 'Action inconnue : %', p_action using errcode = '22023';
  end if;
end;
$$;

grant execute on function public.decide_publication(text, text, text) to authenticated, service_role;
