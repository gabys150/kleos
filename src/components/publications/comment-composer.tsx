"use client";

import { useState } from "react";
import { toast } from "sonner";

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
 * La persistance arrive avec Supabase : on notifie sans prétendre enregistrer.
 */
export function CommentComposer({ publicationId }: { publicationId: string }) {
  const [body, setBody] = useState("");
  const isEmpty = body.trim().length === 0;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isEmpty) return;

    toast.success("Commentaire envoyé", {
      description: "L'équipe Noesis le verra sur cette publication.",
    });
    setBody("");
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
        <Button type="submit" variant="secondary" size="sm" disabled={isEmpty}>
          Commenter
        </Button>
      </div>
    </form>
  );
}
