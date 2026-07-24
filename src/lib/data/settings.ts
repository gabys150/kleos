import { getActiveWorkspaceId } from "@/lib/data/account";
import { getCurrentMember } from "@/lib/data/account";
import {
  networkConnectionSchema,
  notificationPreferencesSchema,
} from "@/lib/schemas/settings";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types.generated";
import type {
  NetworkConnection,
  NotificationPreferences,
} from "@/lib/types/settings";

/**
 * Paramètres. Deux portées distinctes :
 * - connexions réseaux : PAR ESPACE (`getActiveConnections`).
 * - notifications : PERSONNELLES (niveau membre), hors espace.
 * Persisté sur Supabase, validé par Zod à la frontière.
 */

type ConnectionRow = Database["public"]["Tables"]["network_connections"]["Row"];
type NotificationRow =
  Database["public"]["Tables"]["notification_preferences"]["Row"];

function toConnection(row: ConnectionRow): NetworkConnection {
  return networkConnectionSchema.parse({
    workspaceId: row.workspace_id,
    network: row.network,
    status: row.status,
    accountLabel: row.account_label,
    lastSyncedAt: row.last_synced_at
      ? new Date(row.last_synced_at).toISOString()
      : null,
  });
}

function toNotificationPreferences(row: NotificationRow): NotificationPreferences {
  return notificationPreferencesSchema.parse({
    proposalReady: row.proposal_ready,
    scheduledReminder: row.scheduled_reminder,
    teamMessage: row.team_message,
    weeklyDigest: row.weekly_digest,
  });
}

const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  proposalReady: false,
  scheduledReminder: false,
  teamMessage: false,
  weeklyDigest: false,
};

/** Connexions réseaux de l'espace actif. */
export async function getActiveConnections(): Promise<NetworkConnection[]> {
  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("network_connections")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("network", { ascending: true });
  if (error) throw new Error(`Connexions : ${error.message}`);
  return (data ?? []).map(toConnection);
}

export async function getNotifications(): Promise<NotificationPreferences> {
  const member = await getCurrentMember();
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("notification_preferences")
    .select("*")
    .eq("member_id", member.id)
    .maybeSingle();
  if (error) throw new Error(`Notifications : ${error.message}`);
  // Un membre sans ligne de préférences = tout désactivé (défaut sûr).
  return data ? toNotificationPreferences(data) : DEFAULT_NOTIFICATIONS;
}

/**
 * Seules les notifications s'écrivent depuis le portail (PAR MEMBRE). Les
 * connexions réseaux sont en lecture : leur câblage (Metricool) est hors
 * périmètre.
 */
export async function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  const next = notificationPreferencesSchema.parse(preferences);
  const member = await getCurrentMember();
  const supabase = await getSupabaseServerClient();

  const { error } = await supabase.from("notification_preferences").upsert({
    member_id: member.id,
    proposal_ready: next.proposalReady,
    scheduled_reminder: next.scheduledReminder,
    team_message: next.teamMessage,
    weekly_digest: next.weeklyDigest,
  });
  if (error) throw new Error(`Notifications : ${error.message}`);
  return next;
}
