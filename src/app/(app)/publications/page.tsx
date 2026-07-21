import type { Metadata } from "next";
import { Inbox } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Publications" };

export default function PublicationsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Publications"
        description="Validez ou demandez une révision avant mise en ligne."
      />
      {/* Phase 3 : StatusTabs, PublicationFeed groupé par jour, filtres partagés. */}
      <EmptyState
        icon={Inbox}
        title="Flux de validation à venir"
        description="La file par statut et le détail adaptatif par format arrivent en Phase 3."
      />
    </PageContainer>
  );
}
