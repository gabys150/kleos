import { addDays } from "date-fns";

import { parisWallClockToUtc } from "@/lib/datetime";

/**
 * Paramètres de démonstration.
 *
 * Les trois états de connexion sont représentés — connecté, expiré, non
 * connecté — pour que l'UI ait à traiter chacun d'eux plutôt qu'un cas
 * nominal uniforme.
 */

const today = new Date();

function at(offsetDays: number, hour: number, minute: number): string {
  return parisWallClockToUtc(addDays(today, offsetDays), hour, minute).toISOString();
}

export const MOCK_SETTINGS = {
  connections: [
    {
      network: "linkedin",
      status: "connecte",
      accountLabel: "Cabinet Martin",
      lastSyncedAt: at(0, 6, 15),
    },
    {
      network: "instagram",
      status: "connecte",
      accountLabel: "@cabinetmartin",
      lastSyncedAt: at(0, 6, 15),
    },
    {
      network: "facebook",
      status: "expire",
      accountLabel: "Cabinet Martin",
      lastSyncedAt: at(-9, 6, 15),
    },
    {
      network: "x",
      status: "non-connecte",
      accountLabel: "",
      lastSyncedAt: null,
    },
  ],
  notifications: {
    proposalReady: true,
    scheduledReminder: false,
    teamMessage: true,
    weeklyDigest: false,
  },
};
