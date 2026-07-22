"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArchiveRestore, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { changeProfessionAction } from "@/app/(app)/base-de-connaissance/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PROFESSION_AUTHORITY, PROFESSION_LABEL } from "@/lib/knowledge-base";
import type { FieldPreview, ProfessionChangeImpact } from "@/lib/knowledge-base";
import type { Profession } from "@/lib/types/knowledge-base";
import { cn } from "@/lib/utils";

const PROFESSIONS: readonly Profession[] = ["cgp", "avocat", "autre"] as const;

/**
 * Point d'écriture UNIQUE de la profession déclarée.
 *
 * Changer de métier change la forme du module conformité : certains champs
 * déjà renseignés n'existent plus dans le nouveau. Ils ne sont jamais
 * détruits — ils sont mis de côté et restaurés en cas de retour. La boîte de
 * confirmation ne s'ouvre QUE s'il y a réellement quelque chose à mettre de
 * côté ; sinon le changement est immédiat. Confirmer à vide apprendrait à
 * cliquer sans lire, et la confirmation ne protégerait plus rien le jour où
 * elle compte.
 */
export function ProfessionSelector({
  current,
  impacts,
}: {
  current: Profession;
  /** Impact pré-calculé côté serveur pour chaque cible possible. */
  impacts: Record<Profession, ProfessionChangeImpact>;
}) {
  const router = useRouter();
  const [pendingTarget, setPendingTarget] = useState<Profession | null>(null);
  const [isPending, startTransition] = useTransition();

  function commit(target: Profession) {
    startTransition(async () => {
      await changeProfessionAction(target);
      setPendingTarget(null);
      toast.success(`Profession déclarée : ${PROFESSION_LABEL[target]}`, {
        description: "Votre cadre réglementaire a été adapté.",
      });
      router.refresh();
    });
  }

  function select(target: Profession) {
    if (target === current) return;

    // Rien de renseigné à mettre de côté : on ne dérange pas l'utilisateur.
    if (impacts[target].retired.length === 0) {
      commit(target);
      return;
    }
    setPendingTarget(target);
  }

  const impact = pendingTarget ? impacts[pendingTarget] : null;

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-text-primary">
            Profession déclarée
          </span>
          <span className="text-xs text-text-secondary">
            Elle détermine les champs de votre cadre réglementaire.
          </span>
        </div>

        <div role="group" aria-label="Profession déclarée" className="flex flex-wrap gap-1.5">
          {PROFESSIONS.map((profession) => (
            <button
              key={profession}
              type="button"
              aria-pressed={profession === current}
              disabled={isPending}
              onClick={() => select(profession)}
              className={cn(
                "flex flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-colors duration-[--duration-fast] disabled:opacity-50",
                profession === current
                  ? "border-border-strong bg-surface-3"
                  : "border-border-subtle hover:border-border-strong",
              )}
            >
              <span
                className={cn(
                  "text-sm",
                  profession === current ? "text-text-primary" : "text-text-secondary",
                )}
              >
                {PROFESSION_LABEL[profession]}
              </span>
              <span className="text-xs text-text-muted">
                {PROFESSION_AUTHORITY[profession]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Dialog
        open={pendingTarget !== null}
        onOpenChange={(open) => {
          if (!open) setPendingTarget(null);
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Changer de profession déclarée ?</DialogTitle>
            <DialogDescription>
              {pendingTarget
                ? `${PROFESSION_LABEL[current]} → ${PROFESSION_LABEL[pendingTarget]}`
                : null}
            </DialogDescription>
          </DialogHeader>

          {impact ? (
            <div className="flex flex-col gap-4">
              <section className="flex flex-col gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
                  <TriangleAlert
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-4 text-status-pending"
                  />
                  {impact.retired.length} champ
                  {impact.retired.length > 1 ? "s" : ""} mis de côté
                </h3>
                <FieldList fields={impact.retired} />
                <p className="text-xs text-text-secondary">
                  Ces valeurs ne sont pas supprimées. Elles sont conservées et
                  restaurées si vous revenez à «&nbsp;{PROFESSION_LABEL[current]}&nbsp;».
                </p>
              </section>

              {impact.restored.length > 0 ? (
                <section className="flex flex-col gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
                    <ArchiveRestore
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-4 text-brand"
                    />
                    {impact.restored.length} champ
                    {impact.restored.length > 1 ? "s" : ""} restauré
                    {impact.restored.length > 1 ? "s" : ""}
                  </h3>
                  <FieldList fields={impact.restored} />
                </section>
              ) : null}

              <p className="rounded-md border border-border-subtle bg-surface-2 p-3 text-xs text-text-secondary">
                <span className="text-text-primary">Conservés dans tous les cas :</span>{" "}
                mentions obligatoires, formulations proscrites et référent conformité.
              </p>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setPendingTarget(null)}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button
              onClick={() => pendingTarget && commit(pendingTarget)}
              disabled={isPending}
            >
              {isPending ? "Changement…" : "Changer la profession"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FieldList({ fields }: { fields: FieldPreview[] }) {
  return (
    <ul className="flex flex-col gap-1.5 rounded-md border border-border-subtle bg-surface-2 p-3">
      {fields.map((field) => (
        <li key={field.label} className="flex flex-wrap items-baseline gap-x-2 text-xs">
          <span className="text-text-muted">{field.label}</span>
          <span className="text-text-primary">{field.value}</span>
        </li>
      ))}
    </ul>
  );
}
