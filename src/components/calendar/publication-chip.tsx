import Link from "next/link";

import { NetworkIcon } from "@/components/shared/network-icon";
import { STATUS_COLOR, STATUS_LABEL, getPublicationExcerpt } from "@/lib/publications";
import type { Publication } from "@/lib/types/publication";

/**
 * Vignette du calendrier.
 *
 * « Le calendrier est une carte, pas un atelier » : la vignette montre QUI et
 * QUOI (réseau, statut, sujet) — jamais QUAND. Pas d'horaire sur la grille,
 * il vit dans le détail. Un clic route vers la page de décision.
 */
export function PublicationChip({ publication }: { publication: Publication }) {
  const color = STATUS_COLOR[publication.status];

  return (
    <Link
      href={`/publications/${publication.id}`}
      title={`${STATUS_LABEL[publication.status]} · ${getPublicationExcerpt(publication)}`}
      className="flex items-center gap-1.5 rounded border-l-2 bg-surface-2 py-1 pr-1.5 pl-1.5 transition-colors duration-[--duration-fast] hover:bg-surface-3"
      style={{ borderLeftColor: color }}
    >
      <NetworkIcon network={publication.network} className="size-3 rounded-[4px] text-[7px]" />
      <span className="min-w-0 flex-1 truncate text-xs text-text-secondary">
        {getPublicationExcerpt(publication)}
      </span>
    </Link>
  );
}
