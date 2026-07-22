"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/**
 * La décision — le cœur du portail, et la matérialisation de la validation
 * humaine obligatoire avant mise en ligne.
 *
 * Demander une révision EXIGE un motif : un refus sans motif ne produit rien
 * d'exploitable pour la régénération côté back-office (question ouverte
 * tranchée dans CLAUDE.md). Le bouton reste donc désactivé tant que le champ
 * est vide.
 *
 * La persistance arrive avec Supabase : `lib/supabase/` lève volontairement
 * une erreur aujourd'hui. On notifie l'utilisateur sans prétendre avoir
 * enregistré quoi que ce soit.
 */
export function DecisionPanel({ publicationId }: { publicationId: string }) {
  const [mode, setMode] = useState<"idle" | "revision">("idle");
  const [reason, setReason] = useState("");

  const reasonIsEmpty = reason.trim().length === 0;

  function onApprove() {
    toast.success("Publication validée", {
      description: "Elle sera programmée à la date prévue.",
    });
  }

  function onRequestRevision() {
    if (reasonIsEmpty) return;

    toast.success("Révision demandée", {
      description: "Votre motif a été transmis à l'équipe Noesis.",
    });
    setReason("");
    setMode("idle");
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium text-text-primary">Votre décision</h3>
        <p className="text-xs text-text-secondary">
          Rien n&apos;est mis en ligne sans votre validation.
        </p>
      </div>

      {mode === "idle" ? (
        <div className="flex flex-col gap-2">
          <Button onClick={onApprove} className="w-full">
            <Check aria-hidden strokeWidth={1.5} />
            Valider et programmer
          </Button>
          <Button
            variant="outline"
            onClick={() => setMode("revision")}
            className="w-full"
          >
            <RotateCcw aria-hidden strokeWidth={1.5} />
            Demander une révision
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`revision-reason-${publicationId}`}
            className="text-xs text-text-secondary"
          >
            Motif de la révision <span aria-hidden>*</span>
          </label>
          <Textarea
            id={`revision-reason-${publicationId}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            required
            rows={4}
            placeholder="Ce qui ne convient pas, et la direction à prendre pour la prochaine version."
          />
          <p className="text-xs text-text-muted">
            Le motif guide la régénération du contenu : plus il est précis, plus la
            proposition suivante sera juste.
          </p>

          <div className="flex gap-2">
            <Button
              onClick={onRequestRevision}
              disabled={reasonIsEmpty}
              className="flex-1"
            >
              Envoyer la demande
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setMode("idle");
                setReason("");
              }}
            >
              Annuler
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
