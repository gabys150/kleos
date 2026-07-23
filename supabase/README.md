# Supabase — schéma & migrations

Projet : `sfkpexohcqqklvyhoebs` · région `eu-west-1` · Postgres 17.

## Migrations

Les migrations de `migrations/` sont **appliquées via le serveur MCP Supabase**
(`apply_migration`) et **mirrorées ici** pour que le schéma soit reproductible
depuis le dépôt (reprise à froid). Le nom de fichier reprend la version
enregistrée côté base (`select version, name from supabase_migrations.schema_migrations`).

Ordre :

1. `00_enums` — enums du domaine (labels = slugs Zod exacts).
2. `01_tables` — une table par entité Zod (scope du CLAUDE.md).
3. `02_constraints_invariants_indexes` — union discriminée par format, `networks ≥ 1`,
   invariant collaboratif, cohérence `profession`, trigger d'intégrité des
   collaborateurs, index.
4. `03_ops_schema` — schéma `ops` réservé, **vide** (back-office/n8n).
5. `04_rls_helpers`, `05_rls_policies` — RLS en cascade `workspace → cabinet → membre`.
6. `06_rpc_decide_publication` — RPC transactionnel (statut + motif).

## Principe

`public` est la **projection exacte des schémas Zod** (`src/lib/schemas/`) — le
contrat du front. Il ne dépend jamais de `ops`. Les invariants sont encodés en
base (pas seulement en Zod) car des automatisations externes écriront en direct.

## Seed

Données de démonstration : `pnpm seed` (script `scripts/seed.ts`, idempotent).
Voir le README racine.
