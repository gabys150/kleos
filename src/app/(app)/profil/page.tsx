import type { Metadata } from "next";
import { UserRound } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Profil" };

export default function ProfilePage() {
  return (
    <PageContainer>
      <PageHeader
        title="Profil"
        description="Vos identifiants de connexion et les informations de votre cabinet."
      />
      {/* Phase 6 */}
      <EmptyState
        icon={UserRound}
        title="Profil à venir"
        description="Identifiants et informations du cabinet arrivent en Phase 6."
      />
    </PageContainer>
  );
}
