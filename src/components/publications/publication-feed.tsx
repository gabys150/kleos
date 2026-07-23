import Link from "next/link";
import { ChevronRight, MessageSquare } from "lucide-react";

import { NetworkStack } from "@/components/shared/network-stack";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatParisDayLabel, formatParisTime, parisDayKey } from "@/lib/datetime";
import { FORMAT_META, getPublicationExcerpt } from "@/lib/publications";
import type { Publication } from "@/lib/types/publication";

/**
 * Niveau 1 de la divulgation progressive : le flux.
 *
 * Volontairement minimal — réseau, format, heure, statut — et strictement
 * sans formulaire. Toute décision se prend au Niveau 2, la page de détail,
 * vers laquelle chaque ligne route.
 */

type DayGroup = {
  key: string;
  publications: Publication[];
};

/**
 * Groupe les publications par jour (en heure de Paris). La liste arrive déjà
 * triée par `lib/data` : un groupement des éléments consécutifs préserve donc
 * le sens du tri, croissant comme décroissant.
 */
function groupByDay(publications: Publication[]): DayGroup[] {
  const groups: DayGroup[] = [];

  for (const publication of publications) {
    const key = parisDayKey(publication.scheduledAt);
    const current = groups.at(-1);

    if (current && current.key === key) {
      current.publications.push(publication);
    } else {
      groups.push({ key, publications: [publication] });
    }
  }

  return groups;
}

export function PublicationFeed({ publications }: { publications: Publication[] }) {
  const groups = groupByDay(publications);

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const first = group.publications[0];
        if (!first) return null;

        return (
          <section key={group.key} className="flex flex-col gap-2">
            <h3 className="text-xs font-medium tracking-wide text-text-muted uppercase">
              {formatParisDayLabel(first.scheduledAt)}
            </h3>

            <ul className="flex flex-col gap-2">
              {group.publications.map((publication) => (
                <li key={publication.id}>
                  <PublicationRow publication={publication} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function PublicationRow({ publication }: { publication: Publication }) {
  const { label: formatLabel, icon: FormatIcon } = FORMAT_META[publication.format];
  const commentCount = publication.comments.length;

  return (
    <Link
      href={`/publications/${publication.id}`}
      className="group flex items-center gap-3 rounded-md border border-border-subtle bg-surface-1 px-4 py-3 transition-colors duration-[--duration-fast] hover:border-border-strong hover:bg-surface-2"
    >
      <FormatIcon
        role="img"
        aria-label={formatLabel}
        strokeWidth={1.5}
        className="size-4 shrink-0 text-text-muted"
      />

      <span className="min-w-0 flex-1 truncate text-sm text-text-secondary transition-colors duration-[--duration-fast] group-hover:text-text-primary">
        {getPublicationExcerpt(publication)}
      </span>

      <NetworkStack networks={publication.networks} className="shrink-0" />

      {commentCount > 0 ? (
        <span
          className="flex shrink-0 items-center gap-1 text-xs text-text-muted"
          aria-label={`${commentCount} commentaire${commentCount > 1 ? "s" : ""}`}
        >
          <MessageSquare aria-hidden strokeWidth={1.5} className="size-3.5" />
          {commentCount}
        </span>
      ) : null}

      <time
        dateTime={publication.scheduledAt}
        className="shrink-0 text-xs tabular-nums text-text-muted"
      >
        {formatParisTime(publication.scheduledAt)}
      </time>

      <StatusBadge status={publication.status} />

      <ChevronRight
        aria-hidden
        strokeWidth={1.5}
        className="size-4 shrink-0 text-text-muted transition-colors duration-[--duration-fast] group-hover:text-text-secondary"
      />
    </Link>
  );
}
