import { z } from "zod";

import { getActiveWorkspaceId } from "@/lib/data/account";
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

/**
 * État sur `globalThis`, jamais une variable de module : les Server Actions et
 * les Server Components vivent dans deux graphes de modules distincts, si bien
 * qu'une écriture faite par une action ne serait pas relue par la page. Même
 * parti pris que les autres domaines mutables.
 */
const store = globalThis as typeof globalThis & { __noesisPublications?: Publication[] };

function publicationsStore(): Publication[] {
  store.__noesisPublications ??= z.array(publicationSchema).parse(MOCK_PUBLICATIONS);
  return store.__noesisPublications;
}

export type PublicationFilters = {
  status?: PublicationStatus;
  /** Vide ou absent = tous les réseaux (un filtre vide ne masque rien). */
  networks?: readonly Network[];
  formats?: readonly PublicationFormat[];
};

function matches(publication: Publication, filters: PublicationFilters): boolean {
  if (filters.status && publication.status !== filters.status) return false;
  // Intersection : une publication multi-réseaux ressort dès qu'AU MOINS UN
  // de ses réseaux figure dans le filtre. Un filtre vide ne masque rien.
  if (
    filters.networks?.length &&
    !publication.networks.some((network) => filters.networks?.includes(network))
  ) {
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

/**
 * Publications de l'ESPACE ACTIF. Le scoping par espace est implicite — il
 * n'est pas un filtre de l'appelant mais une frontière : le flux et le
 * calendrier ne montrent jamais que l'espace courant. (Côté Supabase, ce sera
 * la RLS ; ici, on filtre sur `workspaceId`.)
 */
async function activeWorkspacePublications(): Promise<Publication[]> {
  const workspaceId = await getActiveWorkspaceId();
  return publicationsStore().filter((p) => p.workspaceId === workspaceId);
}

export async function listPublications(
  filters: PublicationFilters = {},
): Promise<Publication[]> {
  return (await activeWorkspacePublications())
    .filter((publication) => matches(publication, filters))
    .sort(compareForStatus(filters.status));
}

/**
 * Détail par id. Volontairement NON scopé par espace : l'id est unique, et la
 * page de détail n'est atteinte que par un lien de l'espace courant. Scoper
 * ici fragiliserait les liens profonds sans gain — la RLS Supabase, elle,
 * garantira l'isolement inter-cabinets.
 */
export async function getPublicationById(
  publicationId: string,
): Promise<Publication | null> {
  return publicationsStore().find((publication) => publication.id === publicationId) ?? null;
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

  for (const publication of await activeWorkspacePublications()) {
    if (matches(publication, filters)) counts[publication.status] += 1;
  }

  return counts;
}

export type PublicationDiffusion = {
  networks: Network[];
  isCollaborative: boolean;
  collaboratorIds: string[];
};

/**
 * Met à jour la diffusion d'une publication (réseaux, post collaboratif). Le
 * résultat repasse par le schéma complet — l'invariant « post collaboratif ⇒
 * au moins un partenaire » et le minimum d'un réseau sont donc revérifiés ici,
 * pas seulement côté client.
 */
export async function updatePublicationDiffusion(
  publicationId: string,
  diffusion: PublicationDiffusion,
): Promise<Publication | null> {
  const publications = publicationsStore();
  const index = publications.findIndex((publication) => publication.id === publicationId);
  if (index === -1) return null;

  const current = publications[index];
  if (!current) return null;

  const next = publicationSchema.parse({ ...current, ...diffusion });
  publications[index] = next;
  return next;
}
