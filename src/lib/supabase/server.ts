import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/types.generated";

/**
 * Client Supabase CÔTÉ SERVEUR, lié à la SESSION de l'utilisateur courant.
 *
 * `import "server-only"` en PREMIÈRE ligne : si un composant client importait ce
 * fichier, le build casserait immédiatement.
 *
 * Utilise la clé **publiable/anon**, pas `service_role` : chaque requête part
 * avec le JWT de l'utilisateur connecté (lu dans les cookies), donc la **RLS
 * s'applique réellement** — c'est elle, désormais, la ligne de défense (et non
 * plus un contournement assumé). `lib/data/` reste inchangé dans ses signatures ;
 * seule cette fabrique de client a changé de nature.
 *
 * Motif de l'écriture `try { … } catch { … }` autour de `setAll` : dans un
 * Server Component, les cookies ne peuvent pas être modifiés (Next l'interdit) ;
 * l'exception est silencieusement ignorée parce que le middleware rafraîchit déjà
 * la session à chaque requête. Dans une Server Action ou un Route Handler, en
 * revanche, l'écriture réussit et persiste la session (connexion/déconnexion).
 * C'est le motif officiel `@supabase/ssr` pour l'App Router.
 *
 * Mémoïsé par requête (React `cache`) : plusieurs appels dans le même rendu
 * partagent le même client au lieu d'en recréer un à chaque lecture.
 */
export const getSupabaseServerClient = cache(
  async (): Promise<SupabaseClient<Database>> => {
    const cookieStore = await cookies();

    const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
    const anonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

    return createServerClient<Database>(url, anonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options as CookieOptions);
            }
          } catch {
            // Appelé depuis un Server Component : lecture seule, sans effet.
            // Le middleware s'occupe du rafraîchissement de session.
          }
        },
      },
    });
  },
);

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Variable d'environnement manquante : ${name}. ` +
        "Renseignez .env.local (voir .env.example).",
    );
  }
  return value;
}
