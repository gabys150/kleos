import { getActiveWorkspaceId } from "@/lib/data/account";
import { collaborativeAccountSchema } from "@/lib/schemas/collaboration";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types.generated";
import type { CollaborativeAccount } from "@/lib/types/collaboration";

/**
 * Point de contact unique avec les comptes collaboratifs. PAR ESPACE, comme les
 * réseaux connectés. Persisté sur Supabase, validé par Zod à la frontière.
 */

type Row = Database["public"]["Tables"]["collaborative_accounts"]["Row"];

function toCollaborativeAccount(row: Row): CollaborativeAccount {
  return collaborativeAccountSchema.parse({
    id: row.id,
    workspaceId: row.workspace_id,
    name: row.name,
    handle: row.handle,
    network: row.network,
  });
}

/** Partenaires d'un espace donné. */
export async function listCollaborativeAccountsForWorkspace(
  workspaceId: string,
): Promise<CollaborativeAccount[]> {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collaborative_accounts")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("id", { ascending: true });
  if (error) throw new Error(`Comptes collaboratifs : ${error.message}`);
  return (data ?? []).map(toCollaborativeAccount);
}

/** Partenaires de l'espace ACTIF (pour Profil). */
export async function listCollaborativeAccounts(): Promise<CollaborativeAccount[]> {
  const workspaceId = await getActiveWorkspaceId();
  return listCollaborativeAccountsForWorkspace(workspaceId);
}

/**
 * Résout des identifiants en comptes, DANS L'ORDRE REÇU ; ignore l'inconnu.
 * Non scopé : sert à afficher les partenaires déjà attachés à une publication.
 */
export async function getCollaborativeAccountsByIds(
  ids: readonly string[],
): Promise<CollaborativeAccount[]> {
  if (ids.length === 0) return [];

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collaborative_accounts")
    .select("*")
    .in("id", [...ids]);
  if (error) throw new Error(`Comptes collaboratifs : ${error.message}`);

  const byId = new Map((data ?? []).map((row) => [row.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [toCollaborativeAccount(row)] : [];
  });
}
