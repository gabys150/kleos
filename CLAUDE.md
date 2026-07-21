# Portail client — Noesis Systems

Interface **côté client** du service de publication sociale de Noesis Systems,
destinée à des **professions libérales réglementées** (CGP, avocats, Asset
Managers).

**Pourquoi ce produit existe.** Pour un CGP ou un avocat, une publication non
conforme est un **risque disciplinaire** (AMF/ACPR côté CGP ; Ordre/RIN côté
avocat), pas un problème d'image. Le portail matérialise deux choses :
la **validation humaine obligatoire** avant mise en ligne, et l'**encodage
explicite des limites réglementaires** du cabinet. Quand un arbitrage se
présente, trancher dans le sens qui protège le client.

Le portail est une surface de **supervision, validation et paramétrage** —
**jamais de production de contenu**.

## Commandes

```bash
pnpm dev         # serveur de développement (http://localhost:3000)
pnpm build       # build de production
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
```

pnpm est fourni par corepack (`corepack enable pnpm`). Les scripts de build
autorisés sont listés dans `pnpm-workspace.yaml` (`allowBuilds`), pas dans
`package.json` — c'est pnpm 10+ qui l'impose.

## Stack — VERROUILLÉE, ne pas rediscuter

Next.js 15 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 ·
shadcn/ui (primitives Radix) · Motion · Lucide · Geist Sans · TanStack Query ·
Zustand · React Hook Form + Zod · **calendrier custom sur `date-fns`**.

Pas de lib de calendrier tierce. Pas de widget de chat tiers. Pas de lib de
charts.

## Design tokens

`src/styles/tokens.css` est la **source de vérité visuelle**. Aucune valeur
hexadécimale ne doit apparaître ailleurs dans le code applicatif.

**Règle d'or : l'accent ponctue, il n'habille pas.** `brand` (teal `#2DD4BF`)
est réservé à cinq usages — état actif de la nav, CTA primaire, badge
« Programmée », anneau de focus, barre de complétude. Le corps de texte
n'utilise jamais l'accent.

**Nommage : notre accent s'appelle `brand`, pas `accent`.** shadcn réserve déjà
`--accent` à ses surfaces de survol ; écraser ce nom casserait les états hover
de toutes les primitives.

`src/app/globals.css` fait le **pont** : les variables sémantiques shadcn
(`--background`, `--card`, `--primary`, `--ring`…) sont branchées sur nos
tokens. Conséquence : les composants de `components/ui/` portent la DA **sans
être modifiés**, et restent donc réinstallables / `shadcn diff`-ables.

Produit **dark-only** : `:root` et `.dark` portent le même thème, `<html>` a la
classe `dark` en dur. Il n'y a pas de bascule de thème.

## Conventions

- **Langue** : routes et copy en **français**, identifiants de code en
  **anglais** (`publicationId`, `KnowledgeBase`, `scheduledAt`).
- **Zod est la source de vérité des données.** Schémas dans `lib/schemas/`,
  types dérivés via `z.infer` dans `lib/types/`. **Aucun type de domaine écrit
  à la main.** Ces schémas seront réutilisés côté back.
- **`lib/data/` est le seul point de contact avec les données.** Fonctions
  async typées dont la signature est déjà celle qu'aura Supabase. Aujourd'hui
  elles lisent `lib/mock/`. Aucun composant ne doit importer `lib/mock/`
  directement — sinon la bascule vers Supabase cesse d'être triviale.
- **Server Components par défaut**, `"use client"` seulement quand c'est
  justifié (état, effet, écouteur d'événement).
- `components/ui/` = code shadcn **non modifié**. Nos composants vivent dans
  `components/shared/`, `components/publications/`, etc.
- Clés TanStack Query centralisées dans `lib/query/keys.ts` : le calendrier et
  le flux partagent des données, une clé dupliquée = une vue qui ne se
  rafraîchit pas après validation.

## Règles UX non négociables

- **La navigation se fait par STATUT, jamais par format.** Le format de contenu
  est un signal visuel (icône réseau + badge) et un filtre — jamais un axe de
  navigation.
- **Divulgation progressive à deux niveaux.** Niveau 1, le flux : liste groupée
  par jour, minimale (réseau, format, heure, statut), **aucun formulaire**.
  Niveau 2, le détail : la page de décision, adaptative selon le format.
- **Le calendrier est une carte, pas un atelier.** Aucun formulaire, et **les
  horaires ne s'affichent pas sur la grille** — ils vivent dans le détail. Un
  clic sur une publication route vers `/publications/[publicationId]`.
- **Le composant de filtres est partagé** entre calendrier et publications.
  Mêmes réseaux, mêmes couleurs de statut, mêmes vignettes.
- **Deux surfaces de communication distinctes** : le *commentaire par
  publication* (scopé à un contenu, attaché au post) et le *fil de discussion
  global* « Échanges » (conversation, ni formulaire ni ticket).
- **Le format pilote le rendu du détail** via une union discriminée. Le `switch`
  sur `format` doit rester exhaustif — TypeScript le garantit.
- **Skeletons et empty states partout.** Sur un produit premium, les états de
  chargement et vides *font* la finition.
- **Responsabilité réglementaire.** Nous concevons le contenant (la taxonomie de
  champs) ; le texte réglementaire exact appartient au RCCI / à la conformité du
  cabinet. L'UI doit toujours présenter ces champs comme appartenant au client.

## Mouvement

`--duration-fast` 120ms · `--duration-base` 220ms · `--duration-slow` 380ms ·
`--ease-out-quint`.

La fluidité premium, c'est de la **lenteur contrôlée**, jamais de l'animation
partout. `prefers-reduced-motion` est respecté à deux niveaux : CSS global dans
`globals.css`, et `<MotionConfig reducedMotion="user">` dans `Providers` (qui
neutralise aussi les layout animations).

## Accessibilité

Navigation clavier complète, `:focus-visible` global défini dans `globals.css`
(jamais de `outline: none` sans remplaçant), ARIA fourni par Radix.

## Hors périmètre

- Le **back-office de génération de contenu** et son admin.
- Le **câblage réel** de Supabase et de l'API Metricool. `lib/supabase/`
  contient des placeholders qui *lèvent une erreur* si appelés : ils figent les
  points d'insertion, ils ne simulent pas une connexion.
- Le **polish mobile** (desktop-first, dégradation propre jusqu'à la tablette).
- La **sur-animation**.

## Journal de décisions

| Date | Décision |
|---|---|
| 2026-07-21 | Accent unique : **teal `#2DD4BF`**, nommé `brand` pour ne pas entrer en collision avec `--accent` de shadcn. |
| 2026-07-21 | **Dashboard léger** d'orientation (3 tuiles), pas de KPI marketing — les stats Metricool sont une phase ultérieure. |
| 2026-07-21 | Base de Connaissance à **champs conditionnels par métier** : union discriminée sur `profession` (`cgp` \| `avocat` \| `autre`). |
| 2026-07-21 | **pnpm** via corepack. |
| 2026-07-21 | `exactOptionalPropertyTypes` **retiré** : il casse `dropdown-menu`, `slider` et `sonner` (code Radix/shadcn tiers, pas le nôtre) et imposerait de patcher chaque composant ajouté. Les autres flags stricts sont conservés, dont `noUncheckedIndexedAccess`. |
| 2026-07-21 | `next-themes` installé uniquement parce que `ui/sonner.tsx` en dépend. Pas de bascule de thème : `<Toaster theme="dark">` est forcé au point d'usage, le fichier shadcn reste intact. |
| 2026-07-21 | Le registre shadcn `radix-nova` ne fournit pas de composant `form` : React Hook Form est câblé directement, les champs sur mesure vivent dans `components/knowledge-base/fields/`. |
| 2026-07-21 | **`CommandDialog` de ce registre ne fournit pas le contexte cmdk** : il rend ses enfants directement dans le `DialogContent`. Il faut les envelopper soi-même dans `<Command>`, sinon `CommandInput` plante à l'ouverture (`Cannot read properties of undefined (reading 'subscribe')`). Le build ne l'attrape pas — seul le fait de piloter l'app le révèle. |
| 2026-07-21 | `devIndicators: false` dans `next.config.ts` : le badge de développement se superpose au bas de la Sidebar et faussait les revues de DA. Sans effet en production. |
| 2026-07-21 | Icônes : vérifier la lisibilité **à 16px**. `Library` se réduisait à quatre bâtons illisibles, remplacée par `BookOpen`. |

### Questions ouvertes

1. **Multi-utilisateurs par cabinet** — `Profile` mono-utilisateur pour l'instant,
   section Équipe en lecture seule, à enrichir quand le modèle de rôles sera arrêté.
2. **Refus = commentaire obligatoire** — oui : un refus sans motif ne produit rien
   d'exploitable pour la régénération.
3. **Validation réversible** — une publication `programmee` peut être retirée tant
   que `scheduledAt` est dans le futur. À confirmer selon les contraintes Metricool.
4. **Fuseau** — tout en `Europe/Paris`, dates stockées en ISO 8601 UTC, formatage à
   l'affichage uniquement. Pas de sélecteur de fuseau.
