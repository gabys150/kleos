"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { saveNotificationsAction } from "@/app/(app)/parametres/actions";
import { Switch } from "@/components/ui/switch";
import type { NotificationPreferences } from "@/lib/types/settings";

const ITEMS: {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}[] = [
  {
    key: "proposalReady",
    label: "Nouvelle publication à valider",
    description: "Dès qu'un contenu vous est proposé.",
  },
  {
    key: "scheduledReminder",
    label: "Rappel avant mise en ligne",
    description: "La veille d'une publication programmée.",
  },
  {
    key: "teamMessage",
    label: "Message de l'équipe Noesis",
    description: "Sur le fil Échanges.",
  },
  {
    key: "weeklyDigest",
    label: "Récapitulatif hebdomadaire",
    description: "Ce qui a été publié et ce qui arrive.",
  },
];

/**
 * Préférences personnelles. Chaque bascule enregistre immédiatement : il n'y
 * a rien à « valider » sur une préférence, et un bouton Enregistrer ferait
 * douter que le réglage ait pris.
 */
export function NotificationPreferencesSection({
  preferences,
}: {
  preferences: NotificationPreferences;
}) {
  const router = useRouter();
  const [values, setValues] = useState(preferences);
  const [, startTransition] = useTransition();

  function toggle(key: keyof NotificationPreferences, checked: boolean) {
    const next = { ...values, [key]: checked };
    // Optimiste : la bascule suit le doigt, le serveur confirme derrière.
    setValues(next);

    startTransition(async () => {
      try {
        await saveNotificationsAction(next);
        router.refresh();
      } catch {
        setValues(values);
        toast.error("Préférence non enregistrée", {
          description: "Réessayez dans un instant.",
        });
      }
    });
  }

  return (
    <ul className="flex flex-col">
      {ITEMS.map((item, index) => (
        <li
          key={item.key}
          className={
            index > 0 ? "flex items-center justify-between gap-6 border-t border-border-subtle py-3" : "flex items-center justify-between gap-6 pb-3"
          }
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-text-primary">{item.label}</span>
            <span className="text-xs text-text-muted">{item.description}</span>
          </div>
          <Switch
            checked={values[item.key]}
            onCheckedChange={(checked) => toggle(item.key, checked)}
            aria-label={item.label}
          />
        </li>
      ))}
    </ul>
  );
}
