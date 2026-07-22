import { z } from "zod";

import { networkSchema } from "@/lib/schemas/publication";

/**
 * La Base de Connaissance — le « cerveau » du cabinet. C'est elle qui nourrit
 * la génération de contenu côté back-office.
 *
 * Deux partis pris structurants :
 *
 * 1. **Le cadre réglementaire est une union discriminée sur `profession`.**
 *    Un CGP relève de l'AMF/ACPR et de l'ORIAS ; un avocat de son Ordre et du
 *    RIN. Ce ne sont pas les mêmes champs, et les fondre dans un objet commun
 *    aux champs optionnels reviendrait à laisser saisir un numéro ORIAS à un
 *    avocat.
 *
 * 2. **Nous concevons le contenant, jamais le contenu.** Les mentions et les
 *    interdictions sont des tableaux de chaînes *saisies par le cabinet* : le
 *    texte réglementaire exact appartient au RCCI / à la conformité. Aucune
 *    valeur par défaut n'est proposée ici — ce serait donner un conseil
 *    réglementaire.
 */

const filledString = z.string();
const stringList = z.array(z.string());

/**
 * Validations « vide OU bien formé ».
 *
 * Aucun champ n'est obligatoire : la complétude encourage, elle ne bloque
 * jamais (cf. `CompletionMeter`). Exiger un champ non vide transformerait le
 * « cerveau » en formulaire à remplir d'un trait, ce qu'il n'est pas. En
 * revanche, une valeur SAISIE doit être exploitable par la génération — une
 * URL tronquée produirait un lien mort dans une publication.
 */
function optionalPattern(test: (value: string) => boolean, message: string) {
  return z.string().refine((value) => value.trim() === "" || test(value.trim()), {
    message,
  });
}

const optionalUrl = optionalPattern(
  (value) => /^https?:\/\/[^\s]+\.[^\s]+/.test(value),
  "Indiquez une adresse complète, commençant par http:// ou https://",
);

const optionalYear = optionalPattern((value) => {
  if (!/^\d{4}$/.test(value)) return false;
  const year = Number(value);
  return year >= 1800 && year <= new Date().getFullYear();
}, "Année à quatre chiffres, pas dans le futur.");

const optionalSiren = optionalPattern(
  (value) => /^\d{3}\s?\d{3}\s?\d{3}$/.test(value),
  "Le SIREN comporte neuf chiffres.",
);

export const professionSchema = z.enum(["cgp", "avocat", "autre"]);

/** Module 1 — Identité et informations légales. */
export const identityModuleSchema = z.object({
  cabinetName: filledString,
  legalForm: filledString,
  siren: optionalSiren,
  city: filledString,
  websiteUrl: optionalUrl,
  foundedYear: optionalYear,
});

/** Module 2 — Positionnement. */
export const positioningModuleSchema = z.object({
  promise: filledString,
  differentiators: stringList,
  positioningStatement: filledString,
});

/** Module 3 — Cible. */
export const audienceModuleSchema = z.object({
  segments: stringList,
  patrimonyRange: filledString,
  painPoints: stringList,
});

/** Module 4 — Ton et voix. */
export const voiceModuleSchema = z.object({
  toneAttributes: stringList,
  vocabularyToAvoid: stringList,
  addressForm: z.union([z.enum(["vouvoiement", "tutoiement"]), z.literal("")]),
  emojiPolicy: z.union([z.enum(["aucun", "parcimonie", "libre"]), z.literal("")]),
});

/** Module 5 — Expertise. */
export const expertiseModuleSchema = z.object({
  specialties: stringList,
  certifications: stringList,
  signatureTopics: stringList,
});

/**
 * Module 6 — Cadre réglementaire.
 *
 * Champs communs à toutes les professions : ce que le cabinet s'impose, tel
 * qu'il nous le déclare.
 */
const complianceBaseSchema = z.object({
  /** Mentions que le cabinet impose sur ses publications (fournies par lui). */
  mandatoryMentions: stringList,
  /** Formulations proscrites — promesses de rendement, superlatifs, etc. */
  prohibitedClaims: stringList,
  /** Qui valide la conformité côté cabinet (RCCI, référent). */
  complianceContact: filledString,
});

/**
 * Champs propres à chaque métier, extraits en schémas nommés : ils servent
 * DEUX fois — dans l'union discriminée ci-dessous, et dans l'archive
 * `retiredCompliance`, qui les conserve quand la profession change.
 */
export const cgpFieldsSchema = z.object({
  /** Numéro d'immatriculation ORIAS du cabinet. */
  oriasNumber: filledString,
  /** Statuts détenus : CIF, COA, IOBSP, carte T… tels que déclarés. */
  regulatedStatuses: stringList,
  /** Association professionnelle (CNCGP, ANACOFI, La Compagnie…). */
  professionalAssociation: filledString,
});

export const avocatFieldsSchema = z.object({
  /** Barreau d'inscription. */
  barAssociation: filledString,
  /** Spécialisations certifiées, le cas échéant. */
  certifiedSpecializations: stringList,
  /**
   * Contraintes que le cabinet retient du RIN pour sa communication.
   * Saisies par lui : nous ne présumons pas de leur interprétation.
   */
  rinConstraints: stringList,
});

export const autreFieldsSchema = z.object({
  /** Autorité de tutelle, si le cabinet en relève. */
  regulatorName: filledString,
  /** Numéro d'enregistrement auprès de cette autorité. */
  registrationNumber: filledString,
});

export const complianceModuleSchema = z.discriminatedUnion("profession", [
  complianceBaseSchema.extend({
    profession: z.literal("cgp"),
    ...cgpFieldsSchema.shape,
  }),
  complianceBaseSchema.extend({
    profession: z.literal("avocat"),
    ...avocatFieldsSchema.shape,
  }),
  complianceBaseSchema.extend({
    profession: z.literal("autre"),
    ...autreFieldsSchema.shape,
  }),
]);

/**
 * Champs mis de côté lors d'un changement de profession.
 *
 * Changer de métier ne DÉTRUIT jamais une saisie : les champs devenus
 * inapplicables sont déplacés ici, et restaurés si le cabinet revient à sa
 * profession précédente. Une confirmation mal lue cesse ainsi d'être
 * irréversible. Ces valeurs ne comptent pas dans la complétude — elles ne
 * décrivent plus le cabinet tel qu'il se déclare aujourd'hui.
 */
export const retiredComplianceSchema = z.object({
  cgp: cgpFieldsSchema.optional(),
  avocat: avocatFieldsSchema.optional(),
  autre: autreFieldsSchema.optional(),
});

/** Module 7 — Réseaux. */
export const networksModuleSchema = z.object({
  activeNetworks: z.array(networkSchema),
  publishingRhythm: filledString,
  handles: stringList,
});

/** Module 8 — Assets. */
export const assetsModuleSchema = z.object({
  logoUrl: optionalUrl,
  brandColors: stringList,
  photoLibraryUrl: optionalUrl,
  assetGuidelines: filledString,
});

export const knowledgeBaseSchema = z.object({
  identity: identityModuleSchema,
  positioning: positioningModuleSchema,
  audience: audienceModuleSchema,
  voice: voiceModuleSchema,
  expertise: expertiseModuleSchema,
  compliance: complianceModuleSchema,
  networks: networksModuleSchema,
  assets: assetsModuleSchema,
  /** Hors modules : archive de changement de profession, jamais comptée. */
  retiredCompliance: retiredComplianceSchema,
});

/** Clés de module, dans l'ordre d'affichage. */
export const knowledgeBaseModuleKeySchema = z.enum([
  "identity",
  "positioning",
  "audience",
  "voice",
  "expertise",
  "compliance",
  "networks",
  "assets",
]);
