/**
 * Données de la coquille applicative (compteurs de navigation).
 *
 * Signature déjà conforme à ce qu'appellera Supabase : fonction async typée.
 * Aujourd'hui elle renvoie des valeurs de démonstration ; en Phase 2 le corps
 * lira les fixtures, puis demain la base. Les appelants ne changeront pas.
 */

export type ShellSummary = {
  /** Publications en attente de décision du client. */
  pendingPublications: number;
  /** Messages non lus dans le fil « Échanges ». */
  unreadMessages: number;
  /** Complétude de la Base de Connaissance, en pourcentage (0–100). */
  knowledgeBaseCompletion: number;
};

// PLACEHOLDER PHASE 1 — remplacé par une lecture des fixtures en Phase 2.
const PLACEHOLDER: ShellSummary = {
  pendingPublications: 4,
  unreadMessages: 2,
  knowledgeBaseCompletion: 72,
};

export async function getShellSummary(): Promise<ShellSummary> {
  return PLACEHOLDER;
}
