import { z } from "zod";

/**
 * Réseaux supportés. Un réseau pilote l'icône et la couleur dans le composant
 * de filtres partagé (calendrier + publications) — jamais un axe de
 * navigation à lui seul.
 */
export const networkSchema = z.enum(["linkedin", "instagram", "facebook", "x"]);

/**
 * Statuts vus par le client. Valeurs alignées sur les slugs `?statut=` déjà
 * utilisés par la palette ⌘K (`command-menu.tsx`) et sur les tokens
 * `--color-status-*` (tokens.css). Pas de statut « refusée » terminal : un
 * refus produit toujours un commentaire exploitable pour la régénération
 * (question ouverte CLAUDE.md), donc la publication repasse en révision —
 * `--color-danger` reste réservé au bouton d'action « Refuser », pas à un
 * badge de statut.
 */
export const publicationStatusSchema = z.enum([
  "a-valider",
  "programmee",
  "publiee",
  "en-revision",
]);

/**
 * Formats supportés. Exporté à part (en plus des littéraux discriminants
 * ci-dessous) car FilterBar et les futures vignettes en ont besoin comme
 * liste indépendante, sans dépendre de la forme du schéma `Publication`.
 */
export const publicationFormatSchema = z.enum(["image", "carousel", "video", "texte"]);

export const commentAuthorSchema = z.enum(["client", "equipe"]);

export const commentSchema = z.object({
  id: z.string().min(1),
  author: commentAuthorSchema,
  body: z.string().min(1),
  createdAt: z.iso.datetime(),
});

/**
 * Champs communs à tout format. Le fuseau d'affichage est toujours
 * Europe/Paris, mais la donnée est stockée en ISO 8601 UTC (cf. journal de
 * décisions CLAUDE.md) — la conversion se fait au formatage, jamais ici.
 */
const publicationBaseSchema = z.object({
  id: z.string().min(1),
  network: networkSchema,
  status: publicationStatusSchema,
  scheduledAt: z.iso.datetime(),
  createdAt: z.iso.datetime(),
  comments: z.array(commentSchema),
});

/**
 * Le format pilote le rendu du détail (règle UX non négociable) : cette
 * union discriminée sur `format` est la source de vérité que le `switch`
 * de la page de détail devra couvrir de façon exhaustive en Phase 3.
 */
export const publicationSchema = z.discriminatedUnion("format", [
  publicationBaseSchema.extend({
    format: z.literal("image"),
    caption: z.string().min(1),
    mediaUrl: z.string().min(1),
  }),
  publicationBaseSchema.extend({
    format: z.literal("carousel"),
    caption: z.string().min(1),
    mediaUrls: z.array(z.string().min(1)).min(2),
  }),
  publicationBaseSchema.extend({
    format: z.literal("video"),
    caption: z.string().min(1),
    mediaUrl: z.string().min(1),
    thumbnailUrl: z.string().min(1),
  }),
  publicationBaseSchema.extend({
    format: z.literal("texte"),
    body: z.string().min(1),
  }),
]);
