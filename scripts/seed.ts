/**
 * Seed idempotent de la base Supabase depuis les fixtures de démonstration.
 *
 * OUTILLAGE : ce script est la SEULE exception au « aucun import de lib/mock/
 * hors lib/data/ » (documentée dans CLAUDE.md). Il transforme `lib/mock/` en
 * données réelles pour que l'application soit VISUELLEMENT identique après la
 * bascule sur la base.
 *
 * Fuseau : les fixtures produisent déjà des instants en UTC ISO via
 * `parisWallClockToUtc` (conversion DST-correcte). Le seed insère ces chaînes
 * telles quelles — aucun offset en dur, aucune reconversion.
 *
 * Jours RELATIFS : les fixtures sont relatives à « aujourd'hui » au moment de
 * l'exécution. Le seed en fige un instantané ; le RELANCER rafraîchit la démo
 * (« Demain »/« Hier » de nouveau justes). Un redémarrage du serveur ne
 * re-seed PAS → un statut validé survit.
 *
 * Deux modes :
 *   - normal      : upsert via @supabase/supabase-js (service_role). `pnpm seed`.
 *   - SEED_EMIT_SQL=1 : imprime le SQL idempotent (upserts) sur stdout, sans
 *     réseau ni clé — utile là où le shell ne peut pas joindre Supabase (on
 *     applique alors le SQL via un autre canal).
 *
 * Idempotent : upsert sur la clé primaire. Ordre respectant les FK et le
 * trigger d'intégrité des collaborateurs (collaborative_accounts avant
 * publications).
 */
import { createClient } from "@supabase/supabase-js";

import { accountSchema } from "@/lib/schemas/account";
import { collaborativeAccountSchema } from "@/lib/schemas/collaboration";
import { conversationSchema } from "@/lib/schemas/conversation";
import { knowledgeBaseSchema } from "@/lib/schemas/knowledge-base";
import { publicationSchema } from "@/lib/schemas/publication";
import {
  networkConnectionSchema,
  notificationPreferencesSchema,
} from "@/lib/schemas/settings";
import type { Database } from "@/lib/supabase/types.generated";
import { MOCK_ACCOUNT } from "@/lib/mock/account";
import { MOCK_COLLABORATIVE_ACCOUNTS } from "@/lib/mock/collaboration";
import { MOCK_CONVERSATION } from "@/lib/mock/conversation";
import { MOCK_KNOWLEDGE_BASE } from "@/lib/mock/knowledge-base";
import { MOCK_PUBLICATIONS } from "@/lib/mock/publications";
import { MOCK_NETWORK_CONNECTIONS, MOCK_NOTIFICATIONS } from "@/lib/mock/settings";
import { z } from "zod";

/** Cabinet racine du jeu de démonstration (conteneur ; hors domaine Zod). */
const CABINET_ID = "cab-01";
const CABINET_NAME = "Cabinet Martin";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Insert"];

type SeedTable<T extends keyof Tables> = {
  table: T;
  pk: string[];
  rows: Row<T>[];
};

/** Construit toutes les lignes (snake_case) à partir des fixtures validées. */
function buildSeed() {
  const account = accountSchema.parse(MOCK_ACCOUNT);
  const publications = z.array(publicationSchema).parse(MOCK_PUBLICATIONS);
  const collaborators = z
    .array(collaborativeAccountSchema)
    .parse(MOCK_COLLABORATIVE_ACCOUNTS);
  const conversation = conversationSchema.parse(MOCK_CONVERSATION);
  const connections = z
    .array(networkConnectionSchema)
    .parse(MOCK_NETWORK_CONNECTIONS);
  const notifications = notificationPreferencesSchema.parse(MOCK_NOTIFICATIONS);
  const knowledgeBase = knowledgeBaseSchema.parse(MOCK_KNOWLEDGE_BASE);

  const cabinets: Row<"cabinets">[] = [{ id: CABINET_ID, name: CABINET_NAME }];

  const workspaces: Row<"workspaces">[] = account.workspaces.map((w) => ({
    id: w.id,
    cabinet_id: CABINET_ID,
    name: w.name,
    kind: w.kind,
  }));

  const members: Row<"members">[] = account.members.map((m) => ({
    id: m.id,
    cabinet_id: CABINET_ID,
    auth_user_id: null,
    full_name: m.fullName,
    email: m.email,
    role: m.role,
    joined_at: m.joinedAt,
    // active_workspace_id est PAR MEMBRE ; on part de l'espace actif du compte.
    active_workspace_id: account.currentWorkspaceId,
  }));

  const collaborative_accounts: Row<"collaborative_accounts">[] =
    collaborators.map((c) => ({
      id: c.id,
      workspace_id: c.workspaceId,
      name: c.name,
      handle: c.handle,
      network: c.network,
    }));

  const publicationRows: Row<"publications">[] = [];
  const publication_comments: Row<"publication_comments">[] = [];

  for (const p of publications) {
    // Forme UNIFORME (toutes les colonnes de format, null par défaut) : les
    // lignes ont toutes les mêmes clés, ce qui convient aux deux sinks (SQL et
    // upsert supabase-js) et satisfait le CHECK par format (champs inapplicables
    // = null).
    const base: Row<"publications"> = {
      id: p.id,
      workspace_id: p.workspaceId,
      networks: p.networks,
      status: p.status,
      format: p.format,
      scheduled_at: p.scheduledAt,
      created_at: p.createdAt,
      is_collaborative: p.isCollaborative,
      collaborator_ids: p.collaboratorIds,
      caption: null,
      media_url: null,
      media_urls: null,
      thumbnail_url: null,
      body: null,
    };

    // Le format pilote les colonnes renseignées (union discriminée).
    switch (p.format) {
      case "image":
        publicationRows.push({ ...base, caption: p.caption, media_url: p.mediaUrl });
        break;
      case "carousel":
        publicationRows.push({ ...base, caption: p.caption, media_urls: p.mediaUrls });
        break;
      case "video":
        publicationRows.push({
          ...base,
          caption: p.caption,
          media_url: p.mediaUrl,
          thumbnail_url: p.thumbnailUrl,
        });
        break;
      case "texte":
        publicationRows.push({ ...base, body: p.body });
        break;
    }

    for (const c of p.comments) {
      publication_comments.push({
        id: c.id,
        publication_id: p.id,
        author: c.author,
        body: c.body,
        created_at: c.createdAt,
      });
    }
  }

  const conversation_messages: Row<"conversation_messages">[] = conversation.map(
    (m) => ({
      id: m.id,
      workspace_id: m.workspaceId,
      author: m.author,
      body: m.body,
      created_at: m.createdAt,
      read_by_client: m.readByClient,
    }),
  );

  const network_connections: Row<"network_connections">[] = connections.map(
    (c) => ({
      workspace_id: c.workspaceId,
      network: c.network,
      status: c.status,
      account_label: c.accountLabel,
      last_synced_at: c.lastSyncedAt,
    }),
  );

  const knowledge_base: Row<"knowledge_base">[] = [
    {
      cabinet_id: CABINET_ID,
      // profession sortie en colonne typée (= discriminant du jsonb compliance).
      profession: knowledgeBase.compliance.profession,
      identity: knowledgeBase.identity,
      positioning: knowledgeBase.positioning,
      audience: knowledgeBase.audience,
      voice: knowledgeBase.voice,
      expertise: knowledgeBase.expertise,
      compliance: knowledgeBase.compliance,
      networks: knowledgeBase.networks,
      assets: knowledgeBase.assets,
      retired_compliance: knowledgeBase.retiredCompliance,
    },
  ];

  // Notifications PAR MEMBRE : on seed chaque membre (le jeu de démo n'en a
  // qu'un ; on l'applique à tous pour que basculer NOESIS_CURRENT_MEMBER_ID
  // laisse l'écran cohérent).
  const notification_preferences: Row<"notification_preferences">[] =
    account.members.map((m) => ({
      member_id: m.id,
      proposal_ready: notifications.proposalReady,
      scheduled_reminder: notifications.scheduledReminder,
      team_message: notifications.teamMessage,
      weekly_digest: notifications.weeklyDigest,
    }));

  // Ordre = FK + trigger collaborateurs (collaborative_accounts avant publications).
  return [
    { table: "cabinets", pk: ["id"], rows: cabinets },
    { table: "workspaces", pk: ["id"], rows: workspaces },
    { table: "members", pk: ["id"], rows: members },
    { table: "collaborative_accounts", pk: ["id"], rows: collaborative_accounts },
    { table: "publications", pk: ["id"], rows: publicationRows },
    { table: "publication_comments", pk: ["id"], rows: publication_comments },
    { table: "conversation_messages", pk: ["id"], rows: conversation_messages },
    { table: "network_connections", pk: ["workspace_id", "network"], rows: network_connections },
    { table: "knowledge_base", pk: ["cabinet_id"], rows: knowledge_base },
    { table: "notification_preferences", pk: ["member_id"], rows: notification_preferences },
  ] satisfies { [K in keyof Tables]: SeedTable<K> }[keyof Tables][];
}

/** Émet du SQL idempotent (upsert via json_populate_recordset). */
function emitSql(seed: ReturnType<typeof buildSeed>): string {
  const chunks: string[] = [
    "-- Seed généré depuis lib/mock/ (SEED_EMIT_SQL=1). Idempotent.",
    "begin;",
  ];

  for (const { table, pk, rows } of seed) {
    if (rows.length === 0) continue;
    const cols = Object.keys(rows[0] as Record<string, unknown>);
    const updates = cols.filter((c) => !pk.includes(c));
    const json = JSON.stringify(rows);
    const setClause =
      updates.length > 0
        ? `\n  do update set ${updates.map((c) => `${c} = excluded.${c}`).join(", ")}`
        : "\n  do nothing";

    chunks.push(
      `insert into public.${table} (${cols.join(", ")})\n` +
        `select ${cols.join(", ")} from json_populate_recordset(null::public.${table}, $seed$${json}$seed$)\n` +
        `on conflict (${pk.join(", ")})${setClause};`,
    );
  }

  chunks.push("commit;");
  return chunks.join("\n\n");
}

/** Upsert réel via supabase-js (service_role). */
async function applyViaClient(seed: ReturnType<typeof buildSeed>): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis " +
        "(voir .env.local). Lancez : node --env-file=.env.local --import tsx scripts/seed.ts",
    );
  }

  const supabase = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const { table, pk, rows } of seed) {
    if (rows.length === 0) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from(table) as any).upsert(rows, {
      onConflict: pk.join(","),
    });
    if (error) {
      throw new Error(`Seed ${table} : ${error.message}`);
    }
    console.log(`✓ ${table} (${rows.length})`);
  }
}

async function main(): Promise<void> {
  const seed = buildSeed();

  if (process.env.SEED_EMIT_SQL === "1") {
    process.stdout.write(emitSql(seed) + "\n");
    return;
  }

  await applyViaClient(seed);
  console.log("Seed terminé.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
