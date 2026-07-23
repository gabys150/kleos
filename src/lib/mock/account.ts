import { addDays } from "date-fns";

import { parisWallClockToUtc } from "@/lib/datetime";

/**
 * Compte de démonstration — Cabinet Martin.
 *
 * Deux membres, un par rôle : c'est ce qui rend le modèle de permissions
 * observable. Le membre connecté est le titulaire ; basculer
 * `currentMemberId` sur `mbr-02` suffit à voir le portail avec les droits
 * d'un collaborateur.
 */

const today = new Date();

function at(offsetDays: number, hour: number, minute: number): string {
  return parisWallClockToUtc(addDays(today, offsetDays), hour, minute).toISOString();
}

export const MOCK_ACCOUNT = {
  currentMemberId: "mbr-01",
  // Deux espaces de diffusion. Basculer entre eux change publications,
  // calendrier, réseaux connectés et fil Échanges — mais pas l'équipe, les
  // notifications ni la Base de Connaissance (partagées par le compte).
  currentWorkspaceId: "ws-01",
  workspaces: [
    { id: "ws-01", name: "Cabinet Martin", kind: "entreprise" },
    { id: "ws-02", name: "Claire Martin — Perso", kind: "perso" },
  ],
  members: [
    {
      id: "mbr-01",
      fullName: "Claire Martin",
      email: "claire.martin@cabinet-martin.fr",
      role: "titulaire",
      joinedAt: at(-400, 9, 0),
    },
    {
      id: "mbr-02",
      fullName: "Thomas Rey",
      email: "thomas.rey@cabinet-martin.fr",
      role: "collaborateur",
      joinedAt: at(-120, 14, 30),
    },
  ],
};
