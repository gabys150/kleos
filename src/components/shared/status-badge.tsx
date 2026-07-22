import { STATUS_COLOR, STATUS_LABEL } from "@/lib/publications";
import type { PublicationStatus } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

/**
 * Badge de statut. Libellés ET couleurs viennent de `lib/publications` : le
 * badge ne possède que sa mise en forme, pour rester aligné avec les
 * vignettes du calendrier.
 */
type StatusBadgeProps = {
  status: PublicationStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const label = STATUS_LABEL[status];
  const color = STATUS_COLOR[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in oklab, ${color} 35%, transparent)`,
        backgroundColor: `color-mix(in oklab, ${color} 12%, transparent)`,
      }}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
