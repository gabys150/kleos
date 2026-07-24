import { getCurrentCabinetId } from "@/lib/data/account";
import { applyProfessionChange } from "@/lib/knowledge-base";
import { knowledgeBaseSchema } from "@/lib/schemas/knowledge-base";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types.generated";
import type {
  KnowledgeBase,
  KnowledgeBaseModuleKey,
  ModuleCompletion,
  Profession,
} from "@/lib/types/knowledge-base";

/**
 * Point de contact unique avec la Base de Connaissance. Persistée sur Supabase,
 * **1 ligne par cabinet** (partagée, hors espace). Modules en JSONB, `profession`
 * en colonne typée (discriminant) tenue cohérente avec le jsonb `compliance` par
 * un CHECK. Validation Zod à la frontière.
 */

type KnowledgeBaseRow = Database["public"]["Tables"]["knowledge_base"]["Row"];

function toKnowledgeBase(row: KnowledgeBaseRow): KnowledgeBase {
  // Le jsonb `compliance` contient déjà `profession` (Zod l'exige) : on le passe
  // tel quel. Le `.parse()` valide la cohérence de l'union discriminée.
  return knowledgeBaseSchema.parse({
    identity: row.identity,
    positioning: row.positioning,
    audience: row.audience,
    voice: row.voice,
    expertise: row.expertise,
    compliance: row.compliance,
    networks: row.networks,
    assets: row.assets,
    retiredCompliance: row.retired_compliance,
  });
}

async function readKnowledgeBaseRow(): Promise<KnowledgeBaseRow> {
  const cabinetId = await getCurrentCabinetId();
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("knowledge_base")
    .select("*")
    .eq("cabinet_id", cabinetId)
    .maybeSingle();
  if (error) throw new Error(`Base de connaissance : ${error.message}`);
  if (!data) {
    throw new Error(
      `Base de connaissance introuvable pour le cabinet ${cabinetId}. ` +
        "Exécutez le seed (pnpm seed).",
    );
  }
  return data;
}

/** Ordre d'affichage des modules — l'identité d'abord, les assets en dernier. */
const MODULE_ORDER: readonly KnowledgeBaseModuleKey[] = [
  "identity",
  "positioning",
  "audience",
  "voice",
  "expertise",
  "compliance",
  "networks",
  "assets",
] as const;

export async function getKnowledgeBase(): Promise<KnowledgeBase> {
  return toKnowledgeBase(await readKnowledgeBaseRow());
}

/**
 * Un champ compte comme rempli s'il porte une valeur exploitable : chaîne non
 * vide, liste non vide. `profession` est exclu — c'est le discriminant du
 * métier, connu d'emblée, pas une case à cocher.
 */
function countModule(module: Record<string, unknown>): { filled: number; total: number } {
  let filled = 0;
  let total = 0;

  for (const [key, value] of Object.entries(module)) {
    if (key === "profession") continue;

    total += 1;
    if (typeof value === "string" && value.trim().length > 0) filled += 1;
    if (Array.isArray(value) && value.length > 0) filled += 1;
  }

  return { filled, total };
}

function toPercent(filled: number, total: number): number {
  return total === 0 ? 0 : Math.round((filled / total) * 100);
}

export async function getModuleCompletions(): Promise<ModuleCompletion[]> {
  const knowledgeBase = await getKnowledgeBase();

  return MODULE_ORDER.map((key) => {
    const { filled, total } = countModule(
      knowledgeBase[key] as unknown as Record<string, unknown>,
    );
    return { key, filled, total, percent: toPercent(filled, total) };
  });
}

/**
 * Complétude globale, en pourcentage. Calculée sur le total des champs et non
 * comme moyenne des modules : un module à trois champs ne doit pas peser autant
 * qu'un module à six.
 */
export async function getKnowledgeBaseCompletion(): Promise<number> {
  const completions = await getModuleCompletions();

  const filled = completions.reduce((sum, module) => sum + module.filled, 0);
  const total = completions.reduce((sum, module) => sum + module.total, 0);

  return toPercent(filled, total);
}

/**
 * Écrit un module. Le résultat repasse par le schéma complet : une écriture qui
 * casserait l'invariant (cohérence de l'union discriminée conformité) échoue ici
 * plutôt que de corrompre la base. Écrit la seule colonne concernée ; pour le
 * module `compliance`, la colonne `profession` est aussi synchronisée.
 */
export async function updateKnowledgeBaseModule(
  key: KnowledgeBaseModuleKey,
  values: unknown,
): Promise<KnowledgeBase> {
  const current = await getKnowledgeBase();
  const merged = knowledgeBaseSchema.parse({ ...current, [key]: values });

  const patch: Database["public"]["Tables"]["knowledge_base"]["Update"] = {
    [key]: merged[key],
  };
  if (key === "compliance") {
    patch.profession = merged.compliance.profession;
  }

  const cabinetId = await getCurrentCabinetId();
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("knowledge_base")
    .update(patch)
    .eq("cabinet_id", cabinetId);
  if (error) throw new Error(`Base de connaissance : ${error.message}`);

  return merged;
}

/**
 * Change la profession déclarée. La mise de côté / restauration des champs
 * inapplicables est calculée par la fonction PURE `applyProfessionChange`
 * (`lib/knowledge-base.ts`) — aucune saisie perdue — puis écrite. Touche trois
 * colonnes (profession, compliance, retired_compliance) en une seule ligne.
 */
export async function updateProfession(target: Profession): Promise<KnowledgeBase> {
  const current = await getKnowledgeBase();
  const next = knowledgeBaseSchema.parse(applyProfessionChange(current, target));

  const cabinetId = await getCurrentCabinetId();
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("knowledge_base")
    .update({
      profession: next.compliance.profession,
      compliance: next.compliance,
      retired_compliance: next.retiredCompliance,
    })
    .eq("cabinet_id", cabinetId);
  if (error) throw new Error(`Changement de profession : ${error.message}`);

  return next;
}
