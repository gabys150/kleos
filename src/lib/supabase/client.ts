/**
 * Point d'insertion du client Supabase CÔTÉ NAVIGATEUR.
 *
 * Même parti pris que `server.ts` : ce placeholder lève plutôt que de simuler.
 * Il fige l'emplacement du futur client sans prétendre à une connexion.
 *
 * C'est ici que se brancheront les abonnements temps réel — le fil
 * « Échanges » en Phase 6, et le rafraîchissement des publications après
 * validation.
 */

const NOT_WIRED =
  "Supabase n'est pas câblé (hors périmètre de cette phase). " +
  "Les données passent par lib/data/, qui lit lib/mock/ pour l'instant.";

export function getSupabaseBrowserClient(): never {
  throw new Error(`getSupabaseBrowserClient() — ${NOT_WIRED}`);
}
