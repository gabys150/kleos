"use client";

import { FieldShell } from "@/components/knowledge-base/fields/field-shell";
import { NetworkIcon } from "@/components/shared/network-icon";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NETWORK_LABEL, NETWORKS } from "@/lib/publications";
import type { Network } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

type BaseProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({
  id,
  label,
  hint,
  error,
  placeholder,
  value,
  onChange,
}: BaseProps & {
  placeholder?: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  id,
  label,
  hint,
  error,
  placeholder,
  value,
  onChange,
}: BaseProps & {
  placeholder?: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <Textarea
        id={id}
        rows={3}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

/** Choix unique parmi quelques options — rendu en boutons plutôt qu'en select :
 *  à trois options, tout voir d'un coup vaut mieux qu'un menu à dérouler. */
export function ChoiceField({
  id,
  label,
  hint,
  error,
  options,
  value,
  onChange,
}: BaseProps & {
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(value === option.value ? "" : option.value)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs transition-colors duration-[--duration-fast]",
              value === option.value
                ? "border-border-strong bg-surface-3 text-text-primary"
                : "border-border-subtle text-text-secondary hover:border-border-strong hover:text-text-primary",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </FieldShell>
  );
}

/** Réseaux actifs — mêmes pastilles que le flux et le calendrier. */
export function NetworkPickerField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
}: BaseProps & {
  value: Network[];
  onChange: (next: Network[]) => void;
}) {
  function toggle(network: Network) {
    onChange(
      value.includes(network)
        ? value.filter((entry) => entry !== network)
        : [...value, network],
    );
  }

  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {NETWORKS.map((network) => (
          <button
            key={network}
            type="button"
            aria-pressed={value.includes(network)}
            onClick={() => toggle(network)}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition-colors duration-[--duration-fast]",
              value.includes(network)
                ? "border-border-strong bg-surface-3 text-text-primary"
                : "border-border-subtle text-text-secondary hover:border-border-strong hover:text-text-primary",
            )}
          >
            <NetworkIcon network={network} />
            {NETWORK_LABEL[network]}
          </button>
        ))}
      </div>
    </FieldShell>
  );
}
