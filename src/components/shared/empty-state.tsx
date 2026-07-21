import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

/**
 * État vide.
 *
 * Sur un produit premium, un écran vide n'est pas un accident à masquer : c'est
 * une information (« tout est traité ») qui mérite le même soin que le contenu.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border-subtle bg-surface-1/50 px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-10 items-center justify-center rounded-full border border-border-subtle bg-surface-2">
        <Icon aria-hidden strokeWidth={1.5} className="size-4 text-text-muted" />
      </div>
      <p className="text-sm font-medium text-text-primary">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-text-secondary">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
