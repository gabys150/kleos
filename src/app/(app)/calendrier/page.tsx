import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Calendrier" };

export default function CalendarPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Calendrier"
        description="Votre stratégie de publication dans le temps."
      />
      {/* Phase 4 : grille mois/semaine sur date-fns, chips par réseau.
          Rappel : aucun formulaire ici, et pas d'horaire sur la grille. */}
      <EmptyState
        icon={CalendarDays}
        title="Calendrier à venir"
        description="La grille mensuelle et hebdomadaire arrive en Phase 4."
      />
    </PageContainer>
  );
}
