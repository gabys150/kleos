import type { z } from "zod";

import type {
  connectionStatusSchema,
  networkConnectionSchema,
  notificationPreferencesSchema,
  settingsSchema,
} from "@/lib/schemas/settings";

export type ConnectionStatus = z.infer<typeof connectionStatusSchema>;
export type NetworkConnection = z.infer<typeof networkConnectionSchema>;
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
export type Settings = z.infer<typeof settingsSchema>;
