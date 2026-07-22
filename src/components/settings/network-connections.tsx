import { NetworkIcon } from "@/components/shared/network-icon";
import { formatParisDayLabel, formatParisTime } from "@/lib/datetime";
import { NETWORK_LABEL } from "@/lib/publications";
import type { ConnectionStatus, NetworkConnection } from "@/lib/types/settings";

/**
 * État des connexions aux réseaux — en LECTURE.
 *
 * Le câblage Metricool est hors périmètre : afficher un bouton « Connecter »
 * qui ne connecte rien serait un mensonge d'interface. On montre donc l'état
 * réel et on dit qui agit — l'équipe Noesis. Un compte expiré est signalé
 * sans dramatiser : c'est une action à demander, pas une faute du client.
 */

const STATUS_META: Record<ConnectionStatus, { label: string; color: string }> = {
  connecte: { label: "Connecté", color: "var(--color-status-scheduled)" },
  expire: { label: "À reconnecter", color: "var(--color-status-pending)" },
  "non-connecte": { label: "Non connecté", color: "var(--color-status-published)" },
};

export function NetworkConnections({
  connections,
}: {
  connections: NetworkConnection[];
}) {
  return (
    <ul className="flex flex-col gap-2">
      {connections.map((connection) => {
        const status = STATUS_META[connection.status];

        return (
          <li
            key={connection.network}
            className="flex flex-wrap items-center gap-3 rounded-md border border-border-subtle bg-surface-2 px-3 py-2.5"
          >
            <NetworkIcon network={connection.network} />

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm text-text-primary">
                {NETWORK_LABEL[connection.network]}
              </span>
              <span className="truncate text-xs text-text-muted">
                {connection.accountLabel || "Aucun compte rattaché"}
                {connection.lastSyncedAt
                  ? ` · synchronisé ${formatParisDayLabel(connection.lastSyncedAt).toLowerCase()} à ${formatParisTime(connection.lastSyncedAt)}`
                  : null}
              </span>
            </div>

            <span
              className="flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs whitespace-nowrap"
              style={{
                color: status.color,
                borderColor: `color-mix(in oklab, ${status.color} 35%, transparent)`,
                backgroundColor: `color-mix(in oklab, ${status.color} 12%, transparent)`,
              }}
            >
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: status.color }}
              />
              {status.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
