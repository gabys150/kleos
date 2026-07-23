"use server";

import { revalidatePath } from "next/cache";

import { switchWorkspace } from "@/lib/data/account";

/**
 * Bascule d'espace de diffusion.
 *
 * `revalidatePath("/", "layout")` : le changement d'espace touche presque tout
 * l'écran — flux, calendrier, réseaux, Échanges, et la Sidebar (compteurs +
 * sélecteur). On revalide donc l'ensemble du layout d'un coup. Aucune
 * reconnexion : seule la vue des données scopées change.
 */
export async function switchWorkspaceAction(workspaceId: string) {
  await switchWorkspace(workspaceId);
  revalidatePath("/", "layout");
}
