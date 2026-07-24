import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Point d'arrivée du lien de réinitialisation de mot de passe envoyé par
 * e-mail (voir `requestPasswordResetAction`, `lib/schemas/auth.ts`).
 *
 * Échange le `code` (PKCE) contre une session de RÉCUPÉRATION, puis redirige
 * vers la page de définition du nouveau mot de passe. Un Route Handler — pas
 * un Server Component — parce que lui seul peut écrire les cookies de session
 * en dehors d'une Server Action.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}/mot-de-passe-oublie/nouveau`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
}
