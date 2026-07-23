-- RLS en cascade workspace_id → cabinet_id → membre. Cible : `authenticated`.
-- `anon` n'a aucune policy ⇒ ne voit rien. `service_role` contourne la RLS
-- (le portail tourne en service_role tant que l'auth n'est pas câblée : la RLS
-- est posée + prouvée par test, pas encore la ligne de défense active).

alter table public.cabinets                enable row level security;
alter table public.workspaces              enable row level security;
alter table public.members                 enable row level security;
alter table public.publications            enable row level security;
alter table public.publication_comments    enable row level security;
alter table public.collaborative_accounts  enable row level security;
alter table public.conversation_messages   enable row level security;
alter table public.network_connections     enable row level security;
alter table public.knowledge_base          enable row level security;
alter table public.notification_preferences enable row level security;

-- ── Niveau cabinet ──────────────────────────────────────────────────────────
create policy cabinets_select on public.cabinets
  for select to authenticated
  using (id in (select private.user_cabinet_ids()));

create policy workspaces_select on public.workspaces
  for select to authenticated
  using (cabinet_id in (select private.user_cabinet_ids()));

-- members : chacun voit les membres de ses cabinets ; chacun modifie SA ligne
-- (nom, espace actif) ; le titulaire gère l'équipe (invitation/rôle — non câblé).
create policy members_select on public.members
  for select to authenticated
  using (cabinet_id in (select private.user_cabinet_ids()));

create policy members_update_self on public.members
  for update to authenticated
  using (id = (select private.current_member_id()))
  with check (id = (select private.current_member_id()));

create policy members_manage_by_titulaire on public.members
  for all to authenticated
  using (
    cabinet_id in (select private.user_cabinet_ids())
    and (select private.current_is_titulaire())
  )
  with check (
    cabinet_id in (select private.user_cabinet_ids())
    and (select private.current_is_titulaire())
  );

-- knowledge_base : 1 par cabinet, éditée par les deux rôles (publications + BC).
create policy knowledge_base_rw on public.knowledge_base
  for all to authenticated
  using (cabinet_id in (select private.user_cabinet_ids()))
  with check (cabinet_id in (select private.user_cabinet_ids()));

-- ── Niveau espace ───────────────────────────────────────────────────────────
create policy publications_rw on public.publications
  for all to authenticated
  using (workspace_id in (select private.user_workspace_ids()))
  with check (workspace_id in (select private.user_workspace_ids()));

create policy collaborative_accounts_rw on public.collaborative_accounts
  for all to authenticated
  using (workspace_id in (select private.user_workspace_ids()))
  with check (workspace_id in (select private.user_workspace_ids()));

create policy conversation_messages_rw on public.conversation_messages
  for all to authenticated
  using (workspace_id in (select private.user_workspace_ids()))
  with check (workspace_id in (select private.user_workspace_ids()));

-- Commentaires : rattachés à une publication d'un espace du membre.
create policy publication_comments_rw on public.publication_comments
  for all to authenticated
  using (
    publication_id in (
      select p.id from public.publications p
      where p.workspace_id in (select private.user_workspace_ids())
    )
  )
  with check (
    publication_id in (
      select p.id from public.publications p
      where p.workspace_id in (select private.user_workspace_ids())
    )
  );

-- Connexions réseaux : lecture pour les membres ; écriture réservée au titulaire
-- (canal de diffusion sensible — câblage Metricool hors périmètre).
create policy network_connections_select on public.network_connections
  for select to authenticated
  using (workspace_id in (select private.user_workspace_ids()));

create policy network_connections_write_titulaire on public.network_connections
  for all to authenticated
  using (
    workspace_id in (select private.user_workspace_ids())
    and (select private.current_is_titulaire())
  )
  with check (
    workspace_id in (select private.user_workspace_ids())
    and (select private.current_is_titulaire())
  );

-- ── Niveau membre (personnel) ───────────────────────────────────────────────
create policy notification_preferences_self on public.notification_preferences
  for all to authenticated
  using (member_id = (select private.current_member_id()))
  with check (member_id = (select private.current_member_id()));
