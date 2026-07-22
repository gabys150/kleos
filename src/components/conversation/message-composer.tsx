"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontal } from "lucide-react";
import { toast } from "sonner";

import { sendMessageAction } from "@/app/(app)/echanges/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/**
 * Saisie d'un message.
 *
 * ⌘/Ctrl + Entrée envoie : le fil se lit comme une conversation, et une
 * conversation ne se valide pas au clavier par Entrée seul — les messages de
 * stratégie tiennent souvent en plusieurs paragraphes.
 */
export function MessageComposer() {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [isPending, startTransition] = useTransition();

  const isEmpty = body.trim().length === 0;

  function submit() {
    if (isEmpty) return;

    const sent = body;
    startTransition(async () => {
      try {
        await sendMessageAction(sent);
        setBody("");
        router.refresh();
      } catch {
        toast.error("Envoi impossible", {
          description: "Réessayez dans un instant.",
        });
      }
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-1 p-3"
    >
      <label htmlFor="message-body" className="sr-only">
        Votre message à l&apos;équipe Noesis
      </label>
      <Textarea
        id="message-body"
        value={body}
        rows={3}
        placeholder="Une question sur votre stratégie éditoriale ?"
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            submit();
          }
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-text-muted">
          Pour une remarque sur un contenu précis, utilisez plutôt le commentaire
          de la publication concernée.
        </p>
        <Button type="submit" size="sm" disabled={isEmpty || isPending}>
          <SendHorizontal aria-hidden strokeWidth={1.5} />
          {isPending ? "Envoi…" : "Envoyer"}
        </Button>
      </div>
    </form>
  );
}
