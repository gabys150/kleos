import { z } from "zod";

import { collaborativeAccountSchema } from "@/lib/schemas/collaboration";
import type { CollaborativeAccount } from "@/lib/types/collaboration";
import { MOCK_COLLABORATIVE_ACCOUNTS } from "@/lib/mock/collaboration";

/**
 * Point de contact unique avec les comptes collaboratifs. En lecture seule
 * pour l'instant — leur gestion (ajout/retrait) suivra le même chemin que
 * l'équipe, une fois les comptes réels câblés. Validation Zod au chargement,
 * comme les autres domaines.
 */
const accounts: CollaborativeAccount[] = z
  .array(collaborativeAccountSchema)
  .parse(MOCK_COLLABORATIVE_ACCOUNTS);

export async function listCollaborativeAccounts(): Promise<CollaborativeAccount[]> {
  return accounts;
}

/** Résout des identifiants en comptes, dans l'ordre reçu ; ignore l'inconnu. */
export async function getCollaborativeAccountsByIds(
  ids: readonly string[],
): Promise<CollaborativeAccount[]> {
  return ids.flatMap((id) => {
    const account = accounts.find((entry) => entry.id === id);
    return account ? [account] : [];
  });
}
