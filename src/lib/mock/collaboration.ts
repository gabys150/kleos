/**
 * Comptes collaboratifs de démonstration — les partenaires externes, PAR
 * ESPACE. L'espace entreprise (ws-01) et l'espace perso (ws-02) ont des
 * partenaires distincts : c'est ce qui rend le scope observable dans le
 * panneau Diffusion. Tous sont Instagram ou Facebook (le Collab n'existe que
 * là). Les fixtures `pub-04` et `pub-15` (ws-01) référencent `col-01`/`col-02`.
 */
export const MOCK_COLLABORATIVE_ACCOUNTS = [
  // Espace entreprise (ws-01)
  {
    id: "col-01",
    workspaceId: "ws-01",
    name: "Cabinet Durand & Associés",
    handle: "@cabinetdurand",
    network: "instagram",
  },
  {
    id: "col-02",
    workspaceId: "ws-01",
    name: "Fédération des CGP",
    handle: "@federation_cgp",
    network: "facebook",
  },
  // Espace perso (ws-02)
  {
    id: "col-03",
    workspaceId: "ws-02",
    name: "Le Cercle des Épargnants",
    handle: "@cercle_epargnants",
    network: "instagram",
  },
  {
    id: "col-04",
    workspaceId: "ws-02",
    name: "Podcast Patrimoine & Sens",
    handle: "@patrimoineetsens",
    network: "facebook",
  },
];
