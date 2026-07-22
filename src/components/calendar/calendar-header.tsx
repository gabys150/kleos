import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cellKey, formatViewLabel, shiftAnchor, type CalendarView } from "@/lib/calendar";
import { cn } from "@/lib/utils";

const VIEW_LABEL: Record<CalendarView, string> = {
  mois: "Mois",
  semaine: "Semaine",
};

type CalendarHeaderProps = {
  view: CalendarView;
  anchor: Date;
  baseQuery: string;
};

/**
 * Barre de navigation temporelle. Server Component : tout est lien, donc
 * l'état de la vue vit dans l'URL et reste partageable — cohérent avec les
 * filtres, qui y vivent déjà.
 */
export function CalendarHeader({ view, anchor, baseQuery }: CalendarHeaderProps) {
  function href(params: Record<string, string>): string {
    const query = new URLSearchParams(baseQuery);
    for (const [key, value] of Object.entries(params)) query.set(key, value);
    return `/calendrier?${query.toString()}`;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1">
        <Link
          href={href({ vue: view, date: cellKey(shiftAnchor(view, anchor, -1)) })}
          aria-label={view === "mois" ? "Mois précédent" : "Semaine précédente"}
          className="flex size-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-primary"
        >
          <ChevronLeft aria-hidden strokeWidth={1.5} className="size-4" />
        </Link>
        <Link
          href={href({ vue: view, date: cellKey(shiftAnchor(view, anchor, 1)) })}
          aria-label={view === "mois" ? "Mois suivant" : "Semaine suivante"}
          className="flex size-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-primary"
        >
          <ChevronRight aria-hidden strokeWidth={1.5} className="size-4" />
        </Link>

        <Link
          href={href({ vue: view, date: cellKey(new Date()) })}
          className="ml-1 rounded-md border border-border-subtle px-2.5 py-1.5 text-sm text-text-secondary transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-primary"
        >
          Aujourd&apos;hui
        </Link>

        <h2 className="ml-3 text-sm font-medium text-text-primary">
          {formatViewLabel(view, anchor)}
        </h2>
      </div>

      <div
        role="group"
        aria-label="Échelle du calendrier"
        className="flex items-center gap-1 rounded-md border border-border-subtle p-0.5"
      >
        {(["mois", "semaine"] as const).map((candidate) => (
          <Link
            key={candidate}
            href={href({ vue: candidate, date: cellKey(anchor) })}
            aria-current={candidate === view ? "true" : undefined}
            className={cn(
              "rounded px-2.5 py-1 text-xs transition-colors duration-[--duration-fast]",
              candidate === view
                ? "bg-surface-3 text-text-primary"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            {VIEW_LABEL[candidate]}
          </Link>
        ))}
      </div>
    </div>
  );
}
