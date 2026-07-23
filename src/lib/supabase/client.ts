/**
 * Point d'insertion du client Supabase CÔTÉ NAVIGATEUR.
 *
 * Encore un placeholder qui LÈVE : aucun code client ne lit Supabase
 * directement pour l'instant (toutes les lectures passent par des Server
 * Components / Server Actions et `lib/supabase/server.ts`). Ce fichier fige
 * l'emplacement du futur client navigateur sans prétendre à une connexion.
 *
 * C'est ici que se brancheront les abonnements temps réel — le fil « Échanges »
 * en priorité, puis le rafraîchissement des publications après validation.
 * Le câblage viendra avec l'authentification (session côté navigateur).
 */

const NOT_WIRED =
  "Le client Supabase navigateur n'est pas câblé (temps réel hors périmètre de " +
  "cette tranche). Les données passent par lib/data/ et lib/supabase/server.ts.";

export function getSupabaseBrowserClient(): never {
  throw new Error(`getSupabaseBrowserClient() — ${NOT_WIRED}`);
}
