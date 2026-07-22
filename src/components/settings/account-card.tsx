"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import { saveMemberNameAction } from "@/app/(app)/parametres/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLE_DESCRIPTION, ROLE_LABEL } from "@/lib/account";
import type { TeamMember } from "@/lib/types/account";

/**
 * Le compte du membre connecté.
 *
 * Le nom est modifiable ; l'adresse e-mail ne l'est pas. Elle identifie le
 * compte auprès de l'authentification, qui n'est pas câblée (`lib/supabase/`
 * lève) — un champ modifiable qui n'enregistrerait rien vaudrait moins qu'un
 * champ honnêtement en lecture seule. Le mot de passe renvoie vers le
 * parcours existant plutôt que d'ouvrir un formulaire sans back-end.
 */
export function AccountCard({ member }: { member: TeamMember }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(member.fullName);
  const [isPending, startTransition] = useTransition();

  const isDirty = fullName.trim() !== member.fullName && fullName.trim().length > 0;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!isDirty) return;

    startTransition(async () => {
      try {
        await saveMemberNameAction(fullName);
        toast.success("Nom mis à jour");
        router.refresh();
      } catch {
        toast.error("Enregistrement impossible");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="account-name" className="text-sm font-medium text-text-primary">
          Nom
        </label>
        <Input
          id="account-name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-text-primary">Adresse e-mail</span>
        <p className="text-sm text-text-secondary">{member.email}</p>
        <p className="text-xs text-text-muted">
          Elle identifie votre compte. Pour en changer, contactez l&apos;équipe Noesis.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-text-primary">Rôle</span>
        <p className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
          <span className="rounded-full border border-border-strong bg-surface-3 px-2 py-0.5 text-xs text-text-primary">
            {ROLE_LABEL[member.role]}
          </span>
          {ROLE_DESCRIPTION[member.role]}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <Link
          href="/mot-de-passe-oublie"
          className="text-sm text-text-secondary underline underline-offset-2 transition-colors duration-[--duration-fast] hover:text-text-primary"
        >
          Modifier mon mot de passe
        </Link>
        <Button type="submit" disabled={!isDirty || isPending}>
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
