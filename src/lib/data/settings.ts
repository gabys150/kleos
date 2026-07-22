import { settingsSchema } from "@/lib/schemas/settings";
import type { NotificationPreferences, Settings } from "@/lib/types/settings";
import { MOCK_SETTINGS } from "@/lib/mock/settings";

/**
 * Point de contact unique avec les paramètres. État sur `globalThis`, même
 * raison que les autres domaines.
 */

const store = globalThis as typeof globalThis & { __noesisSettings?: Settings };

function readStore(): Settings {
  store.__noesisSettings ??= settingsSchema.parse(MOCK_SETTINGS);
  return store.__noesisSettings;
}

export async function getSettings(): Promise<Settings> {
  return readStore();
}

/**
 * Seules les notifications s'écrivent depuis le portail. Les connexions
 * réseaux sont en lecture : leur câblage (Metricool) est hors périmètre, et
 * un bouton qui prétendrait connecter sans rien connecter serait un mensonge
 * d'interface.
 */
export async function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<Settings> {
  const next = settingsSchema.parse({
    ...readStore(),
    notifications: preferences,
  });

  store.__noesisSettings = next;
  return next;
}
