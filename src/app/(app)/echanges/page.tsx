import type { Metadata } from "next";
import { MessagesSquare } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Échanges" };

export default function ConversationsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Échanges"
        description="Vos questions générales et de stratégie avec l'équipe Noesis. Pour une remarque sur un contenu précis, utilisez plutôt le commentaire de la publication concernée."
      />
      {/* Phase 6 : fil de discussion, cible Supabase Realtime. */}
      <EmptyState
        icon={MessagesSquare}
        title="Fil de discussion à venir"
        description="La messagerie arrive en Phase 6."
      />
    </PageContainer>
  );
}
