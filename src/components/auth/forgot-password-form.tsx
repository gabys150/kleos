"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";

import { requestPasswordResetAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type RequestPasswordResetInput,
  requestPasswordResetSchema,
} from "@/lib/schemas/auth";

/**
 * Demande de réinitialisation. Après envoi, remplace le formulaire par une
 * confirmation plutôt que de vider les champs : le message générique
 * (succès que l'adresse existe ou non — cf. `requestPasswordResetAction`)
 * doit rester visible, pas disparaître après un nouvel essai involontaire.
 */
export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestPasswordResetInput>({
    resolver: zodResolver(requestPasswordResetSchema),
    defaultValues: { email: "" },
  });

  function onValid(values: RequestPasswordResetInput) {
    startTransition(async () => {
      await requestPasswordResetAction(values);
      setSent(true);
    });
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4 text-center">
        <Mail aria-hidden strokeWidth={1.5} className="size-5 text-text-muted" />
        <p className="text-sm text-text-secondary">
          Si cette adresse est associée à un compte, un lien de réinitialisation
          vient de lui être envoyé.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Adresse e-mail</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="vous@cabinet.fr"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-xs text-danger">{errors.email.message}</p>
        ) : null}
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Envoi…" : "Envoyer le lien"}
      </Button>
    </form>
  );
}
