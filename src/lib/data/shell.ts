import { countUnreadMessages } from "@/lib/data/conversation";
import { getKnowledgeBaseCompletion } from "@/lib/data/knowledge-base";
import { countPublicationsByStatus } from "@/lib/data/publications";

/**
 * Données de la coquille applicative (compteurs de navigation).
 *
 * Les trois compteurs sont désormais CALCULÉS : publications (Phase 2),
 * complétude de la Base de Connaissance (Phase 5) et messages non lus
 * (Phase 6). Plus aucune valeur de démonstration en dur ici.
 */

export type ShellSummary = {
  /** Publications en attente de décision du client. */
  pendingPublications: number;
  /** Messages non lus dans le fil « Échanges ». */
  unreadMessages: number;
  /** Complétude de la Base de Connaissance, en pourcentage (0–100). */
  knowledgeBaseCompletion: number;
};

export async function getShellSummary(): Promise<ShellSummary> {
  const [counts, knowledgeBaseCompletion, unreadMessages] = await Promise.all([
    countPublicationsByStatus(),
    getKnowledgeBaseCompletion(),
    countUnreadMessages(),
  ]);

  return {
    pendingPublications: counts["a-valider"],
    unreadMessages,
    knowledgeBaseCompletion,
  };
}
