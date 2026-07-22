import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function CalendarLoading() {
  return (
    <PageContainer>
      <PageHeader
        title="Calendrier"
        description="Votre stratégie de publication dans le temps."
      />

      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-8 w-36" />
        </div>
        <Skeleton className="h-7 w-full max-w-2xl" />

        {/* Grille : 6 semaines de 7 cases, la hauteur de la vue mensuelle. */}
        <div
          role="status"
          aria-label="Chargement du calendrier"
          className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border-subtle bg-border-subtle"
        >
          {Array.from({ length: 42 }, (_, index) => (
            <Skeleton key={index} className="h-[104px] rounded-none" />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
