/**
 * Clés TanStack Query centralisées. Le calendrier et le flux de publications
 * partageront les mêmes données (Phase 3 et Phase 4) : une clé dupliquée
 * inventée séparément dans chaque vue est le bug classique d'une vue qui ne
 * se rafraîchit pas après validation.
 */
export const queryKeys = {
  publications: {
    all: ["publications"] as const,
    detail: (publicationId: string) => ["publications", publicationId] as const,
  },
};
