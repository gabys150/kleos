import type { TeamRole } from "@/lib/types/account";

/**
 * Modèle de permissions — deux rôles, et une seule frontière.
 *
 * `titulaire` : accès complet, y compris l'équipe et les connexions réseaux.
 * `collaborateur` : accès standard — il travaille les publications et la Base
 * de Connaissance, mais ne gère ni l'équipe ni les paramètres sensibles.
 *
 * Pas de rôle « conformité » : chez un CGP ou un avocat, le référent
 * conformité est le plus souvent le titulaire. Un troisième rôle serait
 * redondant avec la taille réelle de ces cabinets. Le référent reste un CHAMP
 * de la Base de Connaissance, pas une permission.
 *
 * Ces prédicats sont volontairement nommés par l'INTENTION et non par le
 * rôle : le jour où un rôle s'ajoute, seul ce fichier change, pas les vingt
 * endroits qui les appellent.
 */

export const ROLE_LABEL: Record<TeamRole, string> = {
  titulaire: "Titulaire",
  collaborateur: "Collaborateur",
};

export const ROLE_DESCRIPTION: Record<TeamRole, string> = {
  titulaire: "Accès complet, y compris l'équipe et les connexions réseaux.",
  collaborateur: "Publications et base de connaissance. Pas de gestion d'équipe.",
};

/** Inviter, retirer ou changer le rôle d'un membre. */
export function canManageTeam(role: TeamRole): boolean {
  return role === "titulaire";
}

/**
 * Voir et piloter les connexions aux réseaux. Sensible : ces comptes sont le
 * canal de diffusion du cabinet.
 */
export function canManageConnections(role: TeamRole): boolean {
  return role === "titulaire";
}

/**
 * Les préférences de notification sont PERSONNELLES : tout membre règle les
 * siennes, quel que soit son rôle.
 */
export function canManageOwnNotifications(): boolean {
  return true;
}
