"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import { FieldShell } from "@/components/knowledge-base/fields/field-shell";
import { Input } from "@/components/ui/input";

/**
 * Liste de valeurs courtes (mentions, interdits, segments, spécialités…).
 *
 * Une liste plutôt qu'un champ libre : la génération de contenu consomme des
 * éléments discrets, et une phrase unique obligerait le back-office à
 * redécouper du texte. La saisie se valide à Entrée — la virgule reste
 * disponible, certaines mentions réglementaires en contenant.
 */
export function TagListField({
  id,
  label,
  hint,
  placeholder,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  hint?: string;
  placeholder?: string;
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const entry = draft.trim();
    if (entry.length === 0) return;
    if (value.includes(entry)) {
      setDraft("");
      return;
    }
    onChange([...value, entry]);
    setDraft("");
  }

  function remove(entry: string) {
    onChange(value.filter((item) => item !== entry));
  }

  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              // Sans ça, Entrée soumettrait le formulaire du module entier.
              event.preventDefault();
              add();
            }
          }}
        />
        <button
          type="button"
          onClick={add}
          disabled={draft.trim().length === 0}
          aria-label={`Ajouter à « ${label} »`}
          className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-primary disabled:opacity-40"
        >
          <Plus aria-hidden strokeWidth={1.5} className="size-4" />
        </button>
      </div>

      {value.length > 0 ? (
        <ul className="mt-1 flex flex-wrap gap-1.5">
          {value.map((entry) => (
            <li key={entry}>
              <span className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-2 py-1 pr-1 pl-2.5 text-xs text-text-secondary">
                {entry}
                <button
                  type="button"
                  onClick={() => remove(entry)}
                  aria-label={`Retirer « ${entry} »`}
                  className="flex size-4 items-center justify-center rounded-full text-text-muted transition-colors duration-[--duration-fast] hover:bg-surface-3 hover:text-text-primary"
                >
                  <X aria-hidden strokeWidth={2} className="size-3" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-xs text-text-muted/70">Aucune entrée pour l&apos;instant.</p>
      )}
    </FieldShell>
  );
}
