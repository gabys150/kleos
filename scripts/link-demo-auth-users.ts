/**
 * Crée (ou retrouve) un compte `auth.users` pour chaque membre de démonstration
 * (`lib/mock/account.ts`) et le lie via `members.auth_user_id`. Idempotent :
 * relancer le script ne duplique rien (email déjà existant → réutilisé).
 *
 * OUTILLAGE — utilise l'API Admin de Supabase Auth (`service_role`), la seule
 * façon correcte de créer des utilisateurs par programme (un `INSERT` direct
 * dans `auth.users` est fragile et non supporté : hachage du mot de passe,
 * table `identities`, etc.).
 *
 * Mot de passe de DÉMONSTRATION, pour un cabinet entièrement fictif déjà
 * public dans les fixtures (`lib/mock/account.ts`) : ce n'est pas un secret de
 * production. Documenté dans CLAUDE.md pour piloter l'app en local.
 */
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/types.generated";

const DEMO_PASSWORD = "NoesisDemo2026!";

const DEMO_MEMBERS = [
  { memberId: "mbr-01", email: "claire.martin@cabinet-martin.fr" },
  { memberId: "mbr-02", email: "thomas.rey@cabinet-martin.fr" },
] as const;

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis " +
        "(voir .env.local). Lancez : node --env-file=.env.local --import tsx scripts/link-demo-auth-users.ts",
    );
  }

  const supabase = createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const { memberId, email } of DEMO_MEMBERS) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email,
      password: DEMO_PASSWORD,
      email_confirm: true,
    });

    let authUserId: string;

    if (createError) {
      // Déjà existant (idempotence) : on le retrouve par e-mail plutôt que
      // d'échouer.
      if (createError.code !== "email_exists") throw createError;

      const { data: list, error: listError } = await supabase.auth.admin.listUsers();
      if (listError) throw listError;
      const existing = list.users.find((u) => u.email === email);
      if (!existing) throw new Error(`Utilisateur introuvable après conflit : ${email}`);
      authUserId = existing.id;
      console.log(`= ${email} — compte auth déjà existant (${authUserId})`);
    } else {
      authUserId = created.user.id;
      console.log(`✓ ${email} — compte auth créé (${authUserId})`);
    }

    const { error: linkError } = await supabase
      .from("members")
      .update({ auth_user_id: authUserId })
      .eq("id", memberId);
    if (linkError) throw new Error(`Liaison ${memberId} : ${linkError.message}`);
    console.log(`  → lié à members.id=${memberId}`);
  }

  console.log(`\nMot de passe de démonstration : ${DEMO_PASSWORD}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
