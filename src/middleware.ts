import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

/**
 * Exclut les assets statiques (chunks, images, favicon) : le middleware n'a
 * rien à faire dessus, et les exécuter dessus coûterait une requête Supabase
 * par asset pour rien.
 */
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
