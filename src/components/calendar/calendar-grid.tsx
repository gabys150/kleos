import Link from "next/link";

import { PublicationChip } from "@/components/calendar/publication-chip";
import {
  cellKey,
  formatDayNumber,
  isOutsideMonth,
  weekdayHeaders,
  type CalendarView,
} from "@/lib/calendar";
import { parisDayKey } from "@/lib/datetime";
import type { Publication } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

/** Au-delà, la case déborde : on renvoie vers la semaine, plus lisible. */
const MAX_CHIPS_PER_DAY = 3;

type CalendarGridProps = {
  view: CalendarView;
  anchor: Date;
  days: Date[];
  publicationsByDay: Map<string, Publication[]>;
  /** Query string des filtres actifs, préservée par les liens de la grille. */
  baseQuery: string;
};

export function CalendarGrid({
  view,
  anchor,
  days,
  publicationsByDay,
  baseQuery,
}: CalendarGridProps) {
  const todayKey = parisDayKey(new Date());

  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle">
      <div className="grid grid-cols-7 border-b border-border-subtle bg-surface-1">
        {weekdayHeaders().map((label) => (
          <div
            key={label}
            className="px-2 py-2 text-center text-xs font-medium text-text-muted"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = cellKey(day);
          const publications = publicationsByDay.get(key) ?? [];
          const visible = publications.slice(0, MAX_CHIPS_PER_DAY);
          const overflow = publications.length - visible.length;

          const isToday = key === todayKey;
          const dimmed = view === "mois" && isOutsideMonth(day, anchor);

          return (
            <div
              key={key}
              className={cn(
                "flex flex-col gap-1 border-r border-b border-border-subtle p-1.5 last:border-r-0",
                // La vue semaine respire davantage, sans virer au vide : faute
                // de lignes horaires (pas d'horaire sur la grille), une colonne
                // trop haute ne serait que du blanc.
                view === "mois" ? "min-h-[104px]" : "min-h-[240px]",
                dimmed ? "bg-bg-base" : "bg-surface-1",
              )}
            >
              <div className="flex justify-end">
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-xs tabular-nums",
                    isToday && "bg-brand font-medium text-brand-fg",
                    !isToday && dimmed && "text-text-muted/50",
                    !isToday && !dimmed && "text-text-muted",
                  )}
                >
                  {formatDayNumber(day)}
                </span>
              </div>

              {visible.map((publication) => (
                <PublicationChip key={publication.id} publication={publication} />
              ))}

              {overflow > 0 ? (
                <Link
                  href={`/calendrier?${withParams(baseQuery, { vue: "semaine", date: key })}`}
                  className="rounded px-1.5 py-0.5 text-left text-xs text-text-muted transition-colors duration-[--duration-fast] hover:text-text-secondary"
                >
                  +{overflow} autre{overflow > 1 ? "s" : ""}
                </Link>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function withParams(baseQuery: string, extra: Record<string, string>): string {
  const params = new URLSearchParams(baseQuery);
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  return params.toString();
}
