import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le badge de développement se superpose au bas de la Sidebar (« Paramètres »)
  // et fausse les revues de DA. Il n'a aucun effet en production.
  devIndicators: false,
};

export default nextConfig;
