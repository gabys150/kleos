import { cn } from "@/lib/utils";

/**
 * Habillage commun à tous les champs : libellé, aide, message d'erreur.
 *
 * L'aide (`hint`) dit à quoi le champ SERT dans la génération de contenu.
 * Sur le module réglementaire elle rappelle, si besoin, que la valeur
 * appartient au cabinet — jamais elle ne suggère quoi écrire.
 */
export function FieldShell({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-text-primary">
        {label}
      </label>
      {hint ? <p className="text-xs text-text-muted">{hint}</p> : null}
      {children}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
