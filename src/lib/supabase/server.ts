/**
 * Point d'insertion du client Supabase CÔTÉ SERVEUR.
 *
 * Ce fichier ne simule pas une connexion : il lève. C'est délibéré. Un faux
 * client qui renverrait des données plausibles laisserait croire que le
 * câblage existe, et la vraie intégration découvrirait alors tous les
 * décalages d'un coup. Ici, tout appel prématuré échoue bruyamment, à
 * l'endroit exact où le code réel devra s'écrire.
 *
 * Aujourd'hui, les données transitent par `lib/data/`, dont les signatures
 * sont déjà celles qu'aura Supabase : c'est le corps de ces fonctions qui
 * changera, pas leurs appelants.
 */

const NOT_WIRED =
  "Supabase n'est pas câblé (hors périmètre de cette phase). " +
  "Les données passent par lib/data/, qui lit lib/mock/ pour l'instant.";

export function getSupabaseServerClient(): never {
  throw new Error(`getSupabaseServerClient() — ${NOT_WIRED}`);
}
