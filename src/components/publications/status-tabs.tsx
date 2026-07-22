import Link from "next/link";

import { PUBLICATION_STATUSES, STATUS_TAB_LABEL } from "@/lib/publications";
import type { PublicationStatus } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

type StatusTabsProps = {
  activeStatus: PublicationStatus;
  counts: Record<PublicationStatus, number>;
  /** Query string des autres filtres, préservée d'un onglet à l'autre. */
  baseQuery: string;
};

/**
 * Navigation par STATUT — l'axe de navigation du produit (règle UX non
 * négociable ; le format, lui, n'est qu'un filtre).
 *
 * Server Component : de simples liens. Pas d'indicateur animé ici, à la
 * différence de la Sidebar — sur une barre d'onglets, un soulignement franc
 * se lit mieux qu'un glissement, et cela évite d'embarquer du JS pour une
 * navigation qui n'en demande pas.
 */
export function StatusTabs({ activeStatus, counts, baseQuery }: StatusTabsProps) {
  return (
    <nav
      aria-label="Filtrer par statut"
      className="flex items-center gap-1 border-b border-border-subtle"
    >
      {PUBLICATION_STATUSES.map((status) => {
        const active = status === activeStatus;
        const query = new URLSearchParams(baseQuery);
        query.set("statut", status);

        return (
          <Link
            key={status}
            href={`/publications?${query.toString()}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm whitespace-nowrap transition-colors duration-[--duration-fast]",
              active
                ? "border-brand text-text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary",
            )}
          >
            {STATUS_TAB_LABEL[status]}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-xs tabular-nums transition-colors duration-[--duration-fast]",
                active
                  ? "bg-surface-3 text-text-primary"
                  : "bg-surface-2 text-text-muted",
              )}
            >
              {counts[status]}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
