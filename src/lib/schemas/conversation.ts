import { z } from "zod";

/**
 * Fil « Échanges » — la conversation GLOBALE avec l'équipe Noesis.
 *
 * À ne pas confondre avec le commentaire par publication (`commentSchema`),
 * qui est scopé à un contenu et attaché au post. Ce sont deux surfaces de
 * communication volontairement distinctes : ici on parle stratégie, calendrier
 * éditorial, questions générales — pas d'un visuel en particulier.
 *
 * Ce n'est ni un formulaire ni un ticket : pas de sujet, pas de statut, pas
 * d'accusé de réception. Une conversation, et rien de plus.
 */

export const messageAuthorSchema = z.enum(["client", "equipe"]);

export const messageSchema = z.object({
  id: z.string().min(1),
  /** Espace de diffusion : chaque espace a son propre fil Échanges. */
  workspaceId: z.string().min(1),
  author: messageAuthorSchema,
  body: z.string().min(1),
  createdAt: z.iso.datetime(),
  /**
   * Lu par le CLIENT. Seuls les messages de l'équipe peuvent être non lus :
   * ceux du client le sont par construction. C'est ce drapeau qui alimente la
   * pastille de la Sidebar.
   */
  readByClient: z.boolean(),
});

export const conversationSchema = z.array(messageSchema);
