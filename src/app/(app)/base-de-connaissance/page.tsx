import type { Metadata } from "next";

import { CompletionMeter } from "@/components/knowledge-base/completion-meter";
import { ModuleCard } from "@/components/knowledge-base/module-card";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import {
  getKnowledgeBase,
  getKnowledgeBaseCompletion,
  getModuleCompletions,
} from "@/lib/data/knowledge-base";
import { PROFESSION_AUTHORITY, PROFESSION_LABEL } from "@/lib/knowledge-base";

export const metadata: Metadata = { title: "Base de connaissance" };

export default async function KnowledgeBasePage() {
  const [knowledgeBase, completions, completion] = await Promise.all([
    getKnowledgeBase(),
    getModuleCompletions(),
    getKnowledgeBaseCompletion(),
  ]);

  const { profession } = knowledgeBase.compliance;

  return (
    <PageContainer>
      <PageHeader
        title="Base de connaissance"
        description="L'identité de votre cabinet, ses limites réglementaires et sa voix. C'est ce qui nourrit la génération de vos contenus."
      />

      <div className="flex flex-col gap-6">
        <CompletionMeter
          percent={completion}
          professionLabel={PROFESSION_LABEL[profession]}
          authorityLabel={PROFESSION_AUTHORITY[profession]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          {completions.map((module) => (
            <ModuleCard key={module.key} completion={module} />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
