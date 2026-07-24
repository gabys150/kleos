"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { updatePasswordAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type NewPasswordInput, newPasswordSchema } from "@/lib/schemas/auth";

/**
 * Définition du nouveau mot de passe, atteinte uniquement après le clic sur le
 * lien reçu par e-mail (`/auth/callback` a déjà établi la session de
 * récupération). `updatePasswordAction` redirige vers le tableau de bord au
 * succès.
 */
export function NewPasswordForm() {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<NewPasswordInput>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "" },
  });

  function onValid(values: NewPasswordInput) {
    startTransition(async () => {
      const result = await updatePasswordAction(values);
      if ("error" in result) {
        setError("root", { message: result.error });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="password">Nouveau mot de passe</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-xs text-danger">{errors.password.message}</p>
        ) : null}
      </div>

      {errors.root ? (
        <p className="text-sm text-danger" role="alert">
          {errors.root.message}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Enregistrement…" : "Définir le mot de passe"}
      </Button>
    </form>
  );
}
