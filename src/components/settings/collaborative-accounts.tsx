import { NetworkIcon } from "@/components/shared/network-icon";
import { NETWORK_LABEL } from "@/lib/publications";
import type { CollaborativeAccount } from "@/lib/types/collaboration";

/**
 * Comptes collaboratifs du cabinet — les partenaires externes proposés lors
 * d'un post collaboratif (case « Post collaboratif » du détail d'une
 * publication).
 *
 * En lecture pour l'instant : l'ajout suppose de valider le compte partenaire
 * côté réseau, ce qui n'est pas câblé. La section le dit plutôt que d'afficher
 * un bouton inerte — même parti pris que l'équipe.
 */
export function CollaborativeAccountsSection({
  accounts,
}: {
  accounts: CollaborativeAccount[];
}) {
  if (accounts.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        Aucun compte collaboratif. Les partenaires avec lesquels vous copubliez
        apparaîtront ici.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {accounts.map((account) => (
        <li
          key={account.id}
          className="flex flex-wrap items-center gap-3 rounded-md border border-border-subtle bg-surface-2 px-3 py-2.5"
        >
          <NetworkIcon network={account.network} className="size-4 text-text-muted" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm text-text-primary">{account.name}</span>
            <span className="truncate text-xs text-text-muted">{account.handle}</span>
          </div>
          <span className="shrink-0 rounded-full border border-border-subtle px-2 py-0.5 text-xs text-text-secondary">
            {NETWORK_LABEL[account.network]}
          </span>
        </li>
      ))}
    </ul>
  );
}
