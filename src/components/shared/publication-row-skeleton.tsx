import { Skeleton } from "@/components/ui/skeleton";

/**
 * Silhouette d'une ligne du flux (Niveau 1) : réseau, format, texte, heure,
 * statut — les mêmes champs que la ligne réelle, rien de plus.
 */
export function PublicationRowSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border-subtle px-4 py-3">
      <Skeleton className="size-4 shrink-0 rounded-[5px]" />
      <Skeleton className="size-4 shrink-0 rounded-sm" />
      <Skeleton className="h-4 w-48 max-w-[40%]" />
      <Skeleton className="ml-auto h-4 w-10 shrink-0" />
      <Skeleton className="h-5 w-20 shrink-0 rounded-full" />
    </div>
  );
}

type PublicationListSkeletonProps = {
  rows?: number;
};

export function PublicationListSkeleton({ rows = 5 }: PublicationListSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Chargement des publications"
      className="flex flex-col gap-2"
    >
      {Array.from({ length: rows }, (_, index) => (
        <PublicationRowSkeleton key={index} />
      ))}
    </div>
  );
}
