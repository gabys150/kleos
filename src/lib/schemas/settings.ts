import { z } from "zod";

import { networkSchema } from "@/lib/schemas/publication";

/**
 * Paramètres : connexions réseaux (PAR ESPACE) et préférences de notification
 * (PERSONNELLES, niveau membre).
 *
 * Les connexions sont DÉCRITES, pas pilotées : le câblage réel de Metricool
 * est hors périmètre du portail. Le client voit l'état de ses comptes ; la
 * connexion elle-même passe par l'équipe Noesis. Prétendre le contraire avec
 * un bouton « Connecter » qui ne connecte rien serait pire que de l'assumer.
 *
 * Chaque espace a ses propres réseaux connectés — d'où le `workspaceId` porté
 * par chaque connexion.
 */

export const connectionStatusSchema = z.enum(["connecte", "expire", "non-connecte"]);

export const networkConnectionSchema = z.object({
  /** Espace propriétaire : les réseaux sont indépendants d'un espace à l'autre. */
  workspaceId: z.string().min(1),
  network: networkSchema,
  status: connectionStatusSchema,
  /** Compte rattaché, tel qu'il apparaît sur le réseau. */
  accountLabel: z.string(),
  /** Dernière synchronisation réussie ; `null` si jamais connecté. */
  lastSyncedAt: z.iso.datetime().nullable(),
});

/**
 * Préférences PERSONNELLES : elles suivent le membre, pas l'espace. Un
 * collaborateur règle donc les siennes sans être titulaire, et elles ne
 * changent pas quand on bascule d'espace.
 */
export const notificationPreferencesSchema = z.object({
  proposalReady: z.boolean(),
  scheduledReminder: z.boolean(),
  teamMessage: z.boolean(),
  weeklyDigest: z.boolean(),
});
