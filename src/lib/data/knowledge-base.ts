import { applyProfessionChange } from "@/lib/knowledge-base";
import { knowledgeBaseSchema } from "@/lib/schemas/knowledge-base";
import type {
  KnowledgeBase,
  KnowledgeBaseModuleKey,
  ModuleCompletion,
  Profession,
} from "@/lib/types/knowledge-base";
import { MOCK_KNOWLEDGE_BASE } from "@/lib/mock/knowledge-base";

/**
 * Point de contact unique avec la Base de Connaissance. Mêmes règles que
 * `lib/data/publications.ts` : signatures prêtes pour Supabase, validation
 * Zod au chargement, aucun composant ne touche `lib/mock/`.
 *
 * Les écritures mutent un objet en mémoire du processus serveur : elles ne
 * survivent pas à un redémarrage. C'est assumé — le but est que la boucle
 * complète (saisie → validation → recalcul de la complétude) soit réellement
 * exerçable, pas de simuler une base. Quand Supabase arrivera, seules ces
 * fonctions changeront.
 *
 * L'état vit sur `globalThis`, et NON dans une variable de module.
 * L'App Router bundle les Server Actions et les Server Components dans deux
 * graphes de modules distincts : chacun reçoit sa propre copie du module, si
 * bien qu'une variable de module écrite par une action n'est jamais relue par
 * la page. L'écriture réussit, la lecture renvoie l'ancienne valeur, et rien
 * ne signale l'erreur. `globalThis` est partagé par le processus : c'est le
 * seul point commun aux deux graphes.
 */

const store = globalThis as typeof globalThis & {
  __noesisKnowledgeBase?: KnowledgeBase;
};

function readStore(): KnowledgeBase {
  store.__noesisKnowledgeBase ??= knowledgeBaseSchema.parse(MOCK_KNOWLEDGE_BASE);
  return store.__noesisKnowledgeBase;
}

function writeStore(next: KnowledgeBase): KnowledgeBase {
  store.__noesisKnowledgeBase = next;
  return next;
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
  return readStore();
}

/**
 * Un champ compte comme rempli s'il porte une valeur exploitable : chaîne non
 * vide, liste non vide. `profession` est exclu du calcul — c'est le
 * discriminant du métier, connu d'emblée, pas une case à cocher.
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
  const knowledgeBase = readStore();

  return MODULE_ORDER.map((key) => {
    const { filled, total } = countModule(
      knowledgeBase[key] as unknown as Record<string, unknown>,
    );
    return { key, filled, total, percent: toPercent(filled, total) };
  });
}

/**
 * Complétude globale, en pourcentage. Calculée sur le total des champs et non
 * comme moyenne des modules : un module à trois champs ne doit pas peser
 * autant qu'un module à six.
 */
export async function getKnowledgeBaseCompletion(): Promise<number> {
  const completions = await getModuleCompletions();

  const filled = completions.reduce((sum, module) => sum + module.filled, 0);
  const total = completions.reduce((sum, module) => sum + module.total, 0);

  return toPercent(filled, total);
}

/**
 * Écrit un module. Le résultat repasse par le schéma complet : une écriture
 * qui casserait l'invariant (notamment la cohérence de l'union discriminée du
 * module conformité) échoue ici plutôt que de corrompre la base.
 */
export async function updateKnowledgeBaseModule(
  key: KnowledgeBaseModuleKey,
  values: unknown,
): Promise<KnowledgeBase> {
  return writeStore(
    knowledgeBaseSchema.parse({ ...readStore(), [key]: values }),
  );
}

/**
 * Change la profession déclarée. La logique de mise de côté / restauration
 * vit dans `lib/knowledge-base.ts` sous forme de fonction pure : elle est
 * ainsi vérifiable sans serveur, et l'appelant décide quand confirmer.
 */
export async function updateProfession(target: Profession): Promise<KnowledgeBase> {
  return writeStore(
    knowledgeBaseSchema.parse(applyProfessionChange(readStore(), target)),
  );
}
