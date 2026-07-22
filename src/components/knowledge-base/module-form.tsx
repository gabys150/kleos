"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { saveModuleAction } from "@/app/(app)/base-de-connaissance/actions";
import {
  ChoiceField,
  NetworkPickerField,
  TextAreaField,
  TextField,
} from "@/components/knowledge-base/fields/simple-fields";
import { TagListField } from "@/components/knowledge-base/fields/tag-list-field";
import {
  getModuleFields,
  getModuleSchema,
} from "@/components/knowledge-base/module-fields";
import { Button } from "@/components/ui/button";
import type { Network } from "@/lib/types/publication";
import type { KnowledgeBaseModuleKey, Profession } from "@/lib/types/knowledge-base";

type Values = Record<string, unknown>;

/**
 * Formulaire d'un module — React Hook Form + Zod.
 *
 * Le resolver reçoit le schéma du domaine, celui-là même que la Server Action
 * rejouera à l'écriture : une seule source de vérité, aucune règle dupliquée
 * côté client qui pourrait diverger. Le serveur reste l'autorité — la
 * validation cliente ne fait qu'éviter un aller-retour et afficher l'erreur
 * au bon champ.
 *
 * Rappel de conception : aucun champ n'est obligatoire. La validation ne
 * porte que sur la FORME d'une valeur saisie (URL, année, SIREN). La
 * complétude encourage, elle ne bloque jamais.
 */
export function ModuleForm({
  moduleKey,
  profession,
  initialValues,
}: {
  moduleKey: KnowledgeBaseModuleKey;
  profession: Profession;
  initialValues: Values;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const fields = getModuleFields(moduleKey, profession);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
  } = useForm<Values>({
    resolver: zodResolver(getModuleSchema(moduleKey)) as Resolver<Values>,
    defaultValues: initialValues,
    mode: "onBlur",
  });

  function onValid(values: Values) {
    startTransition(async () => {
      try {
        await saveModuleAction(moduleKey, values);
        // `reset` avec les valeurs soumises : le formulaire redevient « propre »
        // sans repasser par le serveur, et le bouton se désactive de nouveau.
        reset(values);
        toast.success("Module enregistré", {
          description: "Votre complétude a été recalculée.",
        });
        // Rafraîchit les Server Components : complétude du module, page
        // d'ensemble et Sidebar recalculent ensemble.
        router.refresh();
      } catch {
        toast.error("Enregistrement impossible", {
          description: "Vérifiez les champs saisis, puis réessayez.",
        });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="flex flex-col gap-5">
      {fields.map((field) => {
        const id = `${moduleKey}-${field.name}`;
        const error = errors[field.name]?.message as string | undefined;

        return (
          <Controller
            key={field.name}
            name={field.name}
            control={control}
            render={({ field: rhf }) => {
              switch (field.kind) {
                case "text":
                  return (
                    <TextField
                      id={id}
                      label={field.label}
                      hint={field.hint}
                      placeholder={field.placeholder}
                      error={error}
                      value={(rhf.value as string) ?? ""}
                      onChange={rhf.onChange}
                    />
                  );
                case "textarea":
                  return (
                    <TextAreaField
                      id={id}
                      label={field.label}
                      hint={field.hint}
                      placeholder={field.placeholder}
                      error={error}
                      value={(rhf.value as string) ?? ""}
                      onChange={rhf.onChange}
                    />
                  );
                case "tags":
                  return (
                    <TagListField
                      id={id}
                      label={field.label}
                      hint={field.hint}
                      placeholder={field.placeholder}
                      error={error}
                      value={(rhf.value as string[]) ?? []}
                      onChange={rhf.onChange}
                    />
                  );
                case "choice":
                  return (
                    <ChoiceField
                      id={id}
                      label={field.label}
                      hint={field.hint}
                      options={field.options}
                      error={error}
                      value={(rhf.value as string) ?? ""}
                      onChange={rhf.onChange}
                    />
                  );
                case "networks":
                  return (
                    <NetworkPickerField
                      id={id}
                      label={field.label}
                      hint={field.hint}
                      error={error}
                      value={(rhf.value as Network[]) ?? []}
                      onChange={rhf.onChange}
                    />
                  );
                default: {
                  const exhaustive: never = field;
                  throw new Error(`Champ non géré : ${JSON.stringify(exhaustive)}`);
                }
              }
            }}
          />
        );
      })}

      <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
        {isDirty ? (
          <span className="text-xs text-text-muted">Modifications non enregistrées</span>
        ) : null}
        <Button type="submit" disabled={isPending || !isDirty}>
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
