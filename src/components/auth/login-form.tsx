"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { signInAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type SignInInput, signInSchema } from "@/lib/schemas/auth";

/**
 * Formulaire de connexion — React Hook Form + Zod (même schéma que la Server
 * Action, qui reste l'autorité). `signInAction` redirige elle-même en cas de
 * succès (`redirect()` côté serveur) ; en cas d'échec, elle renvoie une erreur
 * générique — jamais « e-mail inconnu » vs « mot de passe incorrect », qui
 * révélerait l'existence d'un compte.
 */
export function LoginForm() {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  function onValid(values: SignInInput) {
    startTransition(async () => {
      const result = await signInAction(values);
      if ("error" in result) {
        setError("root", { message: result.error });
      }
      // Succès : signInAction a déjà redirigé (redirect() lance en interne,
      // ce code n'est donc jamais atteint dans ce cas).
    });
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

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="password">Mot de passe</Label>
          <Link
            href="/mot-de-passe-oublie"
            className="text-xs text-text-muted transition-colors duration-[--duration-fast] hover:text-text-secondary"
          >
            Oublié ?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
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
        {isPending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
