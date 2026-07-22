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

/** Fil complet, du plus ancien au plus récent — l'ordre de lecture. */
export async function listMessages(): Promise<Message[]> {
  return [...readStore()].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );
}

/**
 * Messages de l'équipe non encore lus. Ceux du client ne comptent jamais :
 * on ne notifie personne de ses propres messages.
 */
export async function countUnreadMessages(): Promise<number> {
  return readStore().filter(
    (message) => message.author === "equipe" && !message.readByClient,
  ).length;
}

export async function sendClientMessage(body: string): Promise<Message[]> {
  const trimmed = body.trim();
  if (trimmed.length === 0) return readStore();

  const message: Message = {
    id: `msg-${Date.now()}`,
    author: "client",
    body: trimmed,
    createdAt: new Date().toISOString(),
    readByClient: true,
  };

  return writeStore([...readStore(), message]);
}

/** Appelé à l'ouverture d'Échanges : la pastille de la Sidebar retombe. */
export async function markConversationAsRead(): Promise<Message[]> {
  return writeStore(
    readStore().map((message) =>
      message.readByClient ? message : { ...message, readByClient: true },
    ),
  );
}
