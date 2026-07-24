import { getActiveWorkspaceId } from "@/lib/data/account";
import { messageSchema } from "@/lib/schemas/conversation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types.generated";
import type { Message } from "@/lib/types/conversation";

/**
 * Point de contact unique avec le fil « Échanges ». Persisté sur Supabase, PAR
 * ESPACE (chaque espace a son propre fil). Cible temps réel (Supabase Realtime)
 * à la tranche suivante — `lib/supabase/client.ts` en fige le point d'insertion.
 */

type Row = Database["public"]["Tables"]["conversation_messages"]["Row"];

function toMessage(row: Row): Message {
  return messageSchema.parse({
    id: row.id,
    workspaceId: row.workspace_id,
    author: row.author,
    body: row.body,
    createdAt: new Date(row.created_at).toISOString(),
    readByClient: row.read_by_client,
  });
}

/** Fil de l'ESPACE ACTIF, du plus ancien au plus récent. */
export async function listMessages(): Promise<Message[]> {
  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("conversation_messages")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Échanges : ${error.message}`);
  return (data ?? []).map(toMessage);
}

/**
 * Messages de l'équipe non lus DANS L'ESPACE ACTIF. Ceux du client ne comptent
 * jamais. Alimente la pastille de la Sidebar (elle suit l'espace courant).
 */
export async function countUnreadMessages(): Promise<number> {
  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();
  const { count, error } = await supabase
    .from("conversation_messages")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", workspaceId)
    .eq("author", "equipe")
    .eq("read_by_client", false);
  if (error) throw new Error(`Non-lus : ${error.message}`);
  return count ?? 0;
}

export async function sendClientMessage(body: string): Promise<Message[]> {
  const trimmed = body.trim();
  if (trimmed.length === 0) return listMessages();

  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from("conversation_messages").insert({
    workspace_id: workspaceId,
    author: "client",
    body: trimmed,
    created_at: new Date().toISOString(),
    // Un message du client est lu par construction (il en est l'auteur).
    read_by_client: true,
  });
  if (error) throw new Error(`Envoi : ${error.message}`);
  return listMessages();
}

/**
 * Ouverture d'Échanges : marque comme lus les messages de L'ESPACE ACTIF. Les
 * autres espaces gardent leurs non-lus — d'où le retour de la pastille en
 * changeant d'espace.
 */
export async function markConversationAsRead(): Promise<Message[]> {
  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("conversation_messages")
    .update({ read_by_client: true })
    .eq("workspace_id", workspaceId)
    .eq("read_by_client", false);
  if (error) throw new Error(`Lecture : ${error.message}`);
  return listMessages();
}
