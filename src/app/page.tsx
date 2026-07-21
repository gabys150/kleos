import { redirect } from "next/navigation";

/**
 * La racine n'a pas de contenu propre.
 *
 * Quand l'authentification sera câblée, c'est ici que se fera l'aiguillage
 * session / pas de session ; en attendant, on entre directement dans l'espace
 * applicatif.
 */
export default function RootPage() {
  redirect("/tableau-de-bord");
}
