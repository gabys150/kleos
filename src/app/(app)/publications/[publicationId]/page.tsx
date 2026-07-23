import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { CommentComposer } from "@/components/publications/comment-composer";
import { DecisionPanel } from "@/components/publications/decision-panel";
import { DiffusionPanel } from "@/components/publications/diffusion-panel";
import { PublicationComments } from "@/components/publications/publication-comments";
import { PublicationPreview } from "@/components/publications/publication-preview";
import { NetworkStack } from "@/components/shared/network-stack";
import { StatusBadge } from "@/components/shared/status-badge";
import { PageContainer } from "@/components/shared/page-header";
import { listCollaborativeAccountsForWorkspace } from "@/lib/data/collaboration";
import { getPublicationById } from "@/lib/data/publications";
import { formatParisDayLabel, formatParisTime } from "@/lib/datetime";
import { FORMAT_META, getPublicationExcerpt } from "@/lib/publications";
import type { Publication } from "@/lib/types/publication";

export const metadata: Metadata = { title: "Détail de la publication" };

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ publicationId: string }>;
}) {
  const { publicationId } = await params;
  const publication = await getPublicationById(publicationId);

  if (!publication) notFound();

  // Partenaires de l'espace DE LA PUBLICATION (et non de l'espace actif) :
  // robuste si l'on atteint le détail d'une autre vue. La collaboration est
  // scopée par espace, comme les réseaux connectés.
  const collaborativeAccounts = await listCollaborativeAccountsForWorkspace(
    publication.workspaceId,
  );

  // La diffusion s'édite tant que la publication n'est pas partie : à valider
  // ou programmée. Au-delà (publiée, en révision), elle est en lecture.
  const diffusionEditable =
    publication.status === "a-valider" || publication.status === "programmee";

  return (
    <PageContainer>
      <Link
        href="/publications"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors duration-[--duration-fast] hover:text-text-primary"
      >
        <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
        Retour aux publications
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-8">
          <PublicationPreview publication={publication} />

          {/* Surface de discussion attachée à ce contenu. Présente quel que
              soit le statut : commenter n'est pas décider. */}
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-text-primary">Commentaires</h2>
            <PublicationComments comments={publication.comments} />
            <CommentComposer publicationId={publication.id} />
          </section>

          {/* Sous la zone commentaire (ordre demandé) : multi-sélection des
              réseaux, puis la coche « post collaboratif ». */}
          <DiffusionPanel
            publicationId={publication.id}
            networks={publication.networks}
            isCollaborative={publication.isCollaborative}
            collaboratorIds={publication.collaboratorIds}
            collaborativeAccounts={collaborativeAccounts}
            editable={diffusionEditable}
          />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <PublicationMeta publication={publication} />

          {publication.status === "a-valider" ? (
            <DecisionPanel publicationId={publication.id} />
          ) : null}
        </aside>
      </div>
    </PageContainer>
  );
}

function PublicationMeta({ publication }: { publication: Publication }) {
  const { label: formatLabel, icon: FormatIcon } = FORMAT_META[publication.format];

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-1 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-text-primary">
          {getPublicationExcerpt(publication).slice(0, 40)}…
        </span>
      </div>

      <dl className="flex flex-col gap-2.5 text-sm">
        <MetaRow label="Statut">
          <StatusBadge status={publication.status} />
        </MetaRow>

        <MetaRow label={publication.networks.length > 1 ? "Réseaux" : "Réseau"}>
          <NetworkStack networks={publication.networks} className="justify-end" />
        </MetaRow>

        <MetaRow label="Format">
          <span className="flex items-center gap-2 text-text-secondary">
            <FormatIcon aria-hidden strokeWidth={1.5} className="size-4 text-text-muted" />
            {formatLabel}
          </span>
        </MetaRow>

        <MetaRow label={publication.status === "publiee" ? "Publiée le" : "Prévue le"}>
          <time dateTime={publication.scheduledAt} className="text-text-secondary">
            {formatParisDayLabel(publication.scheduledAt)} à{" "}
            {formatParisTime(publication.scheduledAt)}
          </time>
        </MetaRow>
      </dl>
    </div>
  );
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}
