import { X as XIcon } from "lucide-react";

import { NETWORK_LABEL } from "@/lib/publications";
import type { Network } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

const NETWORK_MONOGRAM: Record<Exclude<Network, "x">, string> = {
  linkedin: "in",
  instagram: "IG",
  facebook: "f",
};

/** Usage strictement iconographique — jamais repris ailleurs dans l'UI. */
const NETWORK_COLOR: Record<Network, string> = {
  linkedin: "var(--color-network-linkedin)",
  instagram: "var(--color-network-instagram)",
  facebook: "var(--color-network-facebook)",
  x: "var(--color-network-x)",
};

type NetworkIconProps = {
  network: Network;
  className?: string;
};

/**
 * Pastille de réseau — même taille, même rayon, glyphe blanc pour les quatre.
 *
 * Lucide (la lib d'icônes verrouillée) ne fournit aucun logo LinkedIn,
 * Instagram ou Facebook — seul `X` existe. Ces trois réseaux portent donc un
 * monogramme plutôt qu'un logo officiel, pour ne pas ajouter de dépendance au
 * stack verrouillé ; X, lui, porte son glyphe. Le CONTENANT reste identique
 * dans les quatre cas : c'est ce qui fait lire la série comme un système.
 *
 * Seule exception assumée : X étant noir sur des surfaces déjà sombres, sa
 * pastille reçoit un liseré pour ne pas se fondre dans le fond.
 */
export function NetworkIcon({ network, className }: NetworkIconProps) {
  const isX = network === "x";

  return (
    <span
      role="img"
      aria-label={NETWORK_LABEL[network]}
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] text-[9px] leading-none font-semibold tracking-tighter text-white",
        isX && "border",
        className,
      )}
      style={{
        backgroundColor: NETWORK_COLOR[network],
        ...(isX ? { borderColor: "var(--color-network-x-border)" } : {}),
      }}
    >
      {isX ? (
        <XIcon aria-hidden strokeWidth={2.75} className="size-2.5" />
      ) : (
        NETWORK_MONOGRAM[network]
      )}
    </span>
  );
}
