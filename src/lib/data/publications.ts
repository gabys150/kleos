import { getActiveWorkspaceId } from "@/lib/data/account";
import { publicationSchema } from "@/lib/schemas/publication";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types.generated";
import type {
  Network,
  Publication,
  PublicationFormat,
  PublicationStatus,
} from "@/lib/types/publication";

/**
 * Point de contact unique avec les données de publication. Persisté sur
 * Supabase ; chaque lecture suit le pipeline requête → mapper snake→camel →
 * `.parse()` du schéma Zod (la base est une entrée non fiable : des
 * automatisations externes y écriront). Aucune signature ne change ; le scoping
 * par espace reste IMPLICITE (résolu via `getActiveWorkspaceId`).
 */

type PublicationRow = Database["public"]["Tables"]["publications"]["Row"];
type CommentRow = Database["public"]["Tables"]["publication_comments"]["Row"];
type PublicationRowWithComments = PublicationRow & {
  publication_comments: CommentRow[];
};

/** Un seul select à jointure imbriquée — jamais de N+1 sur les commentaires. */
const SELECT_WITH_COMMENTS = "*, publication_comments(*)" as const;

function mapPublication(row: PublicationRowWithComments): Publication {
  const comments = [...(row.publication_comments ?? [])]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    .map((c) => ({
      id: c.id,
      author: c.author,
      body: c.body,
      createdAt: new Date(c.created_at).toISOString(),
    }));

  const base = {
    id: row.id,
    workspaceId: row.workspace_id,
    networks: row.networks,
    status: row.status,
    scheduledAt: new Date(row.scheduled_at).toISOString(),
    createdAt: new Date(row.created_at).toISOString(),
    comments,
    isCollaborative: row.is_collaborative,
    collaboratorIds: row.collaborator_ids,
  };

  // Le format pilote les champs spécifiques (union discriminée). Le `.parse()`
  // rejette une ligne mal formée à la frontière plutôt que trois composants plus loin.
  switch (row.format) {
    case "image":
      return publicationSchema.parse({
        ...base,
        format: "image",
        caption: row.caption,
        mediaUrl: row.media_url,
      });
    case "carousel":
      return publicationSchema.parse({
        ...base,
        format: "carousel",
        caption: row.caption,
        mediaUrls: row.media_urls,
      });
    case "video":
      return publicationSchema.parse({
        ...base,
        format: "video",
        caption: row.caption,
        mediaUrl: row.media_url,
        thumbnailUrl: row.thumbnail_url,
      });
    case "texte":
      return publicationSchema.parse({ ...base, format: "texte", body: row.body });
    default: {
      const exhaustive: never = row.format;
      throw new Error(`Format inconnu : ${String(exhaustive)}`);
    }
  }
}

export type PublicationFilters = {
  status?: PublicationStatus;
  /** Vide ou absent = tous les réseaux (un filtre vide ne masque rien). */
  networks?: readonly Network[];
  formats?: readonly PublicationFormat[];
};

/**
 * Publications de l'ESPACE ACTIF, filtrées et triées côté base. Le filtre
 * réseau est une INTERSECTION (`&&` / `.overlaps`) : une publication ressort dès
 * qu'un de ses réseaux matche. Les publiées sont une archive (plus récente en
 * tête) ; les autres statuts une file de travail (échéance la plus proche d'abord).
 */
export async function listPublications(
  filters: PublicationFilters = {},
): Promise<Publication[]> {
  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();

  let query = supabase
    .from("publications")
    .select(SELECT_WITH_COMMENTS)
    .eq("workspace_id", workspaceId);

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.networks?.length) query = query.overlaps("networks", [...filters.networks]);
  if (filters.formats?.length) query = query.in("format", [...filters.formats]);

  query = query.order("scheduled_at", { ascending: filters.status !== "publiee" });

  const { data, error } = await query;
  if (error) throw new Error(`Publications : ${error.message}`);
  return (data ?? []).map(mapPublication);
}

/**
 * Détail par id. Volontairement NON scopé par espace : l'id est unique, et la
 * RLS Supabase garantira l'isolement inter-cabinets.
 */
export async function getPublicationById(
  publicationId: string,
): Promise<Publication | null> {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("publications")
    .select(SELECT_WITH_COMMENTS)
    .eq("id", publicationId)
    .maybeSingle();
  if (error) throw new Error(`Publication : ${error.message}`);
  return data ? mapPublication(data) : null;
}

/**
 * Compteurs par statut (onglets + pastille Sidebar). Les filtres réseau/format
 * s'appliquent aussi : un onglet annonce ce qu'on trouvera en cliquant.
 */
export async function countPublicationsByStatus(
  filters: Omit<PublicationFilters, "status"> = {},
): Promise<Record<PublicationStatus, number>> {
  const workspaceId = await getActiveWorkspaceId();
  const supabase = await getSupabaseServerClient();

  let query = supabase
    .from("publications")
    .select("status")
    .eq("workspace_id", workspaceId);

  if (filters.networks?.length) query = query.overlaps("networks", [...filters.networks]);
  if (filters.formats?.length) query = query.in("format", [...filters.formats]);

  const { data, error } = await query;
  if (error) throw new Error(`Compteurs : ${error.message}`);

  const counts: Record<PublicationStatus, number> = {
    "a-valider": 0,
    programmee: 0,
    publiee: 0,
    "en-revision": 0,
  };
  for (const row of data ?? []) counts[row.status] += 1;
  return counts;
}

export type PublicationDiffusion = {
  networks: Network[];
  isCollaborative: boolean;
  collaboratorIds: string[];
};

/**
 * Met à jour la diffusion (réseaux, post collaboratif) — UPDATE d'une seule
 * ligne, donc atomique. Les invariants (collaboratif ⇒ IG/FB + ≥1 partenaire ;
 * partenaires du même espace) sont revérifiés PAR LA BASE (CHECK + trigger) :
 * une écriture invalide échoue ici. Le résultat repasse par le schéma Zod.
 */
export async function updatePublicationDiffusion(
  publicationId: string,
  diffusion: PublicationDiffusion,
): Promise<Publication | null> {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("publications")
    .update({
      networks: diffusion.networks,
      is_collaborative: diffusion.isCollaborative,
      collaborator_ids: diffusion.collaboratorIds,
    })
    .eq("id", publicationId)
    .select(SELECT_WITH_COMMENTS)
    .maybeSingle();
  if (error) throw new Error(`Diffusion : ${error.message}`);
  return data ? mapPublication(data) : null;
}

export type PublicationDecision = "valider" | "revision";

/**
 * Décision client sur une publication à valider. Passe par le RPC
 * transactionnel `decide_publication` : « valider » → programmée ; « revision »
 * → en révision + commentaire du motif, atomiquement. Le motif est obligatoire
 * pour une révision (revérifié côté base).
 */
export async function decidePublication(
  publicationId: string,
  decision: PublicationDecision,
  reason?: string,
): Promise<Publication | null> {
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.rpc("decide_publication", {
    p_publication_id: publicationId,
    p_action: decision,
    p_reason: reason ?? undefined,
  });
  if (error) throw new Error(`Décision : ${error.message}`);
  return getPublicationById(publicationId);
}

/**
 * Ajoute un commentaire client à une publication (surface distincte de la
 * décision : commenter n'est pas décider). Ignoré si le corps est vide.
 */
export async function addPublicationComment(
  publicationId: string,
  body: string,
): Promise<Publication | null> {
  const trimmed = body.trim();
  if (trimmed.length === 0) return getPublicationById(publicationId);

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from("publication_comments").insert({
    publication_id: publicationId,
    author: "client",
    body: trimmed,
    created_at: new Date().toISOString(),
  });
  if (error) throw new Error(`Commentaire : ${error.message}`);
  return getPublicationById(publicationId);
}
