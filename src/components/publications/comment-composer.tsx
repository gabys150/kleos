"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { addCommentAction } from "@/app/(app)/publications/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/**
 * Saisie d'un commentaire scopé à une publication.
 *
 * Disponible sur TOUS les statuts, et volontairement indépendante de la
 * décision : laisser une remarque sur une publication déjà programmée ne vaut
 * pas refus. C'est ce qui distingue ce champ du motif de révision de
 * `DecisionPanel` — celui-ci engage une décision, celui-là ouvre une
 * discussion.
 *
 * (À ne pas confondre non plus avec « Échanges », le fil global : ici tout
 * reste attaché à ce contenu précis.)
 *
 * Persisté sur Supabase via `addCommentAction` ; `router.refresh()` réaffiche
 * le fil de commentaires à jour.
 */
export function CommentComposer({ publicationId }: { publicationId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [body, setBody] = useState("");
  const isEmpty = body.trim().length === 0;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isEmpty) return;

    startTransition(async () => {
      try {
        await addCommentAction(publicationId, body);
        toast.success("Commentaire envoyé", {
          description: "L'équipe Noesis le verra sur cette publication.",
        });
        setBody("");
        router.refresh();
      } catch {
        toast.error("L'envoi a échoué", {
          description: "Réessayez dans un instant.",
        });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <label htmlFor={`comment-${publicationId}`} className="sr-only">
        Ajouter un commentaire
      </label>
      <Textarea
        id={`comment-${publicationId}`}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={3}
        placeholder="Une remarque sur ce contenu ?"
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-text-muted">
          Un commentaire n&apos;engage aucune décision.
        </p>
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={isEmpty || isPending}
        >
          Commenter
        </Button>
      </div>
    </form>
  );
}
