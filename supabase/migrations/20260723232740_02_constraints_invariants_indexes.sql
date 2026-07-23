-- ── Invariants encodés EN BASE (rejet des lignes mal formées même hors Zod) ──

-- networks[] ≥ 1 (publicationBaseSchema : z.array(networkSchema).min(1)).
alter table public.publications
  add constraint publications_networks_non_vide
  check (cardinality(networks) >= 1);

-- Union discriminée sur `format` (publicationUnionSchema). Pour chaque format :
-- les champs requis sont non nuls ET non vides, les champs des autres variantes
-- sont nuls. Reproduit .min(1) (chaînes) et .min(2) (carousel) de Zod.
alter table public.publications
  add constraint publications_format_bien_formee
  check (
    case format
      when 'image' then
        caption is not null and caption <> ''
        and media_url is not null and media_url <> ''
        and media_urls is null and thumbnail_url is null and body is null
      when 'carousel' then
        caption is not null and caption <> ''
        and media_urls is not null and cardinality(media_urls) >= 2
        and not ('' = any(media_urls))
        and media_url is null and thumbnail_url is null and body is null
      when 'video' then
        caption is not null and caption <> ''
        and media_url is not null and media_url <> ''
        and thumbnail_url is not null and thumbnail_url <> ''
        and media_urls is null and body is null
      when 'texte' then
        body is not null and body <> ''
        and caption is null and media_url is null
        and media_urls is null and thumbnail_url is null
    end
  );

-- Invariant collaboratif (superRefine) : colonnes tableau ⇒ tout est même-ligne.
-- isCollaborative ⇒ (instagram OU facebook dans networks) ET ≥1 partenaire.
alter table public.publications
  add constraint publications_collab_coherent
  check (
    not is_collaborative
    or (
      networks && array['instagram','facebook']::public.network[]
      and cardinality(collaborator_ids) >= 1
    )
  );

-- Cohérence profession : la colonne typée reflète le discriminant du jsonb
-- (le discriminant reste dans compliance, Zod l'exige).
alter table public.knowledge_base
  add constraint knowledge_base_profession_coherente
  check ((compliance->>'profession') = profession::text);

-- ── Intégrité référentielle des collaborateurs (au-delà de Zod) ──
-- Chaque collaborator_id doit désigner un compte collaboratif du MÊME espace.
-- Un FK déclaratif est impossible sur une colonne tableau : trigger léger.
create or replace function public.check_publication_collaborators()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.collaborator_ids is null or cardinality(new.collaborator_ids) = 0 then
    return new;
  end if;

  if exists (
    select 1
    from unnest(new.collaborator_ids) as cid
    where not exists (
      select 1 from public.collaborative_accounts ca
      where ca.id = cid and ca.workspace_id = new.workspace_id
    )
  ) then
    raise exception
      'collaborator_ids: compte partenaire inexistant ou hors de l''espace % ', new.workspace_id
      using errcode = '23503';
  end if;

  return new;
end;
$$;

create trigger trg_publications_collaborators
  before insert or update of collaborator_ids, workspace_id on public.publications
  for each row execute function public.check_publication_collaborators();

-- ── Index ──
create index idx_publications_workspace on public.publications (workspace_id);
create index idx_publications_status on public.publications (status);
create index idx_publications_networks_gin on public.publications using gin (networks);
create index idx_publication_comments_pub on public.publication_comments (publication_id);
create index idx_collaborative_accounts_workspace on public.collaborative_accounts (workspace_id);
create index idx_conversation_messages_workspace on public.conversation_messages (workspace_id);
create index idx_workspaces_cabinet on public.workspaces (cabinet_id);
create index idx_members_cabinet on public.members (cabinet_id);
create index idx_members_auth_user on public.members (auth_user_id);
create index idx_members_active_workspace on public.members (active_workspace_id);
