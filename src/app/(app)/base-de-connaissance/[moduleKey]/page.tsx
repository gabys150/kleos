import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

import { ModuleForm } from "@/components/knowledge-base/module-form";
import { PageContainer } from "@/components/shared/page-header";
import {
  getKnowledgeBase,
  getModuleCompletions,
} from "@/lib/data/knowledge-base";
import { MODULE_META, PROFESSION_AUTHORITY, PROFESSION_LABEL } from "@/lib/knowledge-base";
import { knowledgeBaseModuleKeySchema } from "@/lib/schemas/knowledge-base";

export const metadata: Metadata = { title: "Base de connaissance" };

export default async function KnowledgeBaseModulePage({
  params,
}: {
  params: Promise<{ moduleKey: string }>;
}) {
  const { moduleKey: rawKey } = await params;

  const parsed = knowledgeBaseModuleKeySchema.safeParse(rawKey);
  if (!parsed.success) notFound();
  const moduleKey = parsed.data;

  const [knowledgeBase, completions] = await Promise.all([
    getKnowledgeBase(),
    getModuleCompletions(),
  ]);

  const meta = MODULE_META[moduleKey];
  const completion = completions.find((entry) => entry.key === moduleKey);
  const { profession } = knowledgeBase.compliance;

  return (
    <PageContainer>
      <Link
        href="/base-de-connaissance"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors duration-[--duration-fast] hover:text-text-primary"
      >
        <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
        Retour à la base de connaissance
      </Link>

      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-2xl font-semibold text-text-primary">{meta.label}</h1>
            {completion ? (
              <span className="text-sm tabular-nums text-text-secondary">
                {completion.filled} / {completion.total} renseignés
              </span>
            ) : null}
          </div>
          <p className="text-text-secondary">{meta.description}</p>

          {completion ? (
            <div
              role="progressbar"
              aria-valuenow={completion.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Complétude du module ${meta.label}`}
              className="mt-1 h-1 w-full overflow-hidden rounded-full bg-surface-3"
            >
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-[--duration-slow] ease-[--ease-out-quint]"
                style={{ width: `${completion.percent}%` }}
              />
            </div>
          ) : null}
        </header>

        {/* La profession pilote la forme de ce module. Elle s'affiche donc ici,
            mais ne s'y modifie pas : un seul point d'écriture, dans Profil,
            derrière la confirmation de mise de côté. */}
        {moduleKey === "compliance" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-2 p-4">
            <div className="flex flex-col gap-0.5">
              <span className="flex items-center gap-1.5 text-xs text-text-muted">
                <Lock aria-hidden strokeWidth={1.5} className="size-3" />
                Profession déclarée
              </span>
              <span className="text-sm text-text-primary">
                {PROFESSION_LABEL[profession]}
              </span>
              <span className="text-xs text-text-muted">
                {PROFESSION_AUTHORITY[profession]}
              </span>
            </div>
            <Link
              href="/profil"
              className="rounded-md border border-border-subtle px-3 py-1.5 text-xs text-text-secondary transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-primary"
            >
              Modifier dans Profil
            </Link>
          </div>
        ) : null}

        <ModuleForm
          moduleKey={moduleKey}
          profession={profession}
          initialValues={knowledgeBase[moduleKey] as Record<string, unknown>}
        />
      </div>
    </PageContainer>
  );
}
