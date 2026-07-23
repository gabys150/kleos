-- Enums du domaine. Les LABELS reprennent EXACTEMENT les slugs Zod (lib/schemas/),
-- tirets compris : la même chaîne partout (schéma, URL ?statut=, liens ⌘K), aucune
-- table de traduction entre couches.

-- networkSchema (publication.ts) — 7 réseaux.
create type public.network as enum (
  'linkedin', 'instagram', 'facebook', 'x', 'tiktok', 'threads', 'youtube'
);

-- publicationStatusSchema (publication.ts).
create type public.publication_status as enum (
  'a-valider', 'programmee', 'publiee', 'en-revision'
);

-- publicationFormatSchema (publication.ts) — discriminant de l'union.
create type public.publication_format as enum (
  'image', 'carousel', 'video', 'texte'
);

-- commentAuthorSchema et messageAuthorSchema ont des membres IDENTIQUES
-- ('client' | 'equipe') : un seul enum Postgres sert les deux (commentaires ET
-- messages). Le mapping vers les deux enums Zod est trivial.
create type public.author_kind as enum ('client', 'equipe');

-- connectionStatusSchema (settings.ts).
create type public.connection_status as enum (
  'connecte', 'expire', 'non-connecte'
);

-- collabNetworkSchema (collaboration.ts) — le Collab n'existe que sur IG/FB.
create type public.collab_network as enum ('instagram', 'facebook');

-- workspaceKindSchema (workspace.ts) — cosmétique (icône du sélecteur).
create type public.workspace_kind as enum ('perso', 'entreprise', 'autre');

-- teamRoleSchema (account.ts) — deux rôles, pas trois.
create type public.team_role as enum ('titulaire', 'collaborateur');

-- professionSchema (knowledge-base.ts) — discriminant du cadre réglementaire.
create type public.profession as enum ('cgp', 'avocat', 'autre');
