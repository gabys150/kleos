import { z } from "zod";

/**
 * Comptes collaboratifs — les partenaires EXTERNES avec lesquels le cabinet
 * peut copublier via le **Collab natif Instagram/Facebook** : un post UNIQUE
 * co-attribué à deux comptes, visible sur les deux profils. Ce n'est pas une
 * diffusion multi-comptes, et ça n'existe QUE sur Instagram et Facebook — d'où
 * le réseau restreint à ces deux valeurs. Un partenaire LinkedIn/X/TikTok/…
 * n'a pas de sens ici : le schéma l'interdit.
 *
 * Distinct de `account.ts`, qui décrit l'équipe INTERNE (titulaire /
 * collaborateur, des utilisateurs du portail). Ici ce sont des comptes tiers,
 * jamais des utilisateurs de Noesis.
 */
export const collabNetworkSchema = z.enum(["instagram", "facebook"]);

export const collaborativeAccountSchema = z.object({
  id: z.string().min(1),
  /**
   * Espace propriétaire : les partenaires sont PAR ESPACE, comme les réseaux
   * connectés. Un post collaboratif se fait avec un compte du même espace —
   * cohérent avec le fait que le Collab passe par les réseaux (IG/FB) de cet
   * espace, eux-mêmes scopés.
   */
  workspaceId: z.string().min(1),
  /** Nom affiché du partenaire — « Cabinet Durand », « Ordre des CGP »… */
  name: z.string().min(1),
  /** Identifiant sur le réseau, avec son arobase éventuelle. */
  handle: z.string().min(1),
  /** Instagram ou Facebook uniquement — le Collab n'existe pas ailleurs. */
  network: collabNetworkSchema,
});
