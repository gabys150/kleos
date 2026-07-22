import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le badge de développement se superpose au bas de la Sidebar (« Paramètres »)
  // et fausse les revues de DA. Il n'a aucun effet en production.
  devIndicators: false,

  // `next build` et `next dev` partagent `.next/` par défaut : lancer un build
  // de vérification pendant que l'aperçu tourne écrase les chunks du serveur de
  // développement, qui se met alors à renvoyer des 500 (`Cannot find module
  // ./vendor-chunks/...`). `pnpm verify` isole donc son build dans `.next-verify`.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
};

export default nextConfig;
