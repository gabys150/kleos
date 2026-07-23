-- Schéma réservé au back-office externe (veille, idéation par agents IA,
-- automatisations n8n, statistiques). AUCUNE table ici pendant ce chantier :
-- `public` reste la projection exacte des schémas Zod (le contrat du front) et
-- ne dépend jamais de `ops`. Les points d'accroche vivent sur public.publications
-- (source_idea_ref, generation_metadata).
create schema if not exists ops;

comment on schema ops is
  'Réservé au back-office de génération (n8n, agents IA, stats). Vide au MVP. public ne dépend jamais de ops.';
