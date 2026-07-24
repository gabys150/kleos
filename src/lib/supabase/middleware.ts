import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "@/lib/supabase/types.generated";

/**
 * Rafraîchit la session Supabase à chaque requête et pose la garde de route.
 *
 * Sépare le middleware d'entrée (`src/middleware.ts`, fin) de cette logique
 * (le motif officiel `@supabase/ssr` pour l'App Router) : le token d'accès
 * expire vite, et c'est le middleware — pas les Server Components, qui ne
 * peuvent qu'écrire les cookies dans le vide — qui peut réellement persister le
 * jeton rafraîchi sur la réponse.
 *
 * Chemins accessibles SANS session : `/login`, `/mot-de-passe-oublie` (et son
 * sous-chemin de définition du nouveau mot de passe) et `/auth/callback`
 * (échange du code de réinitialisation). `/login` est en plus interdit à un
 * utilisateur DÉJÀ connecté (redirigé vers le tableau de bord) — mais pas les
 * autres chemins publics : la réinitialisation établit une session de
 * récupération avant que l'utilisateur choisisse son nouveau mot de passe, il
 * ne faut pas l'en chasser à ce moment-là.
 */
const PUBLIC_PATH_PREFIXES = ["/login", "/mot-de-passe-oublie", "/auth/callback"];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // `getUser()`, pas `getSession()` : il revalide le jeton auprès de Supabase
  // au lieu de faire confiance au cookie tel quel — nécessaire pour une vraie
  // garde de route côté serveur.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user && !isPublicPath(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    return NextResponse.redirect(redirectUrl);
  }

  if (user && pathname === "/login") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/tableau-de-bord";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
