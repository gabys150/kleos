import {
  Building2,
  Compass,
  GraduationCap,
  Palette,
  Scale,
  Share2,
  Target,
  Volume2,
  type LucideIcon,
} from "lucide-react";

import type {
  ComplianceModule,
  KnowledgeBase,
  KnowledgeBaseModuleKey,
  Profession,
} from "@/lib/types/knowledge-base";

/**
 * Métadonnées d'affichage des 8 modules.
 *
 * Les descriptions disent ce que le champ SERT à produire, pas ce qu'il faut
 * y écrire : sur le module réglementaire en particulier, le portail présente
 * un contenant qui appartient au cabinet.
 */
export const MODULE_META: Record<
  KnowledgeBaseModuleKey,
  { label: string; description: string; icon: LucideIcon }
> = {
  identity: {
    label: "Identité et informations légales",
    description: "Le cabinet, sa forme juridique, ses coordonnées publiques.",
    icon: Building2,
  },
  positioning: {
    label: "Positionnement",
    description: "Ce que vous promettez, et ce qui vous distingue.",
    icon: Compass,
  },
  audience: {
    label: "Cible",
    description: "À qui vous vous adressez, et ce qui les préoccupe.",
    icon: Target,
  },
  voice: {
    label: "Ton et voix",
    description: "Comment vous parlez — et les mots que vous ne voulez pas lire.",
    icon: Volume2,
  },
  expertise: {
    label: "Expertise",
    description: "Vos domaines, vos certifications, vos sujets de prédilection.",
    icon: GraduationCap,
  },
  compliance: {
    label: "Cadre réglementaire",
    description:
      "Vos mentions obligatoires et vos interdits, tels que votre conformité les définit.",
    icon: Scale,
  },
  networks: {
    label: "Réseaux",
    description: "Les réseaux actifs et votre rythme de publication.",
    icon: Share2,
  },
  assets: {
    label: "Assets",
    description: "Logo, couleurs et bibliothèque visuelle du cabinet.",
    icon: Palette,
  },
};

export const PROFESSION_LABEL: Record<Profession, string> = {
  cgp: "Conseil en gestion de patrimoine",
  avocat: "Avocat",
  autre: "Autre profession réglementée",
};

/** Autorité de tutelle affichée en regard du métier, à titre de rappel. */
export const PROFESSION_AUTHORITY: Record<Profession, string> = {
  cgp: "AMF · ACPR · ORIAS",
  avocat: "Ordre des avocats · RIN",
  autre: "Selon votre autorité de tutelle",
};

/* -------------------------------------------------------------------------
   Changement de profession déclarée
   ---------------------------------------------------------------------- */

/** Libellés des champs du module conformité, pour la boîte de confirmation. */
export const COMPLIANCE_FIELD_LABEL: Record<string, string> = {
  oriasNumber: "Numéro ORIAS",
  regulatedStatuses: "Statuts réglementés",
  professionalAssociation: "Association professionnelle",
  barAssociation: "Barreau",
  certifiedSpecializations: "Spécialisations certifiées",
  rinConstraints: "Contraintes RIN retenues",
  regulatorName: "Autorité de tutelle",
  registrationNumber: "Numéro d'enregistrement",
  mandatoryMentions: "Mentions obligatoires",
  prohibitedClaims: "Formulations proscrites",
  complianceContact: "Référent conformité",
};

/** Champs propres à chaque métier — ceux qui ne survivent pas au changement. */
export const PROFESSION_SPECIFIC_FIELDS: Record<Profession, readonly string[]> = {
  cgp: ["oriasNumber", "regulatedStatuses", "professionalAssociation"],
  avocat: ["barAssociation", "certifiedSpecializations", "rinConstraints"],
  autre: ["regulatorName", "registrationNumber"],
};

/** Champs communs, conservés quelle que soit la profession. */
export const SHARED_COMPLIANCE_FIELDS = [
  "mandatoryMentions",
  "prohibitedClaims",
  "complianceContact",
] as const;

export type FieldPreview = { label: string; value: string };

export type ProfessionChangeImpact = {
  /** Champs renseignés qui seront mis de côté. Vide = aucune confirmation. */
  retired: FieldPreview[];
  /** Champs restaurés depuis une précédente déclaration de ce métier. */
  restored: FieldPreview[];
};

function isFilled(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return false;
}

function preview(value: unknown): string {
  return Array.isArray(value) ? value.join(", ") : String(value);
}

function describeFilled(
  source: Record<string, unknown> | undefined,
  fields: readonly string[],
): FieldPreview[] {
  if (!source) return [];

  return fields.flatMap((field) => {
    const value = source[field];
    if (!isFilled(value)) return [];
    return [{ label: COMPLIANCE_FIELD_LABEL[field] ?? field, value: preview(value) }];
  });
}

/**
 * Ce qu'un changement de profession coûterait, AVANT de le faire.
 *
 * On calcule l'impact réel plutôt que d'afficher un avertissement générique :
 * si rien de renseigné n'est menacé, `retired` est vide et l'appelant doit
 * changer sans rien demander. Confirmer à vide dresserait l'utilisateur à
 * cliquer sans lire, et la confirmation ne protégerait plus rien le jour où
 * elle compte.
 */
export function planProfessionChange(
  knowledgeBase: KnowledgeBase,
  target: Profession,
): ProfessionChangeImpact {
  const current = knowledgeBase.compliance;
  if (current.profession === target) return { retired: [], restored: [] };

  return {
    retired: describeFilled(
      current as unknown as Record<string, unknown>,
      PROFESSION_SPECIFIC_FIELDS[current.profession],
    ),
    restored: describeFilled(
      knowledgeBase.retiredCompliance[target] as Record<string, unknown> | undefined,
      PROFESSION_SPECIFIC_FIELDS[target],
    ),
  };
}

/** Valeurs vides d'un métier, quand rien n'a jamais été saisi pour lui. */
function emptyFieldsFor(profession: Profession): Record<string, unknown> {
  switch (profession) {
    case "cgp":
      return { oriasNumber: "", regulatedStatuses: [], professionalAssociation: "" };
    case "avocat":
      return { barAssociation: "", certifiedSpecializations: [], rinConstraints: [] };
    case "autre":
      return { regulatorName: "", registrationNumber: "" };
    default: {
      const exhaustive: never = profession;
      throw new Error(`Profession non gérée : ${String(exhaustive)}`);
    }
  }
}

/**
 * Applique le changement : les champs du métier quitté partent à l'archive,
 * ceux du métier visé en reviennent s'ils existent. Les champs communs ne
 * bougent pas. Aucune valeur n'est détruite.
 */
export function applyProfessionChange(
  knowledgeBase: KnowledgeBase,
  target: Profession,
): KnowledgeBase {
  const current = knowledgeBase.compliance;
  if (current.profession === target) return knowledgeBase;

  const currentFields = PROFESSION_SPECIFIC_FIELDS[current.profession];
  const source = current as unknown as Record<string, unknown>;

  const archived: Record<string, unknown> = {};
  for (const field of currentFields) archived[field] = source[field];

  const shared = {
    mandatoryMentions: current.mandatoryMentions,
    prohibitedClaims: current.prohibitedClaims,
    complianceContact: current.complianceContact,
  };

  const restored =
    (knowledgeBase.retiredCompliance[target] as Record<string, unknown> | undefined) ??
    emptyFieldsFor(target);

  return {
    ...knowledgeBase,
    compliance: {
      profession: target,
      ...shared,
      ...restored,
    } as ComplianceModule,
    retiredCompliance: {
      ...knowledgeBase.retiredCompliance,
      [current.profession]: archived,
      // Le métier visé sort de l'archive : ses valeurs redeviennent actives.
      [target]: undefined,
    },
  };
}
