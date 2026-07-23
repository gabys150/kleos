import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/types.generated";

/**
 * Client Supabase CÔTÉ SERVEUR.
 *
 * `import "server-only"` en PREMIÈRE ligne : si un composant client importait ce
 * fichier (et donc la clé service_role), le build casserait immédiatement.
 *
 * Tant que l'authentification n'est pas câblée, le portail lit et écrit avec la
 * clé **service_role**, qui **contourne la RLS**. La RLS est posée et prouvée
 * par test, mais la ligne de défense active reste `service_role` côté serveur
 * pour cette tranche (cf. CLAUDE.md, dette « service_role »). Aucune session,
 * aucun cookie : `getCurrentMember()` (lib/data/account) fournit l'identité via
 * une couture d'environnement documentée.
 *
 * Ce client n'est utilisé QUE dans `lib/data/` : c'est le corps de ces fonctions
 * qui change, pas leurs signatures ni leurs appelants.
 */

let cached: SupabaseClient<Database> | undefined;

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

export function getSupabaseServerClient(): SupabaseClient<Database> {
  if (cached) return cached;

  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

  cached = createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return cached;
}
