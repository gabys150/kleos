"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { updatePublicationDiffusion } from "@/lib/data/publications";
import { networkSchema } from "@/lib/schemas/publication";

/**
 * Écriture de la diffusion d'une publication (réseaux + post collaboratif).
 *
 * Une Server Action est une frontière réseau : les entrées sont revalidées ici
 * par Zod, le typage de l'appelant n'y survivant pas. La cohérence fine (post
 * collaboratif ⇒ ≥1 partenaire) est de nouveau vérifiée par le schéma complet
 * dans `updatePublicationDiffusion`.
 */
const diffusionInputSchema = z.object({
  networks: z.array(networkSchema).min(1),
  isCollaborative: z.boolean(),
  collaboratorIds: z.array(z.string()),
});

export async function saveDiffusionAction(publicationId: string, raw: unknown) {
  const diffusion = diffusionInputSchema.parse(raw);
  await updatePublicationDiffusion(publicationId, diffusion);

  revalidatePath(`/publications/${publicationId}`);
  revalidatePath("/publications");
  revalidatePath("/calendrier");
}
