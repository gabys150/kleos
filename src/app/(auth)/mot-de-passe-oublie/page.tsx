import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold text-text-primary">
          Mot de passe oublié
        </h1>
        <p className="text-sm text-text-secondary">
          Nous vous enverrons un lien de réinitialisation.
        </p>
      </div>

      <ForgotPasswordForm />

      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors duration-[--duration-fast] hover:text-text-primary"
      >
        <ArrowLeft aria-hidden strokeWidth={1.5} className="size-3.5" />
        Retour à la connexion
      </Link>
    </div>
  );
}
