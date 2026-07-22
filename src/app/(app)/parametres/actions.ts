"use server";

import { revalidatePath } from "next/cache";

import { getCurrentMember, updateMemberName } from "@/lib/data/account";
import { updateNotificationPreferences } from "@/lib/data/settings";
import { notificationPreferencesSchema } from "@/lib/schemas/settings";

/**
 * Écritures de Profil et Paramètres.
 *
 * Les entrées sont revalidées ici : une Server Action est une frontière
 * réseau, le typage de l'appelant n'y survit pas. Les permissions le sont
 * aussi — une action ne fait jamais confiance au fait que l'UI ait masqué le
 * bouton correspondant.
 */

export async function saveNotificationsAction(raw: unknown) {
  const preferences = notificationPreferencesSchema.parse(raw);
  await updateNotificationPreferences(preferences);

  revalidatePath("/parametres");
}

export async function saveMemberNameAction(fullName: string) {
  // Chacun modifie son propre nom : on prend le membre connecté côté serveur
  // plutôt qu'un identifiant fourni par le client, qui serait falsifiable.
  const member = await getCurrentMember();
  await updateMemberName(member.id, fullName);

  revalidatePath("/profil");
  revalidatePath("/", "layout");
}
