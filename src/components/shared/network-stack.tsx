import { NetworkIcon } from "@/components/shared/network-icon";
import { NETWORK_LABEL } from "@/lib/publications";
import type { Network } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

/**
 * Réseaux d'une publication, en pastilles empilées.
 *
 * Une publication se diffuse sur plusieurs réseaux : on les montre en chips
 * circulaires qui se chevauchent (comme des avatars empilés), plafonnés à
 * `max` puis résumés par « +n ». Le liseré de chaque chip la détache de sa
 * voisine sous le chevauchement. Les logos sont monochromes (`currentColor`,
 * cf. `NetworkIcon`) ; la lisibilité vient de la forme, pas de la couleur.
 *
 * Deux tailles : `md` pour les cartes du flux, `sm` pour les cases denses du
 * calendrier où l'empilement ne doit pas gêner titre et heure.
 */
type NetworkStackProps = {
  networks: readonly Network[];
  /** Réseaux visibles avant le « +n ». Défaut : 5. */
  max?: number;
  size?: "sm" | "md";
  className?: string;
};

const CHIP_SIZE = {
  sm: "size-4 -ml-1 first:ml-0",
  md: "size-5 -ml-1.5 first:ml-0",
} as const;

const GLYPH_SIZE = {
  sm: "size-2",
  md: "size-2.5",
} as const;

export function NetworkStack({
  networks,
  max = 5,
  size = "md",
  className,
}: NetworkStackProps) {
  const visible = networks.slice(0, max);
  const overflow = networks.length - visible.length;

  const label = networks.map((network) => NETWORK_LABEL[network]).join(", ");

  return (
    <span
      className={cn("flex items-center", className)}
      role="img"
      aria-label={`Réseaux : ${label}`}
    >
      {visible.map((network) => (
        <span
          key={network}
          className={cn(
            "flex items-center justify-center rounded-full border border-border-subtle bg-surface-2 text-text-secondary",
            CHIP_SIZE[size],
          )}
        >
          {/* décoratif : le libellé global de la pile porte déjà l'info. */}
          <NetworkIcon network={network} className={GLYPH_SIZE[size]} decorative />
        </span>
      ))}

      {overflow > 0 ? (
        <span
          aria-hidden
          className={cn(
            "flex items-center justify-center rounded-full border border-border-subtle bg-surface-3 tabular-nums text-text-muted",
            CHIP_SIZE[size],
            size === "sm" ? "text-[8px]" : "text-[9px]",
          )}
        >
          +{overflow}
        </span>
      ) : null}
    </span>
  );
}
