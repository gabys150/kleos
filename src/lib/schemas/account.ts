import { z } from "zod";

import { workspaceSchema } from "@/lib/schemas/workspace";

/**
 * Compte et équipe du cabinet.
 *
 * **Deux rôles, pas trois.** `titulaire` (accès complet) et `collaborateur`
 * (accès standard : ni gestion d'équipe, ni paramètres sensibles). Pas de
 * rôle « conformité » séparé : dans la cible CGP / avocats, le référent
 * conformité est le plus souvent le titulaire lui-même, et un troisième rôle
 * serait redondant avec la taille réelle des cabinets. Le référent conformité
 * reste donc un CHAMP de la Base de Connaissance
 * (`compliance.complianceContact`), pas une permission.
 */

export const teamRoleSchema = z.enum(["titulaire", "collaborateur"]);

export const teamMemberSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().min(1),
  email: z.email(),
  role: teamRoleSchema,
  joinedAt: z.iso.datetime(),
});

export const accountSchema = z
  .object({
    /** Membre connecté — c'est son rôle qui ouvre ou ferme les sections. */
    currentMemberId: z.string().min(1),
    members: z.array(teamMemberSchema).min(1),
    /** Espaces de diffusion du compte (au moins un). */
    workspaces: z.array(workspaceSchema).min(1),
    /** Espace actif — celui dont on voit publications, calendrier, réseaux… */
    currentWorkspaceId: z.string().min(1),
  })
  .refine(
    (account) => account.workspaces.some((w) => w.id === account.currentWorkspaceId),
    { path: ["currentWorkspaceId"], message: "L'espace actif doit exister." },
  );
