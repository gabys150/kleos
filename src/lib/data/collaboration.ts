import { z } from "zod";

import { getActiveWorkspaceId } from "@/lib/data/account";
import { collaborativeAccountSchema } from "@/lib/schemas/collaboration";
import type { CollaborativeAccount } from "@/lib/types/collaboration";
import { MOCK_COLLABORATIVE_ACCOUNTS } from "@/lib/mock/collaboration";

/**
 * Point de contact unique avec les comptes collaboratifs. PAR ESPACE, comme
 * les réseaux connectés : un partenaire appartient à un espace. En lecture
 * seule pour l'instant — leur gestion suivra le chemin de l'équipe une fois
 * les comptes réels câblés. Validation Zod au chargement.
 */
const accounts: CollaborativeAccount[] = z
  .array(collaborativeAccountSchema)
  .parse(MOCK_COLLABORATIVE_ACCOUNTS);

/** Partenaires d'un espace donné. */
export async function listCollaborativeAccountsForWorkspace(
  workspaceId: string,
): Promise<CollaborativeAccount[]> {
  return accounts.filter((account) => account.workspaceId === workspaceId);
}

/** Partenaires de l'espace ACTIF (pour Profil). */
export async function listCollaborativeAccounts(): Promise<CollaborativeAccount[]> {
  const workspaceId = await getActiveWorkspaceId();
  return listCollaborativeAccountsForWorkspace(workspaceId);
}

/**
 * Résout des identifiants en comptes, dans l'ordre reçu ; ignore l'inconnu.
 * Non scopé : sert à afficher les partenaires déjà attachés à une publication
 * (par id), y compris en lecture seule.
 */
export async function getCollaborativeAccountsByIds(
  ids: readonly string[],
): Promise<CollaborativeAccount[]> {
  return ids.flatMap((id) => {
    const account = accounts.find((entry) => entry.id === id);
    return account ? [account] : [];
  });
}
