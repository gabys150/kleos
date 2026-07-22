import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import type { z } from "zod";

import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { CalendarHeader } from "@/components/calendar/calendar-header";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { buildViewDays, cellKey, parseAnchor, type CalendarView } from "@/lib/calendar";
import { listPublications } from "@/lib/data/publications";
import { parisDayKey } from "@/lib/datetime";
import { networkSchema, publicationFormatSchema } from "@/lib/schemas/publication";
import type { Network, Publication, PublicationFormat } from "@/lib/types/publication";

export const metadata: Metadata = { title: "Calendrier" };

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseList<T extends string>(
  value: string | string[] | undefined,
  schema: z.ZodType<T>,
): T[] {
  const raw = firstValue(value);
  if (!raw) return [];

  return raw.split(",").flatMap((entry) => {
    const result = schema.safeParse(entry);
    return result.success ? [result.data] : [];
  });
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const view: CalendarView = firstValue(params.vue) === "semaine" ? "semaine" : "mois";
  const anchor = parseAnchor(firstValue(params.date));
  const networks = parseList<Network>(params.reseaux, networkSchema);
  const formats = parseList<PublicationFormat>(params.formats, publicationFormatSchema);

  // Le calendrier montre TOUS les statuts : c'est une carte de la stratégie
  // dans le temps, pas une file de travail. Le tri par statut appartient au
  // flux Publications.
  const publications = await listPublications({ networks, formats });

  const days = buildViewDays(view, anchor);
  const publicationsByDay = groupByDayKey(publications);

  const visibleCount = days.reduce(
    (total, day) => total + (publicationsByDay.get(cellKey(day))?.length ?? 0),
    0,
  );

  const baseQuery = new URLSearchParams();
  if (networks.length) baseQuery.set("reseaux", networks.join(","));
  if (formats.length) baseQuery.set("formats", formats.join(","));

  return (
    <PageContainer>
      <PageHeader
        title="Calendrier"
        description="Votre stratégie de publication dans le temps."
      />

      <div className="flex flex-col gap-5">
        <CalendarHeader view={view} anchor={anchor} baseQuery={baseQuery.toString()} />

        {/* FilterBar lit `useSearchParams` : Suspense obligatoire côté appelant. */}
        <Suspense fallback={<div className="h-7" />}>
          <FilterBar />
        </Suspense>

        <CalendarGrid
          view={view}
          anchor={anchor}
          days={days}
          publicationsByDay={publicationsByDay}
          baseQuery={baseQuery.toString()}
        />

        {visibleCount === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Aucune publication sur cette période"
            description={
              networks.length > 0 || formats.length > 0
                ? "Aucun contenu ne correspond aux filtres actifs sur cette période."
                : "Naviguez entre les mois ou revenez à aujourd'hui pour retrouver vos contenus."
            }
          />
        ) : null}
      </div>
    </PageContainer>
  );
}

/**
 * Indexe les publications par jour PARISIEN. La grille, elle, raisonne en
 * dates calendaires : les deux se rejoignent sur la chaîne `YYYY-MM-DD`.
 */
function groupByDayKey(publications: Publication[]): Map<string, Publication[]> {
  const map = new Map<string, Publication[]>();

  for (const publication of publications) {
    const key = parisDayKey(publication.scheduledAt);
    const bucket = map.get(key);
    if (bucket) {
      bucket.push(publication);
    } else {
      map.set(key, [publication]);
    }
  }

  return map;
}
