import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Actions alignées à droite (boutons, filtres). */
  actions?: React.ReactNode;
  className?: string;
};

/**
 * En-tête de page. La Topbar porte déjà le nom de la section ; ce titre-ci
 * porte le contexte de la vue et sa description.
 */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-4 pb-6",
        className,
      )}
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold text-text-primary">{title}</h2>
        {description ? (
          <p className="max-w-2xl text-text-secondary">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Conteneur de page : marge et largeur maximale communes à tout le produit. */
export function PageContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-6 py-8", className)}>
      {children}
    </div>
  );
}
