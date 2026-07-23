import { z } from "zod";

/**
 * Espace de diffusion (« espace » en français, `workspace` en code).
 *
 * Un même compte peut piloter plusieurs espaces distincts — typiquement un
 * espace perso et un espace entreprise — chacun avec SES publications, SON
 * calendrier, SES réseaux connectés et SON fil Échanges. On bascule de l'un à
 * l'autre sans se reconnecter.
 *
 * À ne pas confondre avec le COMPTE (`account.ts`) : le compte, ce sont les
 * utilisateurs (titulaire / collaborateur) ; l'espace, c'est un contexte de
 * diffusion à l'intérieur du compte. Ce qui reste partagé par tous les espaces
 * d'un compte : l'équipe, les notifications (personnelles), et la Base de
 * Connaissance (l'identité du cabinet est commune).
 */
export const workspaceKindSchema = z.enum(["perso", "entreprise", "autre"]);

export const workspaceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** Cosmétique : pilote l'icône du sélecteur. */
  kind: workspaceKindSchema,
});
