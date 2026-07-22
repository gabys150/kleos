import type { z } from "zod";

import type {
  complianceModuleSchema,
  knowledgeBaseModuleKeySchema,
  knowledgeBaseSchema,
  professionSchema,
} from "@/lib/schemas/knowledge-base";

export type Profession = z.infer<typeof professionSchema>;
export type KnowledgeBase = z.infer<typeof knowledgeBaseSchema>;
export type ComplianceModule = z.infer<typeof complianceModuleSchema>;
export type KnowledgeBaseModuleKey = z.infer<typeof knowledgeBaseModuleKeySchema>;

/** Complétude d'un module : un rapport, jamais un score de réussite. */
export type ModuleCompletion = {
  key: KnowledgeBaseModuleKey;
  filled: number;
  total: number;
  percent: number;
};
