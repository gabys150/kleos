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

## Reprise de session — handoff

*Bloc d'amorçage pour une nouvelle session. Le détail est dans les sections
plus bas ; ceci en est la carte.*

### État réel du projet

**Six phases livrées, interface complète, vérifiée à l'écran sur données en
mémoire.** Les 12 routes répondent. `typecheck`, `lint` et `verify` sont verts
au dernier commit.

- **100 %** : coquille (Sidebar/Topbar/⌘K), flux de publications par statut +
  détail par format, validation/révision, commentaire par publication,
  calendrier mois/semaine, Base de Connaissance (8 modules + profession
  réversible), Échanges, Profil, Paramètres, rôles d'équipe.
- **Il reste le back-end** (rien n'est persisté au-delà du processus serveur) :
  1. **Supabase + auth** — indissociables, et prérequis de tout le reste.
     Dériver le SQL des schémas Zod existants (écrits pour ça), RLS par cabinet,
     puis remplacer le *corps* des fonctions `lib/data/` — leurs signatures ne
     bougent pas. `/login` est aujourd'hui statique, aucune session.
  2. **Persistance des décisions** (valider/réviser notifient sans écrire).
  3. **Metricool** — connexion réseaux et programmation réelle (affichage seul).
  4. **Invitation d'équipe** (e-mail transactionnel ; permissions déjà en place).
  5. **Garde-fous MVP** : tests sur `applyProfessionChange` (perte de données =
     risque client), `error.tsx` par route, passe mobile.

### Périmètre d'écriture & invariants

- **Ne jamais modifier `components/ui/`** : code shadcn non modifié, réinstallable
  et `shadcn diff`-able. Nos composants vivent ailleurs (`shared/`, etc.).
- **Aucune valeur hexadécimale hors `styles/tokens.css`** — seule source visuelle.
- **Aucun `import` de `lib/mock/` hors `lib/data/`** — sinon la bascule Supabase
  cesse d'être triviale.
- **Aucun type de domaine écrit à la main** : Zod dans `lib/schemas/`, `z.infer`
  dans `lib/types/`.
- **`lib/supabase/` lève volontairement** : ne pas « faire marcher » ces
  placeholders, ils figent des points d'insertion.
- **État serveur mutable → `globalThis`, jamais une variable de module** (voir
  Pièges). Vaut pour tout nouveau domaine muté par une Server Action.
- Ne pas rediscuter la **stack verrouillée** ni réécrire l'historique git déjà
  poussé.

### Pièges techniques rencontrés (et contournés)

1. **Server Actions ≠ Server Components : deux graphes de modules.** Une
   variable de module écrite par une action n'est jamais relue par la page —
   l'écriture réussit, répond 200, et `typecheck`/`lint`/`verify` n'y voient
   rien. Chaque enregistrement était un no-op silencieux. → état sur
   `globalThis`. Diagnostic : instrumenter l'identité du module des deux côtés.
2. **Fichiers dupliqués `« * 2.ts »` dans `.next/types/`.** Apparaissent quand
   le serveur est tué/relancé en cours d'écriture, cassent `typecheck` avec des
   `Duplicate identifier` sans rapport avec le code. → exclus dans `tsconfig.json`
   (correctif sans I/O, sûr pour un serveur qui tourne) ; `pnpm clean` en secours.
3. **`pnpm build` casse l'aperçu en direct** (partage de `.next/`). → toujours
   `pnpm verify` tant que `pnpm dev` tourne.
4. **Serveurs `next dev` orphelins** → 500 trompeurs sur du code sain. `pkill -f
   "next dev"` avant de tester, confirmer le port dans le log.
5. **`FilterBar` lit `useSearchParams`** → doit être monté sous `<Suspense>`.
6. **`zodResolver` exige un type d'objet**, pas `ZodTypeAny` : voir
   `getModuleSchema` dans `components/knowledge-base/module-fields.ts`.
7. **Zod v4** : API top-niveau (`z.iso.datetime()`, `z.email()`), pas `z.string().datetime()`.

### Vérification visuelle (obligatoire avant de clore une tranche)

`typecheck`/`lint`/`verify` sont passés au vert sur des défauts purement
visuels ET sur un enregistrement qui n'écrivait rien. **Piloter l'app est
non négociable.** Capture sans dépendance : Chrome headless
(`--headless --screenshot`) ; pilotage : DevTools Protocol via le WebSocket
natif de Node (scripts dans le scratchpad de session).

### Protocole de reprise

1. `git status` (doit être propre) ; `pnpm install` si besoin.
2. `pnpm dev`, puis `Cmd+Alt+P` pour l'aperçu, ou Chrome headless.
3. `pnpm typecheck && pnpm lint && pnpm verify` pour confirmer le point de départ.
4. **Prompt d'amorçage suggéré pour la prochaine étape :**
   > « Câble Supabase + l'authentification. Dérive le schéma SQL des schémas
   > Zod de `lib/schemas/`, ajoute une RLS par cabinet, puis remplace le corps
   > des fonctions de `lib/data/` sans toucher à leurs signatures. Remplace les
   > placeholders de `lib/supabase/`. Vérifie que les 12 routes répondent et que
   > la persistance survit à un redémarrage. `typecheck`/`lint`/`verify` verts
   > avant de conclure. »

## Commandes

```bash
pnpm dev         # serveur de développement (http://localhost:3000)
pnpm build       # build de production
pnpm verify      # build de vérification, isolé dans .next-verify
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
```

**Utiliser `pnpm verify`, pas `pnpm build`, tant que l'aperçu tourne.** `next dev`
et `next build` partagent `.next/` : lancer un build pendant que le serveur de
développement tourne écrase ses chunks, et l'aperçu se met à renvoyer des 500
(`Cannot find module ./vendor-chunks/…`) alors que le code est sain. `verify`
écrit dans `.next-verify` via `NEXT_DIST_DIR` et laisse l'aperçu intact.

### Aperçu en direct dans VS Code

`Cmd+Alt+P` ouvre le portail dans Simple Browser, à côté de l'éditeur ; le Fast
Refresh de Next rafraîchit à chaque sauvegarde. Le serveur démarre tout seul à
l'ouverture du dossier (`.vscode/tasks.json`). Simple Browser est préféré à
« Live Preview: Show Preview » : Live Preview sert des fichiers statiques depuis
le dossier, ce qui n'a pas de sens pour une app Next — on veut afficher une URL
déjà servie. Son port est déplacé sur 5500 dans `.vscode/settings.json`, sans
quoi il revendiquerait le 3000 de `pnpm dev`.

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
| 2026-07-22 | Sidebar resserrée de 248px à **216px** pour dégager de la place au calendrier ; libellés conservés (pas d'icônes seules), gouttières réduites en conséquence. |
| 2026-07-22 | Le statut terminal s'appelle **`en-revision`**, pas « refusée ». Il s'aligne sur le token `--color-status-revision` déjà défini, et traduit la règle produit : un refus s'accompagne toujours d'un motif exploitable pour la régénération, donc rien n'est jamais un cul-de-sac. `--color-danger` reste réservé au **bouton** « Demander une révision », jamais à un badge. |
| 2026-07-22 | Les slugs de statut sont **la même chaîne partout** — schéma Zod, `?statut=` de l'URL et liens ⌘K. Aucune table de traduction entre couches. |
| 2026-07-22 | **Icônes de réseaux : monogrammes, pas logos.** Lucide ne fournit aucun logo social hormis `X`. Plutôt que d'ajouter une lib d'icônes de marque au stack verrouillé, les réseaux portent une pastille monogramme (`in`, `IG`, `f`) ; X porte son glyphe. Le contenant est identique dans les quatre cas — c'est lui qui fait lire la série comme un système. |
| 2026-07-22 | **Teintes réseau ajustées pour la séparabilité, pas la fidélité.** Aux valeurs officielles, LinkedIn `#0A66C2` et Facebook `#1877F2` se confondent sur une pastille de 16px en liste dense. Écartés en clarté : LinkedIn marine `#0a4f96`, Facebook vif `#3b8aef`. X passe au noir du rebrand (`#17171a`) avec un liseré — seul réseau à en porter un, sans quoi une pastille noire disparaît sur nos surfaces sombres. |
| 2026-07-22 | **Fuseau : `Intl`, pas de lib.** Tout le formatage Europe/Paris vit dans `lib/datetime.ts`. `parisWallClockToUtc()` interroge le fuseau à l'instant visé plutôt que de figer un offset : « 8h30 à Paris » vaut `06:30Z` l'été et `07:30Z` l'hiver. Un offset en dur donnerait des horaires justes en juillet et faux en décembre. |
| 2026-07-22 | **Fixtures : jours relatifs, heures explicites.** Les jours restent relatifs à aujourd'hui pour que la démo vive (« Demain », « Hier »), mais chaque horaire est écrit en clair. Les dériver de l'instant de démarrage donnait à 16 publications la même heure, et un jeu non déterministe qui bougeait à chaque redémarrage. |
| 2026-07-22 | **Filtres portés par l'URL** (`?reseaux=…&formats=…`), statut par `?statut=`. Le calendrier et le flux partagent ainsi `FilterBar` sans remontée d'état, et une vue filtrée reste partageable. Corollaire : `FilterBar` lit `useSearchParams` et doit être monté sous `<Suspense>`. |
| 2026-07-22 | Les compteurs d'onglets **respectent les filtres actifs** : un onglet annonce ce qu'on trouvera en cliquant, pas un total théorique. |
| 2026-07-22 | `StatusTabs` est un **Server Component sans animation** : de simples liens. L'indicateur glissant de la Sidebar ne se justifie pas ici, et cela évite d'embarquer du JS pour une navigation qui n'en demande pas. |
| 2026-07-22 | **Médias absents = cadre explicite**, jamais de `<img>` cassée. Les visuels viennent du back-office de génération, hors périmètre : on affiche le cadre et le chemin de l'asset attendu. Une image cassée se lirait comme un bug du portail. |
| 2026-07-22 | **Calendrier : vues mois ET semaine, état dans l'URL** (`?vue=`, `?date=`), filtres partagés avec le flux. `lib/calendar.ts` ne calcule que des dates **calendaires** — jamais des instants — et rejoint les publications sur la chaîne `YYYY-MM-DD` produite par `parisDayKey`. La conversion de fuseau reste ainsi confinée à `lib/datetime.ts`, et la grille devient insensible au fuseau du serveur. |
| 2026-07-22 | Grille : au-delà de **3 vignettes** une case renvoie vers la vue semaine plutôt que de déborder. Pas de lignes horaires en vue semaine — sans horaire à afficher, elles ne seraient que du vide. |
| 2026-07-22 | `pnpm verify` (build isolé dans `.next-verify`) : `next build` et `next dev` partagent `.next/`, et un build lancé pendant que l'aperçu tourne le casse avec des 500 trompeurs. |
| 2026-07-22 | **Changer de profession ne détruit jamais une saisie.** Le module conformité étant une union discriminée sur `profession`, en changer rend certains champs inapplicables. Ils sont **mis de côté** dans `retiredCompliance` (schéma `retiredComplianceSchema`, un bloc par métier) et **restaurés** si le cabinet revient à sa profession précédente. Une confirmation mal lue cesse ainsi d'être irréversible. `planProfessionChange` / `applyProfessionChange` sont des fonctions **pures** dans `lib/knowledge-base.ts` — vérifiables sans serveur. |
| 2026-07-22 | **La confirmation ne s'ouvre que s'il y a réellement quelque chose à perdre.** `planProfessionChange` calcule l'impact réel ; si aucun champ renseigné n'est menacé, le changement est immédiat. Confirmer à vide dresserait l'utilisateur à cliquer sans lire, et la boîte ne protégerait plus rien le jour où elle compte. Elle **nomme les champs et leurs valeurs**, et dit aussi ce qui est **conservé** (mentions, interdits, référent) — rassurer autant qu'avertir, pour un public sensible au risque disciplinaire. |
| 2026-07-22 | **La profession ne s'édite que dans Profil.** Un seul point d'écriture ; le module 6 l'affiche en lecture seule avec un lien. Le discriminant reste dans `compliance` (Zod l'exige), mais aucun second chemin d'écriture n'est à garder synchrone. |
| 2026-07-22 | **Aucun champ de la Base de Connaissance n'est obligatoire.** La validation Zod ne porte que sur la FORME d'une valeur saisie (URL, année, SIREN) via des refinements « vide OU bien formé ». Exiger un champ non vide transformerait le « cerveau » en formulaire à remplir d'un trait et contredirait la complétude-encouragement. |
| 2026-07-22 | Formulaires : **React Hook Form + `zodResolver`, alimenté par le schéma du domaine** — celui-là même que la Server Action rejoue à l'écriture. Une seule source de vérité, pas de règles dupliquées côté client. Les champs sont décrits en **données** (`module-fields.ts`) et non en JSX : huit formulaires quasi identiques auraient divergé. |
| 2026-07-22 | **L'état serveur mutable vit sur `globalThis`, jamais dans une variable de module.** L'App Router bundle les Server Actions et les Server Components dans **deux graphes de modules distincts** : chacun reçoit sa copie du module, si bien qu'une variable de module écrite par une action n'est jamais relue par la page. L'écriture réussit, la lecture renvoie l'ancienne valeur, la Server Action répond 200 et **rien ne signale l'erreur** — ni `typecheck`, ni `lint`, ni `verify`. Diagnostiqué en instrumentant l'identité du module des deux côtés. |
| 2026-07-22 | **Modèle de rôles : DEUX rôles, pas trois.** `titulaire` (accès complet) et `collaborateur` (accès standard : ni gestion d'équipe, ni paramètres sensibles). **Pas de rôle « conformité » distinct** — chez un CGP ou un avocat, le référent conformité est le plus souvent le titulaire lui-même ; un troisième rôle serait redondant avec la taille réelle de ces cabinets. Le référent conformité reste donc un **champ** de la Base de Connaissance (`compliance.complianceContact`), jamais une permission. |
| 2026-07-22 | Les permissions sont des prédicats nommés par l'**intention** (`canManageTeam`, `canManageConnections`), pas par le rôle. Le jour où un rôle s'ajoute, seul `lib/account.ts` change — pas les appelants. Les notifications échappent à la frontière : elles sont **personnelles**, donc réglables par tout membre. |
| 2026-07-22 | **Les connexions réseaux sont en lecture seule.** Le câblage Metricool étant hors périmètre, un bouton « Connecter » qui ne connecte rien serait un mensonge d'interface : on affiche l'état réel (connecté / à reconnecter / non connecté) et on dit qui agit — l'équipe Noesis. Même raison pour l'adresse e-mail du compte, l'authentification n'étant pas câblée. |
| 2026-07-22 | **Profil n'édite pas les informations du cabinet**, il les affiche et renvoie vers la Base de Connaissance. Les rendre éditables aux deux endroits créerait deux sources de vérité pour la même donnée. |
| 2026-07-23 | **Une publication vise PLUSIEURS réseaux** : `network` (singulier) → `networks: []` (≥1). Filtre par intersection — une publication ressort dès qu'un de ses réseaux matche (`some`, plus `includes`). Pré-cochage par format via `DEFAULT_NETWORKS_BY_FORMAT` (table validée client) ; défauts seulement, l'utilisateur ajuste. |
| 2026-07-23 | **Enum réseaux étendu à 7** : + `tiktok`, `threads`, `youtube`. YouTube est sélectionnable partout mais dans aucun set de défauts — pas d'auto-cochage. |
| 2026-07-23 | **`NetworkIcon` : logos officiels SVG MONOCHROMES `currentColor`** — remplace les pastilles monogrammes colorées (décision 2026-07-22 sur les teintes réseau). La différenciation se fait désormais par la FORME du logo, plus par la couleur. Chemins issus de simple-icons (CC0), inline : aucune dépendance ajoutée, compatible stack verrouillée. `NetworkStack` empile ces logos en chips circulaires (flux : haut/droite md ; calendrier : bas/droite sm, plafonné à 3), résumé « +n » au-delà. |
| 2026-07-23 | **Post collaboratif** : `isCollaborative` + `collaboratorIds` sur la publication, invariant « collaboratif ⇒ ≥1 partenaire » porté par un `superRefine` sur l'union (transversal au discriminant `format`). Les partenaires sont un domaine à part (`collaboration.ts`, comptes EXTERNES) — distinct de `account.ts` (équipe interne). Édition de la diffusion réservée à `a-valider`/`programmee`, lecture seule au-delà. `data/publications` devient mutable (`globalThis`) pour persister la diffusion. |
| 2026-07-23 | **Espaces de diffusion multiples** (`workspace` en code, « espace » en UI ; distinct de `account`/« compte » = les utilisateurs). Un compte pilote plusieurs espaces (perso, entreprise…), on bascule sans se reconnecter via le sélecteur en tête de Sidebar. |
| 2026-07-23 | **Scope par espace** : publications (→ calendrier), réseaux connectés (`settings.connections`), fil Échanges (`conversation`), et **comptes collaboratifs** (`collaboration`) — les partenaires sont couplés aux réseaux IG/FB de l'espace, donc scopés comme eux. **Partagé au niveau compte** : Base de Connaissance + complétude, équipe/rôles, notifications (personnelles). Le scoping est IMPLICITE — les fonctions `lib/data/` résolvent l'espace actif via `getActiveWorkspaceId()` et filtrent ; les signatures publiques ne changent pas. Le détail d'une publication charge les partenaires de l'espace DE LA PUBLICATION (`listCollaborativeAccountsForWorkspace(publication.workspaceId)`), robuste aux liens profonds. `getPublicationById` reste NON scopé (id unique) — la RLS Supabase garantira l'isolement inter-cabinets. |
| 2026-07-23 | **Cible Supabase** : l'espace est une **sous-table du compte** ; RLS en cascade `data.workspace_id → workspaces.cabinet_id → membre`. Tous les membres d'un compte voient tous ses espaces (pas de table `workspace_members` au MVP). |
| 2026-07-22 | **La vérification visuelle est obligatoire avant de clore une phase.** `typecheck`/`lint`/`build` sont passés au vert sur trois défauts purement visuels (deux bleus indiscernables, une pastille incohérente, 16 horaires identiques). Capture : Chrome en headless (`--headless --screenshot`), aucune dépendance à installer. |

### Questions ouvertes

1. ~~**Multi-utilisateurs par cabinet**~~ — **tranché** (Phase 6) : deux rôles,
   `titulaire` et `collaborateur`. La section Équipe affiche les membres et leur
   rôle ; l'invitation et le changement de rôle restent à câbler (envoi d'e-mail
   et comptes réels, hors périmètre).
2. ~~**Refus = commentaire obligatoire**~~ — **tranché et implémenté** (Phase 3) :
   le bouton d'envoi de `DecisionPanel` reste désactivé tant que le motif est vide.
3. **Validation réversible** — une publication `programmee` peut être retirée tant
   que `scheduledAt` est dans le futur. À confirmer selon les contraintes Metricool.
   Rien n'est encore câblé : les décisions notifient sans persister.
4. ~~**Fuseau**~~ — **tranché et implémenté** (Phase 3) : tout en `Europe/Paris` via
   `lib/datetime.ts`, stockage ISO 8601 UTC, formatage à l'affichage uniquement.
   Pas de sélecteur de fuseau.
5. ~~**Sur quoi porte le filtre du calendrier ?**~~ — **tranché** : le filtre par
   format est **conservé** sur la grille mensuelle. `FilterBar` doit rester
   identique entre calendrier et flux ; un composant partagé qui masquerait des
   contrôles selon la page cesserait d'être partagé, et l'utilisateur perdrait
   ses repères en passant d'une vue à l'autre.
