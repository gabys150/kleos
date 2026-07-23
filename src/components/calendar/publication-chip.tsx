import Link from "next/link";

import { NetworkStack } from "@/components/shared/network-stack";
import { STATUS_COLOR, STATUS_LABEL, getPublicationExcerpt } from "@/lib/publications";
import type { Publication } from "@/lib/types/publication";

/**
 * Vignette du calendrier.
 *
 * « Le calendrier est une carte, pas un atelier » : la vignette montre QUI et
 * QUOI (réseaux, statut, sujet) — jamais QUAND. Pas d'horaire sur la grille,
 * il vit dans le détail. Un clic route vers la page de décision.
 *
 * Les réseaux sont posés en bas à droite, en pastilles `sm` plafonnées à 3 :
 * dans une case de mois étroite, l'empilement ne doit jamais rogner le sujet.
 */
export function PublicationChip({ publication }: { publication: Publication }) {
  const color = STATUS_COLOR[publication.status];

  return (
    <Link
      href={`/publications/${publication.id}`}
      title={`${STATUS_LABEL[publication.status]} · ${getPublicationExcerpt(publication)}`}
      className="flex flex-col gap-1 rounded border-l-2 bg-surface-2 py-1 pr-1.5 pl-1.5 transition-colors duration-[--duration-fast] hover:bg-surface-3"
      style={{ borderLeftColor: color }}
    >
      <span className="min-w-0 truncate text-xs text-text-secondary">
        {getPublicationExcerpt(publication)}
      </span>
      <NetworkStack
        networks={publication.networks}
        max={3}
        size="sm"
        className="justify-end"
      />
    </Link>
  );
}
