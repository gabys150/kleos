/**
 * Base de Connaissance de démonstration — Cabinet Martin, CGP.
 *
 * Volontairement INCOMPLÈTE : plusieurs champs sont laissés vides pour que la
 * complétude soit un vrai calcul, et que l'UI ait des trous à montrer. Un jeu
 * de démonstration parfait masquerait précisément ce que le module doit
 * mettre en évidence.
 *
 * Le module réglementaire est renseigné a minima : son contenu appartient au
 * RCCI du cabinet, pas à nous.
 */
export const MOCK_KNOWLEDGE_BASE = {
  identity: {
    cabinetName: "Cabinet Martin",
    legalForm: "SAS",
    siren: "824 517 903",
    city: "Bordeaux",
    websiteUrl: "https://cabinet-martin.fr",
    foundedYear: "2011",
  },
  positioning: {
    promise:
      "Un accompagnement patrimonial de long terme, sans produit maison ni objectif de collecte.",
    differentiators: [
      "Honoraires transparents, jamais de rétrocession masquée",
      "Un seul interlocuteur sur toute la durée de la relation",
    ],
    positioningStatement: "",
  },
  audience: {
    segments: ["Dirigeants de PME", "Professions libérales", "Cadres supérieurs"],
    patrimonyRange: "500 k€ – 5 M€",
    painPoints: [],
  },
  voice: {
    toneAttributes: ["Sobre", "Pédagogue", "Factuel"],
    vocabularyToAvoid: ["Opportunité à ne pas manquer", "Rendement garanti"],
    addressForm: "vouvoiement",
    emojiPolicy: "aucun",
  },
  expertise: {
    specialties: [
      "Transmission d'entreprise",
      "Retraite des indépendants",
      "Immobilier locatif",
    ],
    certifications: [],
    signatureTopics: [],
  },
  compliance: {
    profession: "cgp",
    oriasNumber: "13 002 418",
    regulatedStatuses: ["CIF", "COA", "IOBSP"],
    professionalAssociation: "CNCGP",
    mandatoryMentions: [],
    prohibitedClaims: [
      "Toute promesse de performance ou de rendement",
      "Toute comparaison chiffrée avec un confrère",
    ],
    complianceContact: "",
  },
  networks: {
    activeNetworks: ["linkedin", "instagram", "facebook", "x"],
    publishingRhythm: "3 publications par semaine",
    handles: [],
  },
  assets: {
    logoUrl: "",
    brandColors: [],
    photoLibraryUrl: "",
    assetGuidelines: "",
  },
  // Aucun changement de profession n'a encore eu lieu.
  retiredCompliance: {},
};
