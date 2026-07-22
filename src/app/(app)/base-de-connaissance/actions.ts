"use server";

import { revalidatePath } from "next/cache";

import {
  updateKnowledgeBaseModule,
  updateProfession,
} from "@/lib/data/knowledge-base";
import {
  knowledgeBaseModuleKeySchema,
  professionSchema,
} from "@/lib/schemas/knowledge-base";

/**
 * Écritures de la Base de Connaissance.
 *
 * Les entrées sont revalidées ici : une Server Action est une frontière
 * réseau, le typage TypeScript de l'appelant n'y survit pas.
 *
 * `revalidatePath("/", "layout")` est nécessaire en plus de la page : la
 * complétude s'affiche AUSSI dans la Sidebar, rendue par le layout. Sans
 * cette seconde invalidation, la page se met à jour et la Sidebar reste sur
 * l'ancienne valeur — deux chiffres contradictoires à l'écran.
 */

export async function saveModuleAction(rawKey: string, values: unknown) {
  const key = knowledgeBaseModuleKeySchema.parse(rawKey);
  await updateKnowledgeBaseModule(key, values);

  revalidatePath("/base-de-connaissance");
  revalidatePath("/", "layout");
}

export async function changeProfessionAction(rawTarget: string) {
  const target = professionSchema.parse(rawTarget);
  await updateProfession(target);

  revalidatePath("/base-de-connaissance");
  revalidatePath("/profil");
  revalidatePath("/", "layout");
}
