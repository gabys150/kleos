import { addDays } from "date-fns";

import { parisWallClockToUtc } from "@/lib/datetime";

/**
 * Paramètres de démonstration.
 *
 * Les connexions réseaux sont PAR ESPACE (chaque connexion porte son
 * `workspaceId`), et volontairement différentes d'un espace à l'autre — c'est
 * ce qui rend le changement d'espace observable dans Paramètres. Les trois
 * états (connecté / expiré / non connecté) sont représentés. Les notifications,
 * elles, sont personnelles : une seule occurrence, hors espace.
 */

const today = new Date();

function at(offsetDays: number, hour: number, minute: number): string {
  return parisWallClockToUtc(addDays(today, offsetDays), hour, minute).toISOString();
}

export const MOCK_NETWORK_CONNECTIONS = [
  // Espace entreprise (ws-01) : présence B2B affirmée.
  {
    workspaceId: "ws-01",
    network: "linkedin",
    status: "connecte",
    accountLabel: "Cabinet Martin",
    lastSyncedAt: at(0, 6, 15),
  },
  {
    workspaceId: "ws-01",
    network: "instagram",
    status: "connecte",
    accountLabel: "@cabinetmartin",
    lastSyncedAt: at(0, 6, 15),
  },
  {
    workspaceId: "ws-01",
    network: "facebook",
    status: "expire",
    accountLabel: "Cabinet Martin",
    lastSyncedAt: at(-9, 6, 15),
  },
  {
    workspaceId: "ws-01",
    network: "x",
    status: "non-connecte",
    accountLabel: "",
    lastSyncedAt: null,
  },
  // Espace perso (ws-02) : réseaux personnels, un jeu distinct.
  {
    workspaceId: "ws-02",
    network: "instagram",
    status: "connecte",
    accountLabel: "@claire.martin",
    lastSyncedAt: at(0, 7, 30),
  },
  {
    workspaceId: "ws-02",
    network: "tiktok",
    status: "connecte",
    accountLabel: "@claire.cgp",
    lastSyncedAt: at(0, 7, 30),
  },
  {
    workspaceId: "ws-02",
    network: "linkedin",
    status: "non-connecte",
    accountLabel: "",
    lastSyncedAt: null,
  },
];

export const MOCK_NOTIFICATIONS = {
  proposalReady: true,
  scheduledReminder: false,
  teamMessage: true,
  weeklyDigest: false,
};
