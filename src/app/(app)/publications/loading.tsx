import { PublicationListSkeleton } from "@/components/shared/publication-row-skeleton";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicationsLoading() {
  return (
    <PageContainer>
      <PageHeader
        title="Publications"
        description="Validez ou demandez une révision avant mise en ligne."
      />

      <div className="flex flex-col gap-5">
        {/* Silhouette des onglets et des filtres : la page ne doit pas sauter
            quand le contenu réel arrive. */}
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-7 w-full max-w-2xl" />
        <PublicationListSkeleton />
      </div>
    </PageContainer>
  );
}
