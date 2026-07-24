import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold text-text-primary">Connexion</h1>
        <p className="text-sm text-text-secondary">
          Accédez à votre espace de supervision.
        </p>
      </div>

      <LoginForm />
    </div>
  );
}
