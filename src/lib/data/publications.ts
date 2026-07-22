import { z } from "zod";

import { publicationSchema } from "@/lib/schemas/publication";
import type {
  Network,
  Publication,
  PublicationFormat,
  PublicationStatus,
} from "@/lib/types/publication";
import { MOCK_PUBLICATIONS } from "@/lib/mock/publications";

/**
 * Point de contact unique avec les données de publication. Signatures déjà
 * conformes à ce qu'appellera Supabase (filtres passés en paramètres, pas
 * appliqués par l'appelant) ; aujourd'hui le corps lit les fixtures et les
 * valide via le schéma Zod, comme le ferait une vraie lecture réseau.
 * Aucun composant ne doit importer `lib/mock/` directement.
 */

const publications: Publication[] = z.array(publicationSchema).parse(MOCK_PUBLICATIONS);

export type PublicationFilters = {
  status?: PublicationStatus;
  /** Vide ou absent = tous les réseaux (un filtre vide ne masque rien). */
  networks?: readonly Network[];
  formats?: readonly PublicationFormat[];
};

function matches(publication: Publication, filters: PublicationFilters): boolean {
  if (filters.status && publication.status !== filters.status) return false;
  if (filters.networks?.length && !filters.networks.includes(publication.network)) {
    return false;
  }
  if (filters.formats?.length && !filters.formats.includes(publication.format)) {
    return false;
  }
  return true;
}

/**
 * Les publiées sont une archive : on veut la plus récente en tête. Les autres
 * statuts forment une file de travail : l'échéance la plus proche d'abord.
 */
function compareForStatus(status: PublicationStatus | undefined) {
  const direction = status === "publiee" ? -1 : 1;
  return (a: Publication, b: Publication) =>
    direction * (Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
}

export async function listPublications(
  filters: PublicationFilters = {},
): Promise<Publication[]> {
  return publications
    .filter((publication) => matches(publication, filters))
    .sort(compareForStatus(filters.status));
}

export async function getPublicationById(
  publicationId: string,
): Promise<Publication | null> {
  return publications.find((publication) => publication.id === publicationId) ?? null;
}

/**
 * Compteurs par statut, alimentant les onglets et la pastille de la Sidebar.
 * Les filtres réseau/format s'appliquent aussi aux compteurs : un onglet doit
 * annoncer ce que l'utilisateur trouvera réellement en cliquant.
 */
export async function countPublicationsByStatus(
  filters: Omit<PublicationFilters, "status"> = {},
): Promise<Record<PublicationStatus, number>> {
  const counts: Record<PublicationStatus, number> = {
    "a-valider": 0,
    programmee: 0,
    publiee: 0,
    "en-revision": 0,
  };

  for (const publication of publications) {
    if (matches(publication, filters)) counts[publication.status] += 1;
  }

  return counts;
}
