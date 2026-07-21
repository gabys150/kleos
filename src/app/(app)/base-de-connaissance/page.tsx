import type { Metadata } from "next";
import { BookOpen } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Base de connaissance" };

export default function KnowledgeBasePage() {
  return (
    <PageContainer>
      <PageHeader
        title="Base de connaissance"
        description="L'identité de votre cabinet, ses limites réglementaires et sa voix. C'est ce qui nourrit la génération de vos contenus."
      />
      {/* Phase 5 : 8 modules, champs conditionnels par profession, CompletionMeter. */}
      <EmptyState
        icon={BookOpen}
        title="Les 8 modules arrivent en Phase 5"
        description="Identité et informations légales, positionnement, cible, ton, expertise, cadre réglementaire, réseaux, assets."
      />
    </PageContainer>
  );
}
