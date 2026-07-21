import type { Metadata } from "next";
import { FileText } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Détail de la publication" };

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ publicationId: string }>;
}) {
  const { publicationId } = await params;

  return (
    <PageContainer>
      <PageHeader
        title="Détail de la publication"
        description="Aperçu, champs éditables, commentaire et décision."
      />
      {/* Phase 3 : rendu adaptatif par format via union discriminée. */}
      <EmptyState
        icon={FileText}
        title={`Publication ${publicationId}`}
        description="Le détail adaptatif par format arrive en Phase 3."
      />
    </PageContainer>
  );
}
