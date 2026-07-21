import Link from "next/link";
import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = { title: "Connexion" };

/**
 * Écran de connexion — statique en Phase 1.
 *
 * Aucune authentification n'est câblée : le bouton mène au tableau de bord.
 * Supabase Auth prendra la suite, le formulaire est déjà à sa forme finale.
 */
export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold text-text-primary">Connexion</h1>
        <p className="text-sm text-text-secondary">
          Accédez à votre espace de supervision.
        </p>
      </div>

      <form className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="vous@cabinet.fr"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="password">Mot de passe</Label>
            <Link
              href="/mot-de-passe-oublie"
              className="text-xs text-text-muted transition-colors duration-[--duration-fast] hover:text-text-secondary"
            >
              Oublié ?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
          />
        </div>

        <Button asChild className="w-full">
          <Link href="/tableau-de-bord">Se connecter</Link>
        </Button>
      </form>
    </div>
  );
}
