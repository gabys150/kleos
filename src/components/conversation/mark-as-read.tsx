"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { markAsReadAction } from "@/app/(app)/echanges/actions";

/**
 * Marque le fil comme lu à l'ouverture d'Échanges, ce qui fait retomber la
 * pastille de la Sidebar.
 *
 * Un effet client, et non un appel pendant le rendu : marquer comme lu est
 * une écriture, et une écriture pendant le rendu d'un Server Component
 * s'exécuterait à chaque re-rendu, y compris lors des revalidations.
 *
 * `hasRun` protège du double appel du Strict Mode en développement — sans
 * lui, l'action partirait deux fois à chaque visite.
 */
export function MarkAsRead({ unreadCount }: { unreadCount: number }) {
  const router = useRouter();
  const hasRun = useRef(false);

  useEffect(() => {
    if (unreadCount === 0 || hasRun.current) return;
    hasRun.current = true;

    void markAsReadAction().then(() => router.refresh());
  }, [unreadCount, router]);

  return null;
}
