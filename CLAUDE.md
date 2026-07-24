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

*Cette section suffit à comprendre le projet à froid, sans historique de
commits ni conversation. Le « pourquoi » de chaque choix non trivial est dans
le **Journal de décisions** (bas du fichier).*

### État réel du projet

**Front-end terminé, back-end Supabase câblé, authentification câblée.** Les
**14 routes** répondent sur des **données réelles persistées**, derrière une
**vraie session** : les 9 pages sous `(app)` sont en rendu **dynamique**
(données par requête), 4 pages `(auth)` (dont la nouvelle
`/mot-de-passe-oublie/nouveau`) et 1 Route Handler (`/auth/callback`) restent
hors garde ou partiellement publics, et la racine `/` redirige vers
`/tableau-de-bord`. `typecheck`, `lint` et `verify` sont verts au dernier
commit. **La persistance survit à un redémarrage du serveur.**

**La RLS est désormais la ligne de défense ACTIVE**, pas seulement posée et
prouvée : `lib/supabase/server.ts` n'utilise plus `service_role` — un client
`@supabase/ssr` porte le JWT de la session (cookies), donc chaque requête
`lib/data/` passe réellement par la RLS. L'identité du « membre connecté » se
résout via `auth.getUser()` (session) → `members.auth_user_id` — la couture
`NOESIS_CURRENT_MEMBER_ID` a disparu. Le middleware (`src/middleware.ts`,
`lib/supabase/middleware.ts`) rafraîchit la session à chaque requête et garde
les routes `(app)` : sans session → redirection `/login` ; connecté sur
`/login` → redirection `/tableau-de-bord`.

**Prérequis pour lancer l'app** : `NEXT_PUBLIC_SUPABASE_URL` +
`NEXT_PUBLIC_SUPABASE_ANON_KEY` + `NEXT_PUBLIC_SITE_URL` dans `.env.local`
(voir `.env.example`). `SUPABASE_SERVICE_ROLE_KEY` reste nécessaire pour le
seed et les scripts d'administration (**plus pour l'app elle-même**).

**Méthode d'authentification : e-mail + mot de passe**, pas de lien magique ni
d'OTP — les comptes sont créés par l'équipe Noesis (pas d'inscription
publique), un mot de passe n'exige pas de dépendance à la délivrabilité
e-mail pour CHAQUE connexion, seulement pour la réinitialisation (« Journal
de décisions », 2026-07-24).

**Comptes de démonstration** (contournent volontairement la configuration
SMTP de production à ce stade — la réinitialisation par e-mail utilise le
service par défaut de Supabase, non fiable pour un usage répété, donc les
identifiants ci-dessous évitent d'en dépendre pour piloter l'app) :

| Compte | Rôle | Mot de passe |
|---|---|---|
| `claire.martin@cabinet-martin.fr` | titulaire | `NoesisDemo2026!` |
| `thomas.rey@cabinet-martin.fr` | collaborateur | `NoesisDemo2026!` |

Fictifs (cabinet de démonstration déjà public dans `lib/mock/`), documentés
dans `scripts/link-demo-auth-users.ts`. Relancer ce script après un
`pnpm seed` si la base est repartie de zéro : les comptes `auth.users` ne
sont pas recréés par le seed lui-même.

Livré (100 % côté interface) :

- **Phase 0–1** — socle : Next 15 App Router, tokens/DA dark-only, coquille
  authentifiée (Sidebar, Topbar collante, palette ⌘K, transitions de page).
- **Phase 2** — socle de données : schémas Zod, `lib/data/`, composants
  transverses (`StatusBadge`, `NetworkIcon`, `FilterBar`, skeletons, empty states).
- **Phase 3** — Publications : flux par statut groupé par jour, détail
  adaptatif par format (union discriminée), validation / demande de révision,
  commentaire par publication.
- **Phase 4** — Calendrier maison (`date-fns`), vues mois/semaine, filtres
  partagés avec le flux.
- **Phase 5** — Base de Connaissance : 8 modules, champs conditionnels par
  profession, changement de profession réversible (mise de côté / restauration),
  formulaires React Hook Form + `zodResolver`.
- **Phase 6** — Échanges (fil de discussion), Profil, Paramètres, équipe à
  deux rôles.
- **Chantier réseaux multiples** — une publication vise plusieurs réseaux
  (`networks[]`), enum étendu à 7, `NetworkStack` empilé, logos SVG monochromes.
- **Chantier post collaboratif** — Collab natif Instagram/Facebook (un post
  co-attribué à deux comptes) ; comptes partenaires externes.
- **Chantier espaces de diffusion** — un compte pilote plusieurs « espaces »,
  bascule via le sélecteur en tête de Sidebar (voir scope ci-dessous).
- **Chantier base de données Supabase — TERMINÉ ET VALIDÉ.** Schéma SQL dérivé
  des schémas Zod (`supabase/migrations/`), RLS en cascade `workspace →
  cabinet → membre`, RPC transactionnel `decide_publication`, seed idempotent
  (`pnpm seed`). Les 6 domaines de `lib/data/` parlent tous à Supabase ; plus
  aucun état en mémoire. Persistance vérifiée : une décision validée survit à
  un redémarrage complet du serveur.
- **Chantier authentification — TERMINÉ ET VALIDÉ.** Connexion **e-mail + mot
  de passe** (`@supabase/ssr`), session par cookies, garde de route en
  middleware, déconnexion, réinitialisation de mot de passe. La RLS ci-dessus
  est désormais la ligne de défense **active** (plus de `service_role` côté
  application). Deux comptes de démonstration contournent la configuration
  SMTP de production (voir « Prérequis » ci-dessous).

### Carte du code

```
src/app/(app)/…      pages : tableau-de-bord · publications[/[id]] · calendrier ·
                     base-de-connaissance[/[moduleKey]] · echanges · profil · parametres
src/app/(auth)/…     login · mot-de-passe-oublie[/nouveau] (formulaires réels, session Supabase)
src/app/(auth)/actions.ts   signInAction, signOutAction, requestPasswordResetAction, updatePasswordAction
src/app/auth/callback/route.ts   Route Handler : échange le code PKCE de réinitialisation
src/app/(app)/**/actions.ts   Server Actions (écritures) — revalident le layout
src/middleware.ts     point d'entrée Next ; lib/supabase/middleware.ts = rafraîchissement + garde de route
src/lib/schemas/      Zod = SOURCE DE VÉRITÉ (une entité par fichier) ; auth.ts = schémas de formulaire (non domaine)
src/lib/types/        z.infer uniquement (aucun type écrit à la main)
src/lib/data/         SEUL accès données ; parlent à Supabase SOUS LA SESSION (RLS active)
src/lib/mock/         fixtures, lues seulement par lib/data/ ET par scripts/seed.ts (seed)
src/lib/supabase/     server.ts = client par requête lié aux cookies (anon key, server-only) ;
                     middleware.ts = updateSession ; client.ts = placeholder (Realtime, à venir)
src/lib/supabase/types.generated.ts   types de la base (MCP) — NE PAS en dériver un type de domaine
supabase/migrations/  SQL (enums, tables, contraintes, RLS, RPC) appliqué via MCP, mirroré ici
scripts/seed.ts        seed idempotent depuis lib/mock/ (pnpm seed) — exception d'outillage
scripts/link-demo-auth-users.ts   crée/lie les comptes auth.users des membres seedés (API Admin)
src/lib/{datetime,calendar,publications,knowledge-base,account}.ts   logique pure + méta d'affichage
src/components/{shared,publications,calendar,knowledge-base,conversation,settings,layout,auth}/
src/components/ui/    shadcn NON MODIFIÉ
src/styles/tokens.css    SEULE source visuelle
```

### Schéma Zod d'ensemble (entités · enums · relations)

Tout est dans `lib/schemas/`. Enums entre parenthèses.

- **workspace** `{ id, name, kind(perso|entreprise|autre) }` — l'« espace ».
- **account** `{ currentMemberId, members[], workspaces[], currentWorkspaceId }`
  (+ refine : l'espace actif existe). **teamMember** `{ id, fullName, email,
  role(titulaire|collaborateur), joinedAt }`.
- **publication** = union discriminée sur **format**(image|carousel|video|texte),
  enveloppée d'un `superRefine`. Base : `{ id, workspaceId, networks[]≥1,
  status(a-valider|programmee|publiee|en-revision), scheduledAt, createdAt,
  comments[], isCollaborative, collaboratorIds[] }`. Par format : image
  `{caption, mediaUrl}` · carousel `{caption, mediaUrls[]≥2}` · video `{caption,
  mediaUrl, thumbnailUrl}` · texte `{body}`. **network**(linkedin|instagram|
  facebook|x|tiktok|threads|youtube — 7). **comment** `{id, author(client|
  equipe), body, createdAt}`. Invariant collaboratif : `isCollaborative` ⇒
  (instagram ou facebook dans `networks`) ET `collaboratorIds` non vide.
- **collaborativeAccount** `{ id, workspaceId, name, handle,
  network(instagram|facebook) }` — le Collab n'existe que sur IG/FB.
- **message** `{ id, workspaceId, author(client|equipe), body, createdAt,
  readByClient }`.
- **settings** : **networkConnection** `{ workspaceId, network,
  status(connecte|expire|non-connecte), accountLabel, lastSyncedAt|null }` ;
  **notificationPreferences** `{ proposalReady, scheduledReminder, teamMessage,
  weeklyDigest }`.
- **knowledgeBase** `{ identity, positioning, audience, voice, expertise,
  compliance, networks, assets, retiredCompliance }`. **compliance** = union
  discriminée sur **profession**(cgp|avocat|autre) : champs communs (mentions,
  interdits, référent) + champs métier (ORIAS/statuts/asso pour cgp ; barreau/
  spécialisations/RIN pour avocat ; autorité/n° pour autre). **retiredCompliance**
  `{ cgp?, avocat?, autre? }` archive les champs mis de côté au changement de
  profession.

**Relations** : `account` 1—* `workspace` (et pointe l'actif). `workspace` 1—*
`publication` / `networkConnection` / `message` / `collaborativeAccount` (chacun
porte `workspaceId`). `publication.collaboratorIds` → `collaborativeAccount`
(mêmes espace + réseaux IG/FB). `knowledgeBase` = **1 par compte** (partagée,
hors espace). `notificationPreferences` = **par membre**.

### Scope final par domaine (SANS AMBIGUÏTÉ)

| Domaine | Portée | Fonctions `lib/data/` clés |
|---|---|---|
| Publications (→ calendrier) | **par espace** | `listPublications`, `countPublicationsByStatus` (scopées) · `getPublicationById` (NON scopé, id unique) · `updatePublicationDiffusion` · `decidePublication` (RPC) · `addPublicationComment` |
| Réseaux connectés | **par espace** | `getActiveConnections` |
| Échanges | **par espace** | `listMessages`, `countUnreadMessages`, `sendClientMessage`, `markConversationAsRead` |
| Comptes collaboratifs | **par espace** | `listCollaborativeAccounts` (actif) · `listCollaborativeAccountsForWorkspace` (détail) · `getCollaborativeAccountsByIds` (par id) |
| Base de Connaissance (+ complétude) | **compte (partagé)** | `getKnowledgeBase`, `getModuleCompletions`, `getKnowledgeBaseCompletion`, `updateKnowledgeBaseModule`, `updateProfession` |
| Équipe / rôles | **compte** | `getAccount`, `getCurrentMember`, `updateMemberName` |
| Notifications | **membre (perso)** | `getNotifications`, `updateNotificationPreferences` |
| Espaces (méta) | **compte** | `getWorkspaces`, `getActiveWorkspaceId`, `getActiveWorkspace`, `switchWorkspace` |

Le scoping par espace est **implicite** : les fonctions scopées appellent
`getActiveWorkspaceId()` et filtrent. Les signatures publiques ne changent pas —
les appelants ignorent le scope, comme ils ignoreront la RLS Supabase. La
Sidebar (compteurs `pendingPublications`, `unreadMessages`) suit l'espace
actif ; la complétude BC, elle, ne bouge pas (compte).

### Dette connue (à jour)

*Levé par ce chantier* : la persistance Supabase, la persistance des décisions
et du commentaire par publication, **et désormais l'authentification** —
session Supabase, garde de route, RLS **active** (plus de `service_role` côté
lecture/écriture applicative), connexion / déconnexion / réinitialisation de
mot de passe réelles.

1. **Invitation d'équipe** — rôles appliqués mais invitation / changement de
   rôle non câblés. La création de compte pour un nouveau membre est
   aujourd'hui manuelle (`scripts/link-demo-auth-users.ts` sert de modèle :
   `auth.admin.createUser` + liaison `members.auth_user_id`) ; un vrai flow
   d'invitation suppose un e-mail transactionnel et une UI dédiée.
2. **Connexions réseaux (Metricool)** — affichage seul (connecté / à
   reconnecter / non connecté), aucun OAuth ni programmation réelle.
3. **Médias** — cadres placeholder affichant le chemin de l'asset attendu ;
   aucun visuel réel (ils viennent du back-office de génération).
4. **Mobile** — desktop-first assumé, dégradation jusqu'à la tablette non
   vérifiée.
5. **Tests** — aucun test automatisé. Vérification manuelle (MCP Supabase pour
   la base, CDP pour l'écran — y compris le flux connexion/déconnexion
   complet, mené sur un vrai navigateur headless). Les invariants et la RLS
   sont, eux, **testés en base** (transactions annulées).
6. **`error.tsx` par route** — absent.
7. **Temps réel** — `lib/supabase/client.ts` (navigateur) reste un placeholder
   qui lève ; les Server Components rafraîchissent via `revalidatePath` +
   `router.refresh`. La session navigateur existe désormais (cookies) ; il
   reste à câbler un client Supabase navigateur pour le fil Échanges.
8. **E-mail transactionnel** — la réinitialisation de mot de passe utilise le
   service e-mail par défaut de Supabase (suffisant en dev/démo, limites de
   débit). Un SMTP dédié est un prérequis avant production réelle.
9. **`SUPABASE_SERVICE_ROLE_KEY` reste nécessaire** pour `pnpm seed` et
   `scripts/link-demo-auth-users.ts` (API Admin) — outillage uniquement,
   l'application elle-même ne la lit plus.

### Supabase / RLS multi-espace — RÉALISÉ

L'**espace est une sous-table du compte** ; RLS en **cascade** (migrations dans
`supabase/migrations/`, mirrorées dans le dépôt ; appliquées via MCP) :

```
cabinets (= account)
 ├── members                 (titulaire/collaborateur)         ← niveau compte
 ├── knowledge_base          (1 par cabinet)                   ← niveau compte (partagé)
 ├── notification_preferences(1 par membre)                    ← niveau membre
 └── workspaces              (belongs_to cabinet)
      ├── publications           (workspace_id FK)             ← par espace
      │    └── publication_comments (publication_id FK)        ← via la publication
      ├── network_connections    (workspace_id FK)             ← par espace
      ├── conversation_messages  (workspace_id FK)             ← par espace
      └── collaborative_accounts (workspace_id FK)             ← par espace
```

RLS des tables par espace : `workspace_id IN (SELECT private.user_workspace_ids())`.
Un membre ne voit que les espaces de son cabinet. **Tous les membres d'un compte
voient tous ses espaces** — pas de table `workspace_members` au MVP.

**Anti-récursion** : les helpers d'autorisation (`private.user_cabinet_ids`,
`user_workspace_ids`, `current_member_id`, `current_is_titulaire`) sont
`SECURITY DEFINER` dans un schéma `private` non exposé à PostgREST ; étant
*definer* (owner BYPASSRLS), ils court-circuitent la RLS des tables interrogées,
donc une policy de `members` qui lit `members` ne boucle pas.

**Prouvé** : test d'isolement inter-cabinets (JWT simulé, `set local role
authenticated` + `request.jwt.claims`, transaction annulée) — le cabinet A ne
voit ni ne modifie les données de B. Advisor sécurité : 0 lint.

**Active depuis le câblage de l'authentification** : `lib/supabase/server.ts`
utilise la clé anon + les cookies de session (plus `service_role`), donc
chaque requête `lib/data/` porte le JWT réel de l'utilisateur — cette RLS
n'est plus seulement prouvée en isolation, elle protège réellement l'app.

**Détails de schéma** : PK en `text` (Zod = string ; IDs fixtures conservés,
seed 1:1) ; `networks[]` et `collaborator_ids[]` en **colonnes tableau** (ordre
préservé, filtre intersection `&&`, invariant collaboratif = CHECK même-ligne,
diffusion = UPDATE atomique) ; union discriminée sur `format` encodée par un
CHECK ; `profession` en colonne + dans le jsonb `compliance`, coférentes par
CHECK ; schéma `ops` créé **vide** (réservé back-office) + accroches nullables
`source_idea_ref` / `generation_metadata` sur `publications`.

### Périmètre d'écriture & invariants

- **Ne jamais modifier `components/ui/`** : code shadcn non modifié, réinstallable
  et `shadcn diff`-able. Nos composants vivent ailleurs (`shared/`, etc.).
- **Aucune valeur hexadécimale hors `styles/tokens.css`** — seule source visuelle.
- **Aucun `import` de `lib/mock/` hors `lib/data/`** — sinon la bascule Supabase
  cesse d'être triviale.
- **Aucun type de domaine écrit à la main** : Zod dans `lib/schemas/`, `z.infer`
  dans `lib/types/`.
- **`lib/supabase/server.ts` = client lié à la session (clé anon + cookies),
  `import "server-only"` en 1re ligne** : jamais importé depuis un composant
  client (le build casserait). RLS active — aucune lecture/écriture
  applicative ne contourne plus la sécurité en base. `client.ts` (navigateur)
  reste un placeholder qui lève (Realtime à venir).
- **Types de la base ≠ types de domaine** : `types.generated.ts` ne sert qu'à
  typer le client Supabase *dans* `lib/data/`. Le domaine reste Zod + `z.infer`.
- **~~État serveur mutable → `globalThis`~~** — **résolu par la persistance
  Supabase** : plus aucun état mutable en mémoire. (L'entrée du Journal reste :
  elle explique la forme historique du code.)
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
8. **Piloter un menu Radix (`DropdownMenu`…) via CDP exige une séquence
   pointerdown/mousedown/pointerup/mouseup/click**, pas un `element.click()`
   seul — Radix écoute `pointerdown` pour ouvrir, un clic synthétique nu ne
   déclenche rien (le menu reste fermé, silencieusement, sans erreur).
   Diagnostiqué en inspectant `data-state`/`aria-expanded` du trigger après un
   `.click()` resté à `closed`/`false`.
9. **Un test CDP qui réutilise le même profil Chrome hérite des cookies du run
   précédent.** Un « échec » de connexion peut être un succès du run d'avant
   (session déjà active → `/login` redirige ailleurs, les champs du formulaire
   n'existent plus). → `Network.clearBrowserCookies` en début de script.
10. **Un test qui attend une navigation ne doit pas accepter l'URL de départ
    comme condition de succès** — sinon il « réussit » instantanément, avant
    même que la redirection attendue ait eu lieu.

### Vérification visuelle (obligatoire avant de clore une tranche)

`typecheck`/`lint`/`verify` sont passés au vert sur des défauts purement
visuels, sur un enregistrement qui n'écrivait rien, ET sur un formulaire de
connexion qui semblait fonctionner sans qu'aucune Server Action ne soit
réellement invoquée. **Piloter l'app est non négociable** — y compris les
flows avec redirection et session (connexion/déconnexion), qu'un simple
`curl` ne peut pas exercer (Server Actions, cookies HttpOnly). Capture sans
dépendance : Chrome headless (`--headless=new --remote-debugging-port=…`,
port dédié pour ne jamais piloter une instance Chrome existante) ; pilotage :
DevTools Protocol via le WebSocket natif de Node (scripts dans le scratchpad
de session).

### Protocole de reprise

**Ordre de lecture pour une session à froid** (rien d'autre n'est nécessaire) :

1. **Ce bloc handoff** — état, carte du code, schéma Zod, scope par domaine,
   dette, cible Supabase.
2. **Le reste de ce fichier** : Stack verrouillée · Design tokens · Conventions ·
   Règles UX non négociables · **Journal de décisions** (le « pourquoi » de
   chaque choix non trivial, en bas).
3. **`lib/schemas/`** — la source de vérité des données ; les types en dérivent.
4. **`lib/data/`** — le seul accès aux données ; ces signatures sont déjà
   celles qu'aura Supabase. C'est là qu'on branchera le back.
5. La page / le composant que tu touches (`src/app/(app)/…`, `src/components/…`).

**Démarrage :**

1. `git status` (doit être propre) ; `pnpm install` si besoin.
2. **Renseigner `.env.local`** (voir `.env.example`) : `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` ; `SUPABASE_SERVICE_ROLE_KEY`
   pour le seed/outillage. `pnpm seed` si la base est vide, puis
   `node --env-file=.env.local --import tsx scripts/link-demo-auth-users.ts`
   pour lier les comptes de démo (voir identifiants ci-dessus).
3. `pnpm dev`, puis `Cmd+Alt+P` pour l'aperçu (ou Chrome headless — cf.
   « Vérification visuelle ») — se connecter d'abord via `/login`.
4. `pnpm typecheck && pnpm lint && pnpm verify` pour confirmer le point de départ.

**Prochain grand chantier = l'intégration Metricool et les webhooks n8n.**
Supabase et l'authentification sont clos ; ce qui reste est la connexion aux
systèmes externes qui alimentent réellement le portail en contenu et en
diffusion. Deux fils, déjà préparés par les chantiers précédents mais non
câblés :

- **Metricool (OAuth + diffusion réelle)** — `network_connections` est
  aujourd'hui un **affichage lecture seule** (connecté / à reconnecter / non
  connecté) ; le bouton « Connecter » n'existe pas volontairement (mentir sur
  une connexion serait pire que l'assumer, cf. Journal 2026-07-22). Câbler
  Metricool = un flow OAuth par réseau, l'écriture réelle du statut de
  connexion, et la programmation effective d'une publication `programmee`.
- **Webhooks n8n (back-office de génération)** — le schéma `ops` existe déjà,
  **vide et réservé** (`supabase/migrations/20260723232750_03_ops_schema.sql`),
  et `public.publications` porte déjà deux accroches nullables pour ça :
  `source_idea_ref` et `generation_metadata` (jsonb). n8n écrira directement
  dans `public.publications` — **hors Zod**, d'où les invariants encodés EN
  BASE (CHECK par format, `networks ≥ 1`, invariant collaboratif) et le
  `.parse()` systématique à la lecture dans `lib/data/publications.ts` :
  une ligne mal formée doit échouer à la frontière, pas trois composants plus
  loin. Câbler ce chantier = définir le contrat du webhook entrant (quelle
  route, quelle authentification — probablement une clé de service dédiée,
  pas `service_role`), et la façon dont n8n obtient l'espace/cabinet cible.

Prompt d'amorçage suggéré :

> « Câble l'intégration Metricool et les webhooks n8n. Pour Metricool : ajoute
> le flow OAuth par réseau (`network_connections`), fais passer le statut de
> `non-connecte` à `connecte` réellement, et branche la programmation d'une
> publication `programmee` sur l'API Metricool. Pour n8n : conçois le contrat
> du webhook entrant qui écrit dans `public.publications` (schéma `ops`
> toujours vide et réservé — n8n ne doit rien créer dans `public` directement,
> passer par une fonction/RPC qui revalide), utilise `source_idea_ref` et
> `generation_metadata` pour la traçabilité, et vérifie que les invariants déjà
> encodés en base (CHECK, trigger collaborateurs) rejettent bien une charge
> malformée. N'oublie pas `lib/supabase/client.ts` (navigateur), toujours un
> placeholder : le temps réel sur Échanges reste un chantier séparé, à ne pas
> mélanger à celui-ci. `typecheck`/`lint`/`verify` verts avant de conclure. »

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
- Le **câblage réel de l'API Metricool** (connexions réseaux affichées, non
  pilotées). Supabase et l'authentification sont câblés (voir handoff).
  `lib/supabase/client.ts` (navigateur) reste un placeholder qui lève — le
  temps réel n'est pas encore branché.
- Le **polish mobile** (desktop-first, dégradation propre jusqu'à la tablette).
- La **sur-animation**.

*(État détaillé de ce qui reste à faire : voir « Dette connue » dans le bloc
handoff en haut.)*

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
| 2026-07-22 | ~~**Icônes de réseaux : monogrammes, pas logos.**~~ *(REMPLACÉ le 2026-07-23 par les logos SVG monochromes — voir plus bas.)* Historique : faute de logos dans Lucide, les réseaux portaient une pastille monogramme (`in`, `IG`, `f`) ; X son glyphe. |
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
| 2026-07-24 | **Back-end Supabase — schéma dérivé de Zod, `public` = projection exacte du contrat front.** Une table par entité Zod ; `ops` (back-office) n'ira jamais dans `public`. Migrations via MCP, mirrorées dans `supabase/migrations/`. |
| 2026-07-24 | **PK en `text`, pas `uuid`.** Zod dit `z.string().min(1)`, pas `z.uuid()` ; garder les IDs fixtures (`pub-01`…) rend le seed 1:1 et les URLs stables. `DEFAULT gen_random_uuid()::text` pour les insertions externes. `auth_user_id uuid` séparé, nullable, sans FK tant que l'auth n'est pas câblée. |
| 2026-07-24 | **`networks[]` et `collaborator_ids[]` en COLONNES TABLEAU** (pas de tables de jointure). L'invariant collaboratif redevient un `CHECK` même-ligne, le filtre par intersection un `&&` natif (index GIN), et la mise à jour de diffusion une écriture d'UNE ligne (atomique, sans RPC). Intégrité référentielle des collaborateurs par trigger léger (FK déclaratif impossible sur une colonne tableau). Fidèle au contrat Zod (ordre préservé). |
| 2026-07-24 | **Invariants encodés EN BASE, pas seulement en Zod** — union discriminée par `format` (CHECK), `networks ≥ 1`, invariant collaboratif, cohérence `profession`. Motif : des automatisations externes (n8n) écriront en direct, sans passer par Zod ; la base doit rejeter une ligne mal formée. Chaque lecture `lib/data/` repasse néanmoins par `.parse()` (la base est une entrée non fiable). |
| 2026-07-24 | **`author_kind` : un seul enum Postgres pour commentaires ET messages** (`client`\|`equipe`, membres identiques). Une paire d'enums identiques serait du bruit ; le mapping vers les deux enums Zod est trivial. |
| 2026-07-24 | **`profession` en colonne typée + dans le jsonb `compliance`**, tenues cohérentes par `CHECK ((compliance->>'profession') = profession)`. Satisfait « discriminant structurel en colonne » sans casser l'union discriminée Zod (qui exige `profession` dans `compliance`). BC = 1 ligne jsonb par cabinet (lue/écrite en bloc par module, jamais requêtée champ par champ). |
| 2026-07-24 | **`active_workspace_id` sur `members`, pas sur `cabinets`.** Le `currentWorkspaceId` de Zod est en réalité une préférence PAR MEMBRE : deux membres d'un cabinet consultent des espaces différents sans collision. Seul écart assumé au schéma Zod ; aucune signature `lib/data/` ne change. |
| 2026-07-24 | **RLS anti-récursion : helpers `SECURITY DEFINER` en schéma `private`** (non exposé PostgREST). Owner BYPASSRLS ⇒ court-circuitent la RLS des tables interrogées ; une policy de `members` qui lit `members` ne boucle pas. Prouvé par test d'isolement inter-cabinets (JWT simulé, transaction annulée). |
| 2026-07-24 | **Le portail tourne en `service_role` côté serveur** tant que l'auth n'est pas câblée : il contourne la RLS, qui est posée + prouvée mais pas encore la défense active. Identité du membre courant = couture unique `NOESIS_CURRENT_MEMBER_ID` (env, lue dans `getCurrentMember()`), destinée à être remplacée par la session sans changer les signatures. `lib/supabase/server.ts` porte `import "server-only"`. |
| 2026-07-24 | **RPC transactionnel `decide_publication`** : « Demander une révision » change le statut ET insère le commentaire du motif — seul cas d'écriture multi-tables (en deux appels supabase-js = deux transactions, risque d'un statut sans motif). Tout le reste est mono-ligne, donc atomique nativement (conséquence des colonnes tableau). |
| 2026-07-24 | **Décision + commentaire câblés (fork validé).** `DecisionPanel` et `CommentComposer` n'écrivaient rien (toast) ; ils appellent désormais des Server Actions (`decidePublicationAction`, `addCommentAction`). Seuls composants modifiés du chantier — exigé par le test-preuve « une validation survit au redémarrage » et la dette « persistance des décisions ». |
| 2026-07-24 | **Layout `(app)` en `force-dynamic`.** Depuis Supabase, chaque page dépend de données par requête ; les prérendre les figerait. Corollaire : `next build` n'appelle plus la base au build (les routes `(app)` ne sont plus prérendues), donc le build n'exige pas la clé service_role — seul le rendu la requiert. |
| 2026-07-24 | **Seed idempotent tooling** : `scripts/seed.ts` importe `lib/mock/` — **seule exception** au « pas d'import de lib/mock hors lib/data ». Les fixtures sont déjà en UTC ISO (`parisWallClockToUtc`) → insérées telles quelles, aucun offset en dur. Jours relatifs figés à l'exécution ; relancer rafraîchit la démo, un redémarrage ne re-seed pas (d'où la survie d'un statut validé). Mode `SEED_EMIT_SQL=1` pour appliquer sans accès réseau au shell. |
| 2026-07-24 | **Authentification : email + mot de passe** (pas de magic link/OTP). Cabinets peu nombreux, usage récurrent, comptes créés par l'équipe Noesis (pas d'inscription publique) — un mot de passe n'exige pas de dépendance à la délivrabilité e-mail pour CHAQUE connexion, seulement pour la réinitialisation. `@supabase/ssr` (`createServerClient`, cookies via `next/headers`), pas `@supabase/auth-helpers-nextjs` (obsolète). |
| 2026-07-24 | **`lib/supabase/server.ts` bascule de `service_role` à la clé anon + cookies de session.** C'est LE changement qui rend la RLS active : avant, le client contournait toujours la RLS ; après, chaque requête porte le JWT réel de l'utilisateur. Mémoïsé par requête (React `cache`), pattern officiel `@supabase/ssr` (try/catch autour de `setAll` : no-op silencieux depuis un Server Component, écriture réelle depuis une Server Action/Route Handler). Toutes les fonctions `lib/data/` sont passées à `await getSupabaseServerClient()` (changement mécanique, `cookies()` étant asynchrone en Next 15). |
| 2026-07-24 | **Identité = `auth.getUser()` → `members.auth_user_id`**, la couture `NOESIS_CURRENT_MEMBER_ID` disparaît entièrement (plus de repli silencieux sur un membre par défaut — sans session, `getCurrentMember()` lève). |
| 2026-07-24 | **Garde de route en middleware, pas en layout.** Un layout Server Component ne peut pas rediriger AVANT que la page ne commence à se rendre côté client de façon fiable pour toutes les routes ; le middleware intercepte la requête avant tout rendu. `getUser()` (revalide auprès de Supabase), jamais `getSession()` (ferait confiance au cookie sans le revalider) — c'est la garde, pas un simple affichage. |
| 2026-07-24 | **`/mot-de-passe-oublie` et `/auth/callback` restent accessibles même à un utilisateur « authentifié »** (seul `/login` exact force la redirection vers le tableau de bord). Nécessaire : le clic sur le lien de réinitialisation établit une session de RÉCUPÉRATION avant que l'utilisateur choisisse son nouveau mot de passe — le chasser de `/mot-de-passe-oublie/nouveau` à ce moment casserait le flow. |
| 2026-07-24 | **Comptes de démonstration créés via l'API Admin Supabase** (`auth.admin.createUser`), pas par `INSERT` direct dans `auth.users` (fragile, non supporté — hachage du mot de passe, table `identities`). Mot de passe documenté en clair (`scripts/link-demo-auth-users.ts`) : cabinet entièrement fictif déjà public dans les fixtures, pas un secret de production. |
| 2026-07-24 | **`SUPABASE_SERVICE_ROLE_KEY` reclassée outillage.** Elle reste nécessaire pour `pnpm seed` et la liaison des comptes de démo (API Admin, qui exige des privilèges que la RLS ne peut pas accorder), mais l'application elle-même ne la lit plus — seule la clé anon + la session comptent désormais pour `lib/data/`. |

### Questions ouvertes

1. ~~**Multi-utilisateurs par cabinet**~~ — **tranché** (Phase 6) : deux rôles,
   `titulaire` et `collaborateur`. La section Équipe affiche les membres et leur
   rôle ; l'invitation et le changement de rôle restent à câbler (envoi d'e-mail
   et comptes réels — la création de compte elle-même est désormais possible,
   voir `scripts/link-demo-auth-users.ts`, mais aucune UI ni e-mail transactionnel).
2. ~~**Refus = commentaire obligatoire**~~ — **tranché et implémenté** (Phase 3) :
   le bouton d'envoi de `DecisionPanel` reste désactivé tant que le motif est vide.
3. **Validation réversible** — les décisions sont désormais **persistées** (RPC
   `decide_publication` : a-valider → programmee / en-revision). Reste ouvert :
   *défaire* une publication `programmee` tant que `scheduledAt` est dans le futur
   (retour à `a-valider`). À confirmer selon les contraintes Metricool ; non câblé.
4. ~~**Fuseau**~~ — **tranché et implémenté** (Phase 3) : tout en `Europe/Paris` via
   `lib/datetime.ts`, stockage ISO 8601 UTC, formatage à l'affichage uniquement.
   Pas de sélecteur de fuseau.
5. ~~**Sur quoi porte le filtre du calendrier ?**~~ — **tranché** : le filtre par
   format est **conservé** sur la grille mensuelle. `FilterBar` doit rester
   identique entre calendrier et flux ; un composant partagé qui masquerait des
   contrôles selon la page cesserait d'être partagé, et l'utilisateur perdrait
   ses repères en passant d'une vue à l'autre.
6. **Renommage du service en « Kleos »** — l'authentification est câblée, ce
   renommage peut désormais être planifié en une passe dédiée (nom du projet
   Supabase, `package.json`, metadata, copy, documentation). Toujours pas fait
   : mêler un rename global à un diff fonctionnel rendrait les deux illisibles.
