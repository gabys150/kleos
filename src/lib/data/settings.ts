import { z } from "zod";

import { getActiveWorkspaceId } from "@/lib/data/account";
import {
  networkConnectionSchema,
  notificationPreferencesSchema,
} from "@/lib/schemas/settings";
import type {
  NetworkConnection,
  NotificationPreferences,
} from "@/lib/types/settings";
import { MOCK_NETWORK_CONNECTIONS, MOCK_NOTIFICATIONS } from "@/lib/mock/settings";

/**
 * Paramètres. Deux portées distinctes :
 *
 * - **connexions réseaux** : PAR ESPACE. `getActiveConnections()` ne renvoie
 *   que celles de l'espace courant — un espace a ses propres comptes.
 * - **notifications** : PERSONNELLES (niveau membre), donc hors espace :
 *   changer d'espace ne les modifie pas.
 *
 * État sur `globalThis`, même raison que les autres domaines.
 */

const store = globalThis as typeof globalThis & {
  __noesisConnections?: NetworkConnection[];
  __noesisNotifications?: NotificationPreferences;
};

function connectionsStore(): NetworkConnection[] {
  store.__noesisConnections ??= z
    .array(networkConnectionSchema)
    .parse(MOCK_NETWORK_CONNECTIONS);
  return store.__noesisConnections;
}

function notificationsStore(): NotificationPreferences {
  store.__noesisNotifications ??= notificationPreferencesSchema.parse(MOCK_NOTIFICATIONS);
  return store.__noesisNotifications;
}

/** Connexions réseaux de l'espace actif. */
export async function getActiveConnections(): Promise<NetworkConnection[]> {
  const workspaceId = await getActiveWorkspaceId();
  return connectionsStore().filter((c) => c.workspaceId === workspaceId);
}

export async function getNotifications(): Promise<NotificationPreferences> {
  return notificationsStore();
}

/**
 * Seules les notifications s'écrivent depuis le portail. Les connexions
 * réseaux sont en lecture : leur câblage (Metricool) est hors périmètre, et
 * un bouton qui prétendrait connecter sans rien connecter serait un mensonge
 * d'interface.
 */
export async function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  const next = notificationPreferencesSchema.parse(preferences);
  store.__noesisNotifications = next;
  return next;
}
