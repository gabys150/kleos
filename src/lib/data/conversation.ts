import { getActiveWorkspaceId } from "@/lib/data/account";
import { conversationSchema } from "@/lib/schemas/conversation";
import type { Message } from "@/lib/types/conversation";
import { MOCK_CONVERSATION } from "@/lib/mock/conversation";

/**
 * Point de contact unique avec le fil « Échanges ».
 *
 * L'état vit sur `globalThis` et non dans une variable de module : les Server
 * Actions et les Server Components sont bundlés dans deux graphes distincts,
 * si bien qu'une variable de module écrite par une action ne serait jamais
 * relue par la page — l'écriture réussirait en silence, sans effet visible.
 * Même parti pris que `lib/data/knowledge-base.ts`.
 *
 * Cible : Supabase Realtime, ce fil étant le premier candidat à l'abonnement
 * temps réel (`lib/supabase/client.ts` fige le point d'insertion).
 */

const store = globalThis as typeof globalThis & {
  __noesisConversation?: Message[];
};

function readStore(): Message[] {
  store.__noesisConversation ??= conversationSchema.parse(MOCK_CONVERSATION);
  return store.__noesisConversation;
}

function writeStore(next: Message[]): Message[] {
  store.__noesisConversation = next;
  return next;
}

/**
 * Fil de l'ESPACE ACTIF, du plus ancien au plus récent. Chaque espace a son
 * propre fil Échanges — on ne mélange jamais les conversations.
 */
export async function listMessages(): Promise<Message[]> {
  const workspaceId = await getActiveWorkspaceId();
  return readStore()
    .filter((message) => message.workspaceId === workspaceId)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}

/**
 * Messages de l'équipe non lus DANS L'ESPACE ACTIF. Ceux du client ne comptent
 * jamais : on ne notifie personne de ses propres messages. La pastille de la
 * Sidebar reflète donc l'espace courant.
 */
export async function countUnreadMessages(): Promise<number> {
  const workspaceId = await getActiveWorkspaceId();
  return readStore().filter(
    (message) =>
      message.workspaceId === workspaceId &&
      message.author === "equipe" &&
      !message.readByClient,
  ).length;
}

export async function sendClientMessage(body: string): Promise<Message[]> {
  const trimmed = body.trim();
  if (trimmed.length === 0) return readStore();

  const workspaceId = await getActiveWorkspaceId();
  const message: Message = {
    id: `msg-${Date.now()}`,
    workspaceId,
    author: "client",
    body: trimmed,
    createdAt: new Date().toISOString(),
    readByClient: true,
  };

  return writeStore([...readStore(), message]);
}

/**
 * Ouverture d'Échanges : marque comme lus les messages de L'ESPACE ACTIF. Les
 * autres espaces gardent leurs non-lus — d'où le retour de la pastille en
 * changeant d'espace.
 */
export async function markConversationAsRead(): Promise<Message[]> {
  const workspaceId = await getActiveWorkspaceId();
  return writeStore(
    readStore().map((message) =>
      message.workspaceId === workspaceId && !message.readByClient
        ? { ...message, readByClient: true }
        : message,
    ),
  );
}
