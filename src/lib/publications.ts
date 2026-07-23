import {
  AlignLeft,
  Image as ImageIcon,
  Images,
  Video,
  type LucideIcon,
} from "lucide-react";

import type {
  Network,
  Publication,
  PublicationFormat,
  PublicationStatus,
} from "@/lib/types/publication";

/**
 * Métadonnées d'affichage du domaine publication : libellés, icônes, ordre.
 *
 * Centralisées ici parce qu'elles sont consommées par des surfaces qui
 * doivent rester cohérentes entre elles — FilterBar, StatusTabs, les lignes
 * du flux et, en Phase 4, les vignettes du calendrier. Une deuxième copie
 * quelque part, et les deux vues divergent au premier renommage.
 */

/** Ordre des onglets : le travail à faire d'abord, l'archive en dernier. */
export const PUBLICATION_STATUSES: readonly PublicationStatus[] = [
  "a-valider",
  "programmee",
  "publiee",
  "en-revision",
] as const;

export const STATUS_LABEL: Record<PublicationStatus, string> = {
  "a-valider": "À valider",
  programmee: "Programmée",
  publiee: "Publiée",
  "en-revision": "En révision",
};

/**
 * Couleurs de statut, partagées par le badge du flux et les vignettes du
 * calendrier — « mêmes couleurs de statut » est une règle UX, pas une
 * coïncidence : deux tables séparées divergeraient au premier ajustement.
 * « Programmée » reprend l'accent de marque, l'un de ses cinq usages permis.
 */
export const STATUS_COLOR: Record<PublicationStatus, string> = {
  "a-valider": "var(--color-status-pending)",
  programmee: "var(--color-status-scheduled)",
  publiee: "var(--color-status-published)",
  "en-revision": "var(--color-status-revision)",
};

/** Libellé d'onglet — pluriel, là où le badge d'une ligne reste au singulier. */
export const STATUS_TAB_LABEL: Record<PublicationStatus, string> = {
  "a-valider": "À valider",
  programmee: "Programmées",
  publiee: "Publiées",
  "en-revision": "En révision",
};

export const NETWORKS: readonly Network[] = [
  "linkedin",
  "instagram",
  "facebook",
  "x",
  "tiktok",
  "threads",
  "youtube",
] as const;

export const NETWORK_LABEL: Record<Network, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  tiktok: "TikTok",
  threads: "Threads",
  youtube: "YouTube",
};

/**
 * Réseaux pré-cochés selon le format, à la création d'une publication (table
 * validée avec le client). Ce ne sont que des DÉFAUTS : le client ajuste
 * ensuite librement la multi-sélection. YouTube n'est dans aucun défaut — il
 * reste sélectionnable partout, mais pas auto-coché.
 */
export const DEFAULT_NETWORKS_BY_FORMAT: Record<PublicationFormat, readonly Network[]> = {
  video: ["tiktok", "instagram", "facebook"],
  texte: ["x", "threads"],
  carousel: ["instagram", "linkedin", "facebook"],
  image: ["instagram", "facebook", "linkedin", "x"],
};

export const PUBLICATION_FORMATS: readonly PublicationFormat[] = [
  "image",
  "carousel",
  "video",
  "texte",
] as const;

export const FORMAT_META: Record<
  PublicationFormat,
  { label: string; icon: LucideIcon }
> = {
  image: { label: "Image", icon: ImageIcon },
  carousel: { label: "Carrousel", icon: Images },
  video: { label: "Vidéo", icon: Video },
  texte: { label: "Texte", icon: AlignLeft },
};

/**
 * Texte représentatif d'une publication, quel que soit son format.
 *
 * Le `switch` est exhaustif et TypeScript le garantit : ajouter un format à
 * l'union sans le traiter ici casse la compilation, plutôt que de produire
 * une ligne vide en production.
 */
export function getPublicationExcerpt(publication: Publication): string {
  switch (publication.format) {
    case "image":
    case "carousel":
    case "video":
      return publication.caption;
    case "texte":
      return publication.body;
    default: {
      const exhaustive: never = publication;
      throw new Error(`Format de publication non géré : ${JSON.stringify(exhaustive)}`);
    }
  }
}
