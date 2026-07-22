import Link from "next/link";
import { Check } from "lucide-react";

import { MODULE_META } from "@/lib/knowledge-base";
import type { ModuleCompletion } from "@/lib/types/knowledge-base";
import { cn } from "@/lib/utils";

/**
 * Carte d'un module. Elle annonce ce qu'il reste à renseigner sans jamais
 * dramatiser un module vide : « 2 / 6 renseignés » est un état, pas un
 * reproche.
 */
export function ModuleCard({ completion }: { completion: ModuleCompletion }) {
  const { label, description, icon: Icon } = MODULE_META[completion.key];
  const isComplete = completion.filled === completion.total;

  return (
    <Link
      href={`/base-de-connaissance/${completion.key}`}
      className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4 transition-colors duration-[--duration-fast] hover:border-border-strong hover:bg-surface-2"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface-2">
          <Icon aria-hidden strokeWidth={1.5} className="size-4 text-text-muted" />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium text-text-primary">{label}</span>
          <span className="text-xs text-text-secondary">{description}</span>
        </div>

        {isComplete ? (
          <span
            aria-label="Module complet"
            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-muted"
          >
            <Check aria-hidden strokeWidth={2} className="size-3 text-brand" />
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={completion.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Complétude du module ${label}`}
          className="h-1 flex-1 overflow-hidden rounded-full bg-surface-3"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-[--duration-slow] ease-[--ease-out-quint]",
              isComplete ? "bg-brand" : "bg-text-muted",
            )}
            style={{ width: `${completion.percent}%` }}
          />
        </div>
        <span className="shrink-0 text-xs tabular-nums text-text-muted">
          {completion.filled} / {completion.total} renseignés
        </span>
      </div>
    </Link>
  );
}
