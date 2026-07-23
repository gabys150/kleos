"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  addPublicationComment,
  decidePublication,
  updatePublicationDiffusion,
} from "@/lib/data/publications";
import { networkSchema } from "@/lib/schemas/publication";

/**
 * Écritures des publications. Une Server Action est une frontière réseau : les
 * entrées sont revalidées ici par Zod, le typage de l'appelant n'y survivant pas.
 * Les invariants fins sont re-vérifiés par la base (CHECK, trigger, RPC).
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

/**
 * Décision client. « Valider » programme la publication ; « Demander une
 * révision » exige un motif (revérifié ici ET côté base) et l'attache en
 * commentaire. `revalidatePath("/", "layout")` en plus : la pastille « à valider »
 * de la Sidebar suit le compte des publications en attente.
 */
const decisionInputSchema = z
  .object({
    decision: z.enum(["valider", "revision"]),
    reason: z.string().optional(),
  })
  .refine(
    (input) => input.decision !== "revision" || (input.reason?.trim().length ?? 0) > 0,
    { path: ["reason"], message: "Un motif est obligatoire pour demander une révision." },
  );

export async function decidePublicationAction(
  publicationId: string,
  decision: "valider" | "revision",
  reason?: string,
) {
  const input = decisionInputSchema.parse({ decision, reason });
  await decidePublication(publicationId, input.decision, input.reason);

  revalidatePath(`/publications/${publicationId}`);
  revalidatePath("/publications");
  revalidatePath("/calendrier");
  revalidatePath("/", "layout");
}

/** Commentaire par publication (distinct de la décision). Motif non vide. */
const commentInputSchema = z.string().trim().min(1);

export async function addCommentAction(publicationId: string, body: string) {
  const trimmed = commentInputSchema.parse(body);
  await addPublicationComment(publicationId, trimmed);

  revalidatePath(`/publications/${publicationId}`);
}
