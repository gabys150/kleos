import { AppShell } from "@/components/layout/app-shell";

/**
 * Rendu DYNAMIQUE pour toute la coquille authentifiée. Depuis la bascule sur
 * Supabase, chaque page dépend de données par requête (membre courant, espace
 * actif, publications, base de connaissance) qui changent à chaque écriture :
 * les figer à la compilation (prerender statique) donnerait un instantané mort.
 * `force-dynamic` sur le layout cascade à toutes les routes (app). Corollaire
 * utile : `next build` ne prérende plus ces pages, donc n'appelle pas la base au
 * build. Les pages (auth) et la racine, elles, restent statiques.
 */
export const dynamic = "force-dynamic";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
