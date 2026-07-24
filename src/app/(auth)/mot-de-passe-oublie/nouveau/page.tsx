import type { Metadata } from "next";

import { NewPasswordForm } from "@/components/auth/new-password-form";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

/**
 * Atteinte uniquement via `/auth/callback` après le clic sur le lien reçu par
 * e-mail — le middleware laisse ce chemin accessible même à un utilisateur
 * déjà « authentifié » par la session de récupération que ce lien vient
 * d'établir (voir `lib/supabase/middleware.ts`).
 */
export default function NewPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold text-text-primary">
          Nouveau mot de passe
        </h1>
        <p className="text-sm text-text-secondary">
          Choisissez un nouveau mot de passe pour votre compte.
        </p>
      </div>

      <NewPasswordForm />
    </div>
  );
}
