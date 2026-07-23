"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { saveDiffusionAction } from "@/app/(app)/publications/actions";
import { NetworkIcon } from "@/components/shared/network-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NETWORK_LABEL, NETWORKS } from "@/lib/publications";
import type { CollaborativeAccount } from "@/lib/types/collaboration";
import type { Network } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

/**
 * Panneau « Diffusion » du détail — la multi-sélection de réseaux et le post
 * collaboratif.
 *
 * Placé sous la zone commentaire (ordre demandé). Éditable uniquement pour les
 * statuts encore ouverts (`a-valider`, `programmee`) ; en lecture au-delà, une
 * publication déjà en ligne ne se rediffuse pas depuis ce portail.
 *
 * Deux invariants tenus côté UI, puis revérifiés côté serveur : au moins un
 * réseau, et — si « post collaboratif » est coché — au moins un partenaire.
 */
export function DiffusionPanel({
  publicationId,
  networks: initialNetworks,
  isCollaborative: initialIsCollaborative,
  collaboratorIds: initialCollaboratorIds,
  collaborativeAccounts,
  editable,
}: {
  publicationId: string;
  networks: Network[];
  isCollaborative: boolean;
  collaboratorIds: string[];
  collaborativeAccounts: CollaborativeAccount[];
  editable: boolean;
}) {
  const router = useRouter();
  const [networks, setNetworks] = useState<Network[]>(initialNetworks);
  const [isCollaborative, setIsCollaborative] = useState(initialIsCollaborative);
  const [collaboratorIds, setCollaboratorIds] = useState<string[]>(initialCollaboratorIds);
  const [isPending, startTransition] = useTransition();

  const noNetwork = networks.length === 0;
  const collabWithoutPartner = isCollaborative && collaboratorIds.length === 0;
  const invalid = noNetwork || collabWithoutPartner;

  const isDirty =
    !sameSet(networks, initialNetworks) ||
    isCollaborative !== initialIsCollaborative ||
    !sameSet(collaboratorIds, initialCollaboratorIds);

  function toggleNetwork(network: Network) {
    setNetworks((current) =>
      current.includes(network)
        ? current.filter((entry) => entry !== network)
        : [...current, network],
    );
  }

  function toggleCollaborator(id: string) {
    setCollaboratorIds((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    );
  }

  function onCollaborativeChange(checked: boolean) {
    setIsCollaborative(checked);
    if (!checked) setCollaboratorIds([]);
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (invalid || !isDirty) return;

    startTransition(async () => {
      try {
        await saveDiffusionAction(publicationId, {
          networks,
          isCollaborative,
          collaboratorIds,
        });
        toast.success("Diffusion enregistrée");
        router.refresh();
      } catch {
        toast.error("Enregistrement impossible", {
          description: "Vérifiez la sélection, puis réessayez.",
        });
      }
    });
  }

  // Lecture seule : on montre l'état sans contrôles.
  if (!editable) {
    return (
      <section className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4">
        <h2 className="text-sm font-medium text-text-primary">Diffusion</h2>
        <div className="flex flex-wrap gap-1.5">
          {networks.map((network) => (
            <span
              key={network}
              className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-2 px-2 py-0.5 text-xs text-text-secondary"
            >
              <NetworkIcon network={network} className="size-3" />
              {NETWORK_LABEL[network]}
            </span>
          ))}
        </div>
        {isCollaborative ? (
          <p className="text-xs text-text-muted">
            Post collaboratif ·{" "}
            {collaboratorIds
              .map((id) => collaborativeAccounts.find((a) => a.id === id)?.name ?? id)
              .join(", ")}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface-1 p-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-medium text-text-primary">Diffusion</h2>
        <p className="text-xs text-text-secondary">
          Les réseaux sur lesquels ce contenu sera publié. Pré-cochés selon le
          format, ajustables librement.
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Réseaux de diffusion</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {NETWORKS.map((network) => {
            const checked = networks.includes(network);
            return (
              <button
                type="button"
                key={network}
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleNetwork(network)}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm transition-colors duration-[--duration-fast]",
                  checked
                    ? "border-border-strong bg-surface-3 text-text-primary"
                    : "border-border-subtle text-text-secondary hover:border-border-strong hover:text-text-primary",
                )}
              >
                <NetworkIcon network={network} className="size-3.5" decorative />
                {NETWORK_LABEL[network]}
              </button>
            );
          })}
        </div>
        {noNetwork ? (
          <p role="alert" className="text-xs text-danger">
            Sélectionnez au moins un réseau.
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-border-subtle pt-3">
        <label className="flex items-start gap-2.5">
          <Checkbox
            checked={isCollaborative}
            onCheckedChange={(checked) => onCollaborativeChange(checked === true)}
            className="mt-0.5"
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm text-text-primary">Post collaboratif</span>
            <span className="text-xs text-text-muted">
              Copublié avec un ou plusieurs comptes partenaires.
            </span>
          </span>
        </label>

        {isCollaborative ? (
          <div className="flex flex-col gap-1.5 pl-7">
            {collaborativeAccounts.length === 0 ? (
              <p className="text-xs text-text-muted">
                Aucun compte collaboratif. Ajoutez-en dans votre Profil.
              </p>
            ) : (
              collaborativeAccounts.map((account) => {
                const checked = collaboratorIds.includes(account.id);
                return (
                  <label
                    key={account.id}
                    className="flex items-center gap-2.5 rounded-md border border-border-subtle bg-surface-2 px-2.5 py-2"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleCollaborator(account.id)}
                    />
                    <NetworkIcon network={account.network} className="size-3.5 text-text-muted" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm text-text-primary">
                        {account.name}
                      </span>
                      <span className="truncate text-xs text-text-muted">
                        {account.handle}
                      </span>
                    </span>
                  </label>
                );
              })
            )}
            {collabWithoutPartner ? (
              <p role="alert" className="text-xs text-danger">
                Choisissez au moins un compte partenaire.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-3">
        {isDirty ? (
          <span className="text-xs text-text-muted">Modifications non enregistrées</span>
        ) : null}
        <Button type="submit" disabled={invalid || !isDirty || isPending}>
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((entry) => set.has(entry));
}
