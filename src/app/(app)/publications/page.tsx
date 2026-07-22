import { Suspense } from "react";
import type { Metadata } from "next";
import { Inbox } from "lucide-react";
import type { z } from "zod";

import { PublicationFeed } from "@/components/publications/publication-feed";
import { StatusTabs } from "@/components/publications/status-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { countPublicationsByStatus, listPublications } from "@/lib/data/publications";
import {
  networkSchema,
  publicationFormatSchema,
  publicationStatusSchema,
} from "@/lib/schemas/publication";
import type { Network, PublicationFormat, PublicationStatus } from "@/lib/types/publication";

export const metadata: Metadata = { title: "Publications" };

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * L'URL est une entrée non fiable : tout paramètre est validé par les schémas
 * Zod du domaine, et les valeurs inconnues sont ignorées plutôt que de faire
 * échouer la page.
 */
function parseList<T extends string>(
  value: string | string[] | undefined,
  schema: z.ZodType<T>,
): T[] {
  const raw = firstValue(value);
  if (!raw) return [];

  return raw
    .split(",")
    .flatMap((entry) => {
      const result = schema.safeParse(entry);
      return result.success ? [result.data] : [];
    });
}

const EMPTY_COPY: Record<PublicationStatus, { title: string; description: string }> = {
  "a-valider": {
    title: "Rien à valider",
    description: "Vous êtes à jour. Les prochains contenus proposés apparaîtront ici.",
  },
  programmee: {
    title: "Aucune publication programmée",
    description: "Les contenus que vous validez sont programmés et listés ici.",
  },
  publiee: {
    title: "Aucune publication en ligne",
    description: "Votre historique de publications se constituera ici.",
  },
  "en-revision": {
    title: "Aucune révision en cours",
    description:
      "Les contenus que vous renvoyez pour révision apparaissent ici, avec votre motif.",
  },
};

export default async function PublicationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const statusResult = publicationStatusSchema.safeParse(firstValue(params.statut));
  const status: PublicationStatus = statusResult.success ? statusResult.data : "a-valider";

  const networks = parseList<Network>(params.reseaux, networkSchema);
  const formats = parseList<PublicationFormat>(params.formats, publicationFormatSchema);

  const [publications, counts] = await Promise.all([
    listPublications({ status, networks, formats }),
    countPublicationsByStatus({ networks, formats }),
  ]);

  // Query string des filtres seuls : les onglets la conservent en changeant
  // de statut, pour ne pas réinitialiser le tri visuel de l'utilisateur.
  const baseQuery = new URLSearchParams();
  if (networks.length) baseQuery.set("reseaux", networks.join(","));
  if (formats.length) baseQuery.set("formats", formats.join(","));

  const empty = EMPTY_COPY[status];

  return (
    <PageContainer>
      <PageHeader
        title="Publications"
        description="Validez ou demandez une révision avant mise en ligne."
      />

      <div className="flex flex-col gap-5">
        <StatusTabs
          activeStatus={status}
          counts={counts}
          baseQuery={baseQuery.toString()}
        />

        {/* FilterBar lit `useSearchParams` : Suspense obligatoire côté appelant. */}
        <Suspense fallback={<div className="h-7" />}>
          <FilterBar />
        </Suspense>

        {publications.length > 0 ? (
          <PublicationFeed publications={publications} />
        ) : (
          <EmptyState
            icon={Inbox}
            title={empty.title}
            description={empty.description}
          />
        )}
      </div>
    </PageContainer>
  );
}
