# Portail client — Noesis Systems

Interface **côté client** du service de publication sociale de Noesis Systems,
destinée à des **professions libérales réglementées** (CGP, avocats, Asset
Managers).

## Pourquoi ce produit existe

Pour un CGP ou un avocat, une publication non conforme est un **risque
disciplinaire** (AMF/ACPR côté CGP ; Ordre/RIN côté avocat), pas un problème
d'image. Le portail matérialise deux choses :

- la **validation humaine obligatoire** avant toute mise en ligne ;
- l'**encodage explicite des limites réglementaires** du cabinet.

C'est une surface de **supervision, validation et paramétrage** — **jamais de
production de contenu**. Le texte des publications est généré par un back-office
hors périmètre ; le client, ici, supervise et tranche.

## Stack

| | |
|---|---|
| Framework | Next.js 15.5 (App Router, Server Components) |
| UI | React 19 · TypeScript strict · Tailwind CSS v4 |
| Composants | shadcn/ui (primitives Radix) · Lucide · Geist Sans |
| Données | Zod 4 (source de vérité) · TanStack Query 5 · Zustand 5 |
| Formulaires | React Hook Form 7 + `zodResolver` |
| Dates | `date-fns` 4 — **calendrier maison, aucune lib tierce** |
| Mouvement | Motion 12 |

La stack est **verrouillée**. Pas de lib de calendrier tierce, pas de widget de
chat tiers, pas de lib de charts.

## Architecture

Trois règles portent toute l'organisation du code :

1. **Zod est la source de vérité des données.** Les schémas vivent dans
   `lib/schemas/`, les types en sont dérivés par `z.infer` dans `lib/types/`.
   Aucun type de domaine n'est écrit à la main — ces schémas seront réutilisés
   côté back.
2. **`lib/data/` est le seul point de contact avec les données.** Fonctions
   async dont la signature est déjà celle qu'aura Supabase. Aujourd'hui elles
   lisent `lib/mock/` ; demain elles parleront à la base, sans que les
   appelants changent. **Aucun composant n'importe `lib/mock/` directement.**
3. **`src/styles/tokens.css` est la seule source visuelle.** Aucune valeur
   hexadécimale ailleurs dans le code applicatif.

Un compte pilote plusieurs **espaces de diffusion** (`workspace`) — perso,
entreprise… — chacun avec ses publications, son calendrier, ses réseaux
connectés et son fil Échanges ; on bascule via le sélecteur en tête de Sidebar.
La Base de Connaissance, l'équipe et les notifications restent partagées au
niveau du compte.

```
src/
├── app/
│   ├── (app)/                    # espace authentifié (coquille commune)
│   │   ├── tableau-de-bord/      # accueil d'orientation
│   │   ├── publications/         # flux par statut + détail (multi-réseaux, diffusion)
│   │   ├── calendrier/           # grille mois/semaine (date-fns)
│   │   ├── base-de-connaissance/ # 8 modules, champs conditionnels par métier
│   │   ├── echanges/             # fil de discussion (par espace)
│   │   ├── profil/               # compte, profession, comptes collaboratifs
│   │   └── parametres/           # réseaux connectés, notifications, équipe
│   └── (auth)/                   # login, mot de passe oublié[/nouveau] (session Supabase réelle)
├── components/
│   ├── ui/                       # shadcn NON MODIFIÉ (réinstallable)
│   ├── shared/                   # StatusBadge, NetworkIcon, FilterBar, EmptyState…
│   ├── publications/ calendar/ knowledge-base/ conversation/ settings/
│   └── layout/                   # Sidebar, Topbar, CommandMenu, AppShell
├── lib/
│   ├── schemas/                  # Zod — SOURCE DE VÉRITÉ
│   ├── types/                    # z.infer uniquement
│   ├── data/                     # SEUL accès données (signatures Supabase-ready)
│   ├── mock/                     # fixtures, lues seulement par lib/data/
│   ├── supabase/                 # server.ts = client lié à la session (RLS active) ; client.ts = placeholder (Realtime)
│   ├── datetime.ts               # tout le formatage Europe/Paris (Intl)
│   ├── calendar.ts               # dates calendaires pures, insensibles au fuseau
│   └── query/keys.ts             # clés TanStack Query centralisées
└── styles/tokens.css             # SEULE source visuelle (aucun hex ailleurs)
```

## Prérequis

- **Node** ≥ 20
- **pnpm** via corepack : `corepack enable pnpm`

Les scripts de build autorisés sont listés dans `pnpm-workspace.yaml`
(`allowBuilds`), pas dans `package.json` — contrainte de pnpm 10+.

## Installation

```bash
corepack enable pnpm
pnpm install
```

Les données sont persistées sur **Supabase**, derrière une **authentification
réelle**. Copier `.env.example` vers `.env.local` et renseigner
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_SITE_URL` — sans elles, l'app lève au rendu. Puis peupler la base
de démonstration et lier les comptes de connexion :

```bash
pnpm seed        # insère les fixtures (idempotent)
node --env-file=.env.local --import tsx scripts/link-demo-auth-users.ts
```

`SUPABASE_SERVICE_ROLE_KEY` (secrète, dashboard → Project Settings → API) est
requise pour ces deux scripts, mais **pas pour l'app elle-même** (elle tourne
sous la session de l'utilisateur connecté, RLS active).

Se connecter avec `claire.martin@cabinet-martin.fr` / `NoesisDemo2026!`
(titulaire) ou `thomas.rey@cabinet-martin.fr` / `NoesisDemo2026!`
(collaborateur) — comptes fictifs, cabinet de démonstration.

L'API Metricool n'est pas encore câblée (voir « État des fonctionnalités »).

## Commandes

```bash
pnpm dev         # serveur de développement — http://localhost:3000
pnpm verify      # build de vérification, isolé dans .next-verify
pnpm build       # build de production
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
pnpm seed        # peuple Supabase depuis les fixtures (idempotent)
pnpm clean       # supprime .next et .next-verify
```

> **Pendant le développement, utiliser `pnpm verify`, pas `pnpm build`.**
> `next dev` et `next build` partagent `.next/` : lancer un build de production
> pendant que le serveur tourne écrase ses chunks et provoque des erreurs 500
> sur du code sain. `verify` isole sa sortie dans `.next-verify`.

## État des fonctionnalités

**Validé** — interface complète + **back-end Supabase persistant** + **authentification
réelle**, données survivant au redémarrage :

- ✅ **Persistance Supabase** : schéma dérivé des schémas Zod, RLS en cascade
  `workspace → cabinet → membre` (posée, prouvée par test d'isolement, et
  **active** — plus de `service_role` côté application), RPC transactionnel
  pour la décision. Seed idempotent (`pnpm seed`).
- ✅ **Authentification** : connexion e-mail + mot de passe, session
  (`@supabase/ssr`), garde de route (middleware), déconnexion, réinitialisation
  de mot de passe. Identité résolue via la session (`auth.uid()`).
- ✅ Coquille authentifiée : Sidebar, Topbar (membre réel), palette ⌘K, transitions
- ✅ Flux de publications par statut + détail adaptatif par format
- ✅ **Validation / demande de révision persistées** (motif obligatoire au refus,
  attaché en commentaire)
- ✅ **Commentaire par publication persisté** (tous statuts) distinct du fil global
- ✅ Calendrier mois/semaine, filtres partagés avec le flux
- ✅ Base de connaissance : 8 modules, champs conditionnels par profession
- ✅ Changement de profession **réversible** (mise de côté, jamais de perte)
- ✅ Fil « Échanges » avec compteur de non-lus
- ✅ Profil, Paramètres, équipe à 2 rôles (titulaire / collaborateur)
- ✅ **Diffusion multi-réseaux** par publication (7 réseaux, logos SVG monochromes)
- ✅ **Post collaboratif** (Collab natif Instagram/Facebook) + comptes partenaires
- ✅ **Espaces de diffusion multiples** avec sélecteur, données scopées par espace

**En cours / à câbler** :

- ⏳ **Connexions réseaux (Metricool)** : affichage seul, aucun OAuth.
- ⏳ **Invitation d'équipe** : rôles appliqués, mais invitation (création de
  compte + e-mail transactionnel) non câblée côté UI — la mécanique existe
  (`scripts/link-demo-auth-users.ts`, API Admin Supabase), pas encore le flow.
- ⏳ **Temps réel** : `lib/supabase/client.ts` (navigateur) reste un placeholder ;
  le fil Échanges se rafraîchit via `router.refresh()`, pas Realtime.
- ⏳ **E-mail transactionnel** : la réinitialisation de mot de passe passe par
  le service par défaut de Supabase (suffisant en démo, pas en production).
- ⏳ **Médias** : cadres placeholder ; aucun visuel réel.
- ⏳ **Tests automatisés, `error.tsx` par route, polish mobile** : à faire.

**Hors périmètre** — le back-office de génération de contenu et son admin, le
polish mobile (desktop-first), la sur-animation.

**Prochain grand chantier : l'intégration Metricool (OAuth, diffusion réelle)
et les webhooks n8n** (le schéma `ops` et les colonnes `source_idea_ref` /
`generation_metadata` de `publications` sont déjà réservés pour ça — voir
CLAUDE.md).

> Le détail complet de l'état, du schéma de données, du scope par espace et de
> la dette est dans **`CLAUDE.md`** (bloc « Reprise de session — handoff »).

## Conventions

- **Langue** : routes et copy en français, identifiants de code en anglais
  (`publicationId`, `KnowledgeBase`, `scheduledAt`).
- **Server Components par défaut** ; `"use client"` seulement quand c'est
  justifié (état, effet, écouteur).
- Produit **dark-only** (`<html class="dark">`), sans bascule de thème.
- L'accent de marque `brand` (teal) **ponctue, il n'habille pas** : cinq usages
  seulement (nav active, CTA primaire, badge « Programmée », focus ring, barre
  de complétude).

Pour toute reprise du projet, lire **`CLAUDE.md`** : contexte métier, invariants,
journal de décisions et protocole de reprise détaillé y sont consignés.
