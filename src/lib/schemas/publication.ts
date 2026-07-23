import { z } from "zod";

/**
 * Réseaux supportés. Un réseau pilote l'icône (logo SVG monochrome) dans le
 * composant de filtres partagé (calendrier + publications) — jamais un axe de
 * navigation à lui seul.
 */
export const networkSchema = z.enum([
  "linkedin",
  "instagram",
  "facebook",
  "x",
  "tiktok",
  "threads",
  "youtube",
]);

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
  /** Espace de diffusion propriétaire (cf. `workspace.ts`). */
  workspaceId: z.string().min(1),
  /**
   * Réseaux de diffusion — multi-sélection (≥1). Pré-remplis selon le format
   * (`DEFAULT_NETWORKS_BY_FORMAT` dans `lib/publications.ts`), puis librement
   * ajustés par le client. Le filtre par réseau matche par intersection : une
   * publication ressort si AU MOINS UN de ses réseaux est retenu.
   */
  networks: z.array(networkSchema).min(1),
  status: publicationStatusSchema,
  scheduledAt: z.iso.datetime(),
  createdAt: z.iso.datetime(),
  comments: z.array(commentSchema),
  /** Post publié en collaboration avec un ou plusieurs comptes externes. */
  isCollaborative: z.boolean(),
  /**
   * Références vers des comptes collaboratifs du cabinet (`collaboration.ts`).
   * Contrainte : non vide dès que `isCollaborative` est vrai — un post
   * collaboratif sans partenaire ne veut rien dire (voir le refine plus bas).
   */
  collaboratorIds: z.array(z.string()),
});

/**
 * Le format pilote le rendu du détail (règle UX non négociable) : cette
 * union discriminée sur `format` est la source de vérité que le `switch`
 * de la page de détail devra couvrir de façon exhaustive en Phase 3.
 */
const publicationUnionSchema = z.discriminatedUnion("format", [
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

/**
 * Invariants inter-champs du post collaboratif (Collab natif IG/FB). Portés par
 * un `superRefine` sur l'union — le discriminant reste `format`, ces
 * contraintes sont transversales à toutes les variantes.
 *
 * Le Collab n'existe que sur Instagram et Facebook : un post ne peut donc être
 * collaboratif que si l'un de ces deux réseaux est visé. Et un post
 * collaboratif doit désigner au moins un partenaire. (Que les partenaires
 * retenus soient bien sur les réseaux cochés relève du panneau d'édition, qui
 * seul connaît le réseau de chaque compte.)
 */
export const publicationSchema = publicationUnionSchema.superRefine((publication, ctx) => {
  if (!publication.isCollaborative) return;

  const targetsCollabNetwork =
    publication.networks.includes("instagram") ||
    publication.networks.includes("facebook");

  if (!targetsCollabNetwork) {
    ctx.addIssue({
      code: "custom",
      path: ["isCollaborative"],
      message:
        "Le post collaboratif requiert Instagram ou Facebook parmi les réseaux.",
    });
  }

  if (publication.collaboratorIds.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["collaboratorIds"],
      message: "Un post collaboratif doit désigner au moins un compte partenaire.",
    });
  }
});
