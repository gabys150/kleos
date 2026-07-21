import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CalendarClock, Inbox, BookOpen } from "lucide-react";

import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getShellSummary } from "@/lib/data/shell";

export const metadata: Metadata = { title: "Tableau de bord" };

/**
 * Vue d'orientation, délibérément légère : trois repères et une porte d'entrée
 * vers le triage. Les KPIs de performance (Metricool) relèvent d'une phase
 * ultérieure et n'ont pas leur place ici.
 */
export default async function DashboardPage() {
  const summary = await getShellSummary();

  return (
    <PageContainer>
      <PageHeader
        title="Bonjour, Cabinet Martin"
        description="Voici l'état de votre stratégie de publication."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Tile
          icon={Inbox}
          value={String(summary.pendingPublications)}
          label="publications à valider"
          href="/publications"
          cta="Reprendre le triage"
          highlight
        />
        <Tile
          icon={CalendarClock}
          value="—"
          label="prochaine publication"
          href="/calendrier"
          cta="Voir le calendrier"
        />
        <Tile
          icon={BookOpen}
          value={`${summary.knowledgeBaseCompletion} %`}
          label="base de connaissance complétée"
          href="/base-de-connaissance"
          cta="Compléter"
        />
      </div>
    </PageContainer>
  );
}

function Tile({
  icon: Icon,
  value,
  label,
  href,
  cta,
  highlight = false,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  value: string;
  label: string;
  href: string;
  cta: string;
  highlight?: boolean;
}) {
  return (
    <Card className="transition-colors duration-[--duration-fast] hover:border-border-strong">
      <CardContent className="flex h-full flex-col gap-4">
        <Icon
          strokeWidth={1.5}
          className={highlight ? "size-4 text-brand" : "size-4 text-text-muted"}
        />
        <div>
          <p className="text-3xl font-semibold tabular-nums text-text-primary">
            {value}
          </p>
          <p className="mt-1 text-sm text-text-secondary">{label}</p>
        </div>
        <Link
          href={href}
          className="group mt-auto inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors duration-[--duration-fast] hover:text-brand"
        >
          {cta}
          <ArrowRight
            aria-hidden
            strokeWidth={1.5}
            className="size-3.5 transition-transform duration-[--duration-fast] group-hover:translate-x-0.5"
          />
        </Link>
      </CardContent>
    </Card>
  );
}
