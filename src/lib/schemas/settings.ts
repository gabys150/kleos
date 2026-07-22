import { z } from "zod";

import { networkSchema } from "@/lib/schemas/publication";

/**
 * Paramètres du cabinet : connexions réseaux et préférences de notification.
 *
 * Les connexions sont DÉCRITES, pas pilotées : le câblage réel de Metricool
 * est hors périmètre du portail. Le client voit l'état de ses comptes ; la
 * connexion elle-même passe par l'équipe Noesis. Prétendre le contraire avec
 * un bouton « Connecter » qui ne connecte rien serait pire que de l'assumer.
 */

export const connectionStatusSchema = z.enum(["connecte", "expire", "non-connecte"]);

export const networkConnectionSchema = z.object({
  network: networkSchema,
  status: connectionStatusSchema,
  /** Compte rattaché, tel qu'il apparaît sur le réseau. */
  accountLabel: z.string(),
  /** Dernière synchronisation réussie ; `null` si jamais connecté. */
  lastSyncedAt: z.iso.datetime().nullable(),
});

/**
 * Préférences PERSONNELLES : elles suivent le membre, pas le cabinet. Un
 * collaborateur règle donc les siennes sans être titulaire.
 */
export const notificationPreferencesSchema = z.object({
  proposalReady: z.boolean(),
  scheduledReminder: z.boolean(),
  teamMessage: z.boolean(),
  weeklyDigest: z.boolean(),
});

export const settingsSchema = z.object({
  connections: z.array(networkConnectionSchema),
  notifications: notificationPreferencesSchema,
});
