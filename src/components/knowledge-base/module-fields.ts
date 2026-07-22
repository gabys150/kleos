import type { z } from "zod";

import {
  assetsModuleSchema,
  audienceModuleSchema,
  complianceModuleSchema,
  expertiseModuleSchema,
  identityModuleSchema,
  networksModuleSchema,
  positioningModuleSchema,
  voiceModuleSchema,
} from "@/lib/schemas/knowledge-base";
import type { KnowledgeBaseModuleKey, Profession } from "@/lib/types/knowledge-base";

/**
 * Description déclarative des champs de chaque module.
 *
 * Sept modules sur huit sont des objets plats : les décrire en données plutôt
 * qu'en JSX évite huit formulaires quasi identiques à maintenir. Le module
 * conformité, lui, dépend de la profession — d'où une fonction et non une
 * constante.
 *
 * Les `hint` disent à quoi le champ sert. Sur la conformité, ils rappellent
 * que la valeur appartient au cabinet : le portail fournit le contenant, le
 * texte réglementaire vient du RCCI.
 */
export type FieldDescriptor =
  | { kind: "text"; name: string; label: string; hint?: string; placeholder?: string }
  | { kind: "textarea"; name: string; label: string; hint?: string; placeholder?: string }
  | { kind: "tags"; name: string; label: string; hint?: string; placeholder?: string }
  | {
      kind: "choice";
      name: string;
      label: string;
      hint?: string;
      options: readonly { value: string; label: string }[];
    }
  | { kind: "networks"; name: string; label: string; hint?: string };

const IDENTITY_FIELDS: FieldDescriptor[] = [
  { kind: "text", name: "cabinetName", label: "Nom du cabinet", placeholder: "Cabinet Martin" },
  { kind: "text", name: "legalForm", label: "Forme juridique", placeholder: "SAS, SARL, SELARL…" },
  { kind: "text", name: "siren", label: "SIREN", placeholder: "824 517 903" },
  { kind: "text", name: "city", label: "Ville", placeholder: "Bordeaux" },
  {
    kind: "text",
    name: "websiteUrl",
    label: "Site web",
    hint: "Repris dans les publications qui renvoient vers votre site.",
    placeholder: "https://",
  },
  { kind: "text", name: "foundedYear", label: "Année de création", placeholder: "2011" },
];

const POSITIONING_FIELDS: FieldDescriptor[] = [
  {
    kind: "textarea",
    name: "promise",
    label: "Votre promesse",
    hint: "Ce que vos clients obtiennent en travaillant avec vous.",
  },
  {
    kind: "tags",
    name: "differentiators",
    label: "Ce qui vous distingue",
    hint: "Un élément par entrée — ils sont réutilisés séparément.",
    placeholder: "Honoraires transparents…",
  },
  {
    kind: "textarea",
    name: "positioningStatement",
    label: "Phrase de positionnement",
    hint: "La formule que vous employez pour vous présenter en une ligne.",
  },
];

const AUDIENCE_FIELDS: FieldDescriptor[] = [
  {
    kind: "tags",
    name: "segments",
    label: "Segments de clientèle",
    placeholder: "Dirigeants de PME…",
  },
  {
    kind: "text",
    name: "patrimonyRange",
    label: "Patrimoine type",
    placeholder: "500 k€ – 5 M€",
  },
  {
    kind: "tags",
    name: "painPoints",
    label: "Préoccupations principales",
    hint: "Les questions que vos clients posent réellement.",
    placeholder: "Préparer la cession de mon entreprise…",
  },
];

const VOICE_FIELDS: FieldDescriptor[] = [
  {
    kind: "tags",
    name: "toneAttributes",
    label: "Attributs de ton",
    placeholder: "Sobre, pédagogue…",
  },
  {
    kind: "tags",
    name: "vocabularyToAvoid",
    label: "Vocabulaire à proscrire",
    hint: "Les formulations que vous ne voulez jamais lire sous votre nom.",
    placeholder: "Opportunité à ne pas manquer…",
  },
  {
    kind: "choice",
    name: "addressForm",
    label: "Forme d'adresse",
    options: [
      { value: "vouvoiement", label: "Vouvoiement" },
      { value: "tutoiement", label: "Tutoiement" },
    ],
  },
  {
    kind: "choice",
    name: "emojiPolicy",
    label: "Emojis",
    options: [
      { value: "aucun", label: "Aucun" },
      { value: "parcimonie", label: "Avec parcimonie" },
      { value: "libre", label: "Libre" },
    ],
  },
];

const EXPERTISE_FIELDS: FieldDescriptor[] = [
  { kind: "tags", name: "specialties", label: "Domaines d'expertise", placeholder: "Transmission d'entreprise…" },
  { kind: "tags", name: "certifications", label: "Certifications", placeholder: "CGPC, CFA…" },
  {
    kind: "tags",
    name: "signatureTopics",
    label: "Sujets de prédilection",
    hint: "Les thèmes sur lesquels vous voulez être identifié.",
  },
];

const NETWORKS_FIELDS: FieldDescriptor[] = [
  { kind: "networks", name: "activeNetworks", label: "Réseaux actifs" },
  {
    kind: "text",
    name: "publishingRhythm",
    label: "Rythme de publication",
    placeholder: "3 publications par semaine",
  },
  {
    kind: "tags",
    name: "handles",
    label: "Comptes",
    hint: "Vos identifiants sur chaque réseau.",
    placeholder: "@cabinetmartin",
  },
];

const ASSETS_FIELDS: FieldDescriptor[] = [
  { kind: "text", name: "logoUrl", label: "Logo", placeholder: "Lien vers votre logo" },
  {
    kind: "tags",
    name: "brandColors",
    label: "Couleurs de marque",
    placeholder: "#0A4F96",
  },
  {
    kind: "text",
    name: "photoLibraryUrl",
    label: "Bibliothèque visuelle",
    placeholder: "Lien vers vos photos",
  },
  {
    kind: "textarea",
    name: "assetGuidelines",
    label: "Consignes visuelles",
    hint: "Ce qu'il faut respecter ou éviter dans vos visuels.",
  },
];

/** Champs communs du module conformité, présents pour toutes les professions. */
const SHARED_COMPLIANCE_FIELDS: FieldDescriptor[] = [
  {
    kind: "tags",
    name: "mandatoryMentions",
    label: "Mentions obligatoires",
    hint: "Telles que votre conformité les a formulées. Nous les reproduisons à l'identique, sans les interpréter.",
    placeholder: "Coller une mention…",
  },
  {
    kind: "tags",
    name: "prohibitedClaims",
    label: "Formulations proscrites",
    hint: "Ce qui ne doit jamais apparaître dans vos publications.",
    placeholder: "Toute promesse de rendement…",
  },
  {
    kind: "text",
    name: "complianceContact",
    label: "Référent conformité",
    hint: "Qui valide la conformité côté cabinet (RCCI, référent désigné).",
    placeholder: "Nom et fonction",
  },
];

/**
 * Champs du module conformité pour une profession donnée. Le `switch` est
 * exhaustif : ajouter une profession sans décrire ses champs casse la
 * compilation.
 */
export function getComplianceFields(profession: Profession): FieldDescriptor[] {
  switch (profession) {
    case "cgp":
      return [
        {
          kind: "text",
          name: "oriasNumber",
          label: "Numéro ORIAS",
          hint: "Votre immatriculation au registre unique des intermédiaires.",
          placeholder: "13 002 418",
        },
        {
          kind: "tags",
          name: "regulatedStatuses",
          label: "Statuts réglementés",
          hint: "Les statuts que vous détenez, tels que déclarés à l'ORIAS.",
          placeholder: "CIF, COA, IOBSP…",
        },
        {
          kind: "text",
          name: "professionalAssociation",
          label: "Association professionnelle",
          placeholder: "CNCGP, ANACOFI…",
        },
        ...SHARED_COMPLIANCE_FIELDS,
      ];
    case "avocat":
      return [
        { kind: "text", name: "barAssociation", label: "Barreau", placeholder: "Barreau de Bordeaux" },
        {
          kind: "tags",
          name: "certifiedSpecializations",
          label: "Spécialisations certifiées",
          placeholder: "Droit fiscal…",
        },
        {
          kind: "tags",
          name: "rinConstraints",
          label: "Contraintes RIN retenues",
          hint: "Les contraintes que vous retenez du Règlement Intérieur National pour votre communication.",
        },
        ...SHARED_COMPLIANCE_FIELDS,
      ];
    case "autre":
      return [
        { kind: "text", name: "regulatorName", label: "Autorité de tutelle" },
        { kind: "text", name: "registrationNumber", label: "Numéro d'enregistrement" },
        ...SHARED_COMPLIANCE_FIELDS,
      ];
    default: {
      const exhaustive: never = profession;
      throw new Error(`Profession non gérée : ${String(exhaustive)}`);
    }
  }
}

const FLAT_MODULE_FIELDS: Record<
  Exclude<KnowledgeBaseModuleKey, "compliance">,
  FieldDescriptor[]
> = {
  identity: IDENTITY_FIELDS,
  positioning: POSITIONING_FIELDS,
  audience: AUDIENCE_FIELDS,
  voice: VOICE_FIELDS,
  expertise: EXPERTISE_FIELDS,
  networks: NETWORKS_FIELDS,
  assets: ASSETS_FIELDS,
};

export function getModuleFields(
  key: KnowledgeBaseModuleKey,
  profession: Profession,
): FieldDescriptor[] {
  return key === "compliance"
    ? getComplianceFields(profession)
    : FLAT_MODULE_FIELDS[key];
}

/**
 * Type commun aux huit schémas de module, tel que `zodResolver` l'attend :
 * un objet de champs. Les schémas concrets ont chacun leur forme précise ;
 * les réunir sous un même type est nécessaire pour les sélectionner
 * dynamiquement, et c'est sans risque — le schéma exact est rejoué côté
 * serveur, où le typage n'est pas effacé.
 */
export type ModuleSchema = z.ZodType<Record<string, unknown>, Record<string, unknown>>;

function pickModuleSchema(key: KnowledgeBaseModuleKey): z.ZodTypeAny {
  switch (key) {
    case "identity":
      return identityModuleSchema;
    case "positioning":
      return positioningModuleSchema;
    case "audience":
      return audienceModuleSchema;
    case "voice":
      return voiceModuleSchema;
    case "expertise":
      return expertiseModuleSchema;
    case "compliance":
      return complianceModuleSchema;
    case "networks":
      return networksModuleSchema;
    case "assets":
      return assetsModuleSchema;
    default: {
      const exhaustive: never = key;
      throw new Error(`Module non géré : ${String(exhaustive)}`);
    }
  }
}

/**
 * Schéma Zod du module, pour `zodResolver`.
 *
 * Le formulaire valide côté client avec EXACTEMENT le schéma que la Server
 * Action rejouera à l'écriture : une seule source de vérité, pas de règles
 * dupliquées qui divergeraient. Le module conformité renvoie l'union
 * discriminée complète — `profession` fait partie des valeurs soumises et
 * sélectionne la branche.
 */
export function getModuleSchema(key: KnowledgeBaseModuleKey): ModuleSchema {
  return pickModuleSchema(key) as unknown as ModuleSchema;
}
