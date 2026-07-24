"use server";

import { redirect } from "next/navigation";

import {
  newPasswordSchema,
  requestPasswordResetSchema,
  signInSchema,
} from "@/lib/schemas/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Écritures de l'espace non authentifié : connexion, déconnexion, demande de
 * réinitialisation, nouveau mot de passe.
 *
 * Une Server Action est une frontière réseau : les entrées sont revalidées ici
 * par les mêmes schémas Zod que le formulaire client. `redirect()` doit rester
 * HORS d'un try/catch — Next l'implémente en lançant une exception interne
 * (`NEXT_REDIRECT`) qu'un `catch` générique avalerait, empêchant la redirection.
 */

export type AuthActionResult = { error: string } | { success: true };

export async function signInAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Adresse e-mail ou mot de passe invalide." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: "Identifiants incorrects." };
  }

  redirect("/tableau-de-bord");
}

export async function signOutAction(): Promise<never> {
  const supabase = await getSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}

/**
 * Envoie le lien de réinitialisation. Toujours un succès générique côté UI —
 * révéler qu'une adresse n'existe pas en base serait une fuite d'énumération
 * de comptes.
 */
export async function requestPasswordResetAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = requestPasswordResetSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Adresse e-mail invalide." };
  }

  const supabase = await getSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${requireSiteUrl()}/auth/callback`,
  });

  return { success: true };
}

/**
 * Définit le nouveau mot de passe. N'est appelable qu'avec une session de
 * récupération active (établie par `/auth/callback` après le clic sur le lien
 * reçu par e-mail) — sans session, `updateUser` échoue côté Supabase.
 */
export async function updatePasswordAction(raw: unknown): Promise<AuthActionResult> {
  const parsed = newPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Le mot de passe doit contenir au moins 8 caractères." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { error: "Impossible de mettre à jour le mot de passe. Redemandez un lien." };
  }

  redirect("/tableau-de-bord");
}

function requireSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  if (!url) {
    throw new Error(
      "Variable d'environnement manquante : NEXT_PUBLIC_SITE_URL (voir .env.example).",
    );
  }
  return url;
}
