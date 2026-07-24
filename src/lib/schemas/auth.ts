import { z } from "zod";

/**
 * Schémas de l'authentification — partagés entre la validation client
 * (React Hook Form + `zodResolver`) et la revalidation côté Server Action
 * (une Server Action est une frontière réseau, le typage client n'y survit pas).
 *
 * Distincts des schémas de domaine (`lib/schemas/*`) : ce ne sont pas des
 * entités persistées, mais la forme des entrées de trois formulaires.
 */

export const signInSchema = z.object({
  email: z.email("Adresse e-mail invalide."),
  password: z.string().min(1, "Mot de passe requis."),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const requestPasswordResetSchema = z.object({
  email: z.email("Adresse e-mail invalide."),
});
export type RequestPasswordResetInput = z.infer<typeof requestPasswordResetSchema>;

export const newPasswordSchema = z.object({
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
});
export type NewPasswordInput = z.infer<typeof newPasswordSchema>;
