"use server";

import { revalidatePath } from "next/cache";

import {
  markConversationAsRead,
  sendClientMessage,
} from "@/lib/data/conversation";

/**
 * Écritures du fil « Échanges ».
 *
 * `revalidatePath("/", "layout")` en plus de la page : la pastille des
 * messages non lus vit dans la Sidebar, rendue par le layout. Sans cette
 * seconde invalidation, le fil se met à jour et la pastille reste figée.
 */

export async function sendMessageAction(body: string) {
  await sendClientMessage(body);

  revalidatePath("/echanges");
  revalidatePath("/", "layout");
}

export async function markAsReadAction() {
  await markConversationAsRead();

  revalidatePath("/echanges");
  revalidatePath("/", "layout");
}
