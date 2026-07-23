-- Une table par entité Zod (lib/schemas/), scope du CLAUDE.md respecté.
-- PK en `text` (Zod dit z.string().min(1), pas z.uuid()) : les IDs fixtures
-- (pub-01, ws-01…) sont conservés tels quels. DEFAULT gen_random_uuid()::text
-- pour les insertions externes futures (n8n) qui ne fournissent pas d'id.

-- Racine du compte (conteneur ; hors domaine Zod, non projeté côté front).
create table public.cabinets (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  created_at timestamptz not null default now()
);

-- workspaceSchema — l'« espace de diffusion », appartient au cabinet.
create table public.workspaces (
  id text primary key default gen_random_uuid()::text,
  cabinet_id text not null references public.cabinets(id) on delete cascade,
  name text not null,
  kind public.workspace_kind not null
);

-- teamMemberSchema + la préférence PAR MEMBRE `active_workspace_id`
-- (currentWorkspaceId de accountSchema, déporté sur le membre : deux membres
-- consultent des espaces différents sans collision).
create table public.members (
  id text primary key default gen_random_uuid()::text,
  cabinet_id text not null references public.cabinets(id) on delete cascade,
  -- Lien vers l'utilisateur authentifié. NULL tant que l'auth n'est pas câblée ;
  -- pas de FK vers auth.users pour l'instant (aucun auth.users encore).
  auth_user_id uuid,
  full_name text not null,
  email text not null,
  role public.team_role not null,
  joined_at timestamptz not null,
  active_workspace_id text references public.workspaces(id) on delete set null
);

-- publicationSchema (union discriminée sur `format`, superRefine collaboratif).
-- networks[] et collaborator_ids[] en COLONNES TABLEAU : ordre préservé (= Zod),
-- filtre par intersection via l'opérateur &&, invariant collaboratif en CHECK
-- même-ligne (02). Colonnes spécifiques au format nullables + CHECK par format
-- (02) : une ligne mal formée est rejetée par la base, même écrite hors Zod.
-- `source_idea_ref` / `generation_metadata` : points d'accroche nullables pour
-- une automatisation externe (dédup / traçabilité) ; public ne dépend jamais de ops.
create table public.publications (
  id text primary key default gen_random_uuid()::text,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  networks public.network[] not null,
  status public.publication_status not null,
  format public.publication_format not null,
  scheduled_at timestamptz not null,
  created_at timestamptz not null,
  is_collaborative boolean not null default false,
  collaborator_ids text[] not null default '{}',
  caption text,
  media_url text,
  media_urls text[],
  thumbnail_url text,
  body text,
  source_idea_ref text,
  generation_metadata jsonb
);

-- commentSchema — commentaire PAR PUBLICATION (distinct du fil Échanges).
create table public.publication_comments (
  id text primary key default gen_random_uuid()::text,
  publication_id text not null references public.publications(id) on delete cascade,
  author public.author_kind not null,
  body text not null,
  created_at timestamptz not null
);

-- collaborativeAccountSchema — partenaires externes, PAR ESPACE, IG/FB seulement.
create table public.collaborative_accounts (
  id text primary key default gen_random_uuid()::text,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  name text not null,
  handle text not null,
  network public.collab_network not null
);

-- messageSchema — fil « Échanges » global, PAR ESPACE.
create table public.conversation_messages (
  id text primary key default gen_random_uuid()::text,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  author public.author_kind not null,
  body text not null,
  created_at timestamptz not null,
  read_by_client boolean not null
);

-- networkConnectionSchema — connexions réseaux PAR ESPACE (une par réseau).
create table public.network_connections (
  workspace_id text not null references public.workspaces(id) on delete cascade,
  network public.network not null,
  status public.connection_status not null,
  account_label text not null default '',
  last_synced_at timestamptz,
  primary key (workspace_id, network)
);

-- knowledgeBaseSchema — 1 par cabinet (partagée). Modules en JSONB (lus/écrits
-- en bloc, jamais interrogés champ par champ). `profession` sortie en colonne
-- typée (discriminant structurel) ; elle reste AUSSI dans `compliance` (Zod
-- l'exige), tenues cohérentes par CHECK (02).
create table public.knowledge_base (
  cabinet_id text primary key references public.cabinets(id) on delete cascade,
  profession public.profession not null,
  identity jsonb not null,
  positioning jsonb not null,
  audience jsonb not null,
  voice jsonb not null,
  expertise jsonb not null,
  compliance jsonb not null,
  networks jsonb not null,
  assets jsonb not null,
  retired_compliance jsonb not null default '{}'::jsonb
);

-- notificationPreferencesSchema — PAR MEMBRE (personnelles).
create table public.notification_preferences (
  member_id text primary key references public.members(id) on delete cascade,
  proposal_ready boolean not null,
  scheduled_reminder boolean not null,
  team_message boolean not null,
  weekly_digest boolean not null
);
