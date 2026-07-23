import { z } from "zod";

import { networkSchema } from "@/lib/schemas/publication";

/**
 * Comptes collaboratifs — les partenaires EXTERNES avec lesquels le cabinet
 * peut copublier (co-auteur d'un post).
 *
 * Distinct de `account.ts`, qui décrit l'équipe INTERNE (titulaire /
 * collaborateur, des utilisateurs du portail). Ici ce sont des comptes tiers,
 * chez un réseau donné, jamais des utilisateurs de Noesis. D'où un domaine à
 * part plutôt qu'un rôle supplémentaire.
 */
export const collaborativeAccountSchema = z.object({
  id: z.string().min(1),
  /** Nom affiché du partenaire — « Cabinet Durand », « Ordre des CGP »… */
  name: z.string().min(1),
  /** Identifiant sur le réseau, avec son arobase éventuelle. */
  handle: z.string().min(1),
  network: networkSchema,
});
