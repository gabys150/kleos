import type { Metadata } from "next";
import { Settings2 } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Paramètres" };

export default function SettingsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Paramètres"
        description="Réseaux connectés, notifications et accès de votre équipe."
      />
      {/* Phase 6 */}
      <EmptyState
        icon={Settings2}
        title="Paramètres à venir"
        description="Réseaux connectés, notifications et équipe arrivent en Phase 6."
      />
    </PageContainer>
  );
}
