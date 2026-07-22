import { addDays } from "date-fns";

import { parisWallClockToUtc } from "@/lib/datetime";

/**
 * Fixtures de démonstration pour le Cabinet Martin (CGP). Composition
 * volontaire : 4 « à valider » (cohérent avec le compteur de la Sidebar),
 * quelques « programmées », l'essentiel en « publiées », et deux « en
 * révision » — chacune avec un commentaire, un refus sans motif ne produisant
 * rien d'exploitable pour la régénération (cf. journal de décisions
 * CLAUDE.md).
 *
 * Les jours sont RELATIFS à aujourd'hui pour que la démo reste vivante
 * (« Demain », « Hier »), mais l'HEURE de chaque publication est explicite :
 * la dériver de l'instant de démarrage donnerait à toutes les fixtures le même
 * horaire, ce qui ne ressemble à aucun plan de publication réel.
 */

const today = new Date();

/** `at(1, 8, 30)` = demain 8h30, heure de Paris. */
function at(offsetDays: number, hour: number, minute: number): string {
  return parisWallClockToUtc(addDays(today, offsetDays), hour, minute).toISOString();
}

export const MOCK_PUBLICATIONS = [
  {
    id: "pub-01",
    network: "linkedin",
    format: "image",
    status: "a-valider",
    scheduledAt: at(1, 8, 30),
    createdAt: at(-1, 15, 20),
    caption:
      "Le PER continue de gagner du terrain auprès des indépendants. Un point sur les arbitrages à envisager avant la fin d'année.",
    mediaUrl: "/mock/publications/per-2026.jpg",
    comments: [],
  },
  {
    id: "pub-02",
    network: "instagram",
    format: "carousel",
    status: "a-valider",
    scheduledAt: at(2, 12, 15),
    createdAt: at(-1, 16, 40),
    caption: "5 idées reçues sur l'assurance-vie, en carrousel.",
    mediaUrls: [
      "/mock/publications/av-idee-1.jpg",
      "/mock/publications/av-idee-2.jpg",
      "/mock/publications/av-idee-3.jpg",
    ],
    comments: [],
  },
  {
    id: "pub-03",
    network: "facebook",
    format: "texte",
    status: "a-valider",
    scheduledAt: at(3, 17, 45),
    createdAt: at(-2, 11, 5),
    body: "Diversifier son patrimoine ne se résume pas à multiplier les supports : c'est avant tout une question de cohérence avec ses objectifs de vie. On en parle cette semaine avec nos clients.",
    comments: [],
  },
  {
    id: "pub-04",
    network: "linkedin",
    format: "video",
    status: "a-valider",
    scheduledAt: at(2, 9, 0),
    createdAt: at(-2, 14, 30),
    caption: "60 secondes pour comprendre la loi Madelin et ses évolutions.",
    mediaUrl: "/mock/publications/madelin.mp4",
    thumbnailUrl: "/mock/publications/madelin-thumb.jpg",
    comments: [],
  },
  {
    id: "pub-05",
    network: "x",
    format: "image",
    status: "programmee",
    scheduledAt: at(4, 7, 50),
    createdAt: at(-3, 9, 15),
    caption: "Immobilier locatif : les points de vigilance avant d'investir.",
    mediaUrl: "/mock/publications/immo-locatif.jpg",
    comments: [],
  },
  {
    id: "pub-06",
    network: "linkedin",
    format: "carousel",
    status: "programmee",
    scheduledAt: at(5, 8, 15),
    createdAt: at(-3, 10, 45),
    caption: "Transmission de patrimoine : les 4 dispositifs à connaître.",
    mediaUrls: [
      "/mock/publications/transmission-1.jpg",
      "/mock/publications/transmission-2.jpg",
    ],
    comments: [],
  },
  // Journée chargée volontaire (J+5) : cinq publications le même jour, pour
  // que la grille mensuelle exerce réellement son débordement « +N autres »
  // au lieu de laisser ce chemin non couvert.
  {
    id: "pub-17",
    network: "instagram",
    format: "image",
    status: "programmee",
    scheduledAt: at(5, 10, 30),
    createdAt: at(-3, 11, 5),
    caption: "Épargne salariale : ce que beaucoup de dirigeants ignorent encore.",
    mediaUrl: "/mock/publications/epargne-salariale.jpg",
    comments: [],
  },
  {
    id: "pub-18",
    network: "facebook",
    format: "texte",
    status: "programmee",
    scheduledAt: at(5, 12, 45),
    createdAt: at(-3, 11, 30),
    body: "Trois questions à se poser avant d'arbitrer son contrat d'assurance-vie cette année.",
    comments: [],
  },
  {
    id: "pub-19",
    network: "x",
    format: "texte",
    status: "programmee",
    scheduledAt: at(5, 15, 20),
    createdAt: at(-3, 12, 15),
    body: "Le calendrier fiscal de la rentrée est en ligne sur notre site.",
    comments: [],
  },
  {
    id: "pub-20",
    network: "linkedin",
    format: "image",
    status: "programmee",
    scheduledAt: at(5, 17, 0),
    createdAt: at(-3, 13, 40),
    caption: "Nos équipes s'agrandissent : bienvenue à nos deux nouveaux conseillers.",
    mediaUrl: "/mock/publications/recrutement.jpg",
    comments: [],
  },
  {
    id: "pub-07",
    network: "instagram",
    format: "image",
    status: "programmee",
    scheduledAt: at(6, 18, 30),
    createdAt: at(-4, 17, 10),
    caption: "Rentrée patrimoniale : par où commencer ?",
    mediaUrl: "/mock/publications/rentree.jpg",
    comments: [],
  },
  {
    id: "pub-08",
    network: "linkedin",
    format: "image",
    status: "publiee",
    scheduledAt: at(-3, 9, 20),
    createdAt: at(-6, 13, 0),
    caption: "Merci à tous pour votre présence à notre webinaire fiscalité.",
    mediaUrl: "/mock/publications/webinaire.jpg",
    comments: [
      {
        id: "cmt-08-1",
        author: "client",
        body: "Belle synthèse, merci à l'équipe.",
        createdAt: at(-2, 10, 30),
      },
    ],
  },
  {
    id: "pub-09",
    network: "facebook",
    format: "video",
    status: "publiee",
    scheduledAt: at(-5, 16, 0),
    createdAt: at(-8, 11, 20),
    caption: "Notre équipe se présente en vidéo.",
    mediaUrl: "/mock/publications/equipe.mp4",
    thumbnailUrl: "/mock/publications/equipe-thumb.jpg",
    comments: [],
  },
  {
    id: "pub-10",
    network: "instagram",
    format: "carousel",
    status: "publiee",
    scheduledAt: at(-7, 12, 40),
    createdAt: at(-9, 15, 45),
    caption: "Notre méthode en 3 étapes.",
    mediaUrls: [
      "/mock/publications/methode-1.jpg",
      "/mock/publications/methode-2.jpg",
      "/mock/publications/methode-3.jpg",
    ],
    comments: [],
  },
  {
    id: "pub-11",
    network: "x",
    format: "texte",
    status: "publiee",
    scheduledAt: at(-10, 7, 35),
    createdAt: at(-12, 9, 50),
    body: "Rappel : la date limite pour les versements PER déductibles approche.",
    comments: [],
  },
  {
    id: "pub-12",
    network: "linkedin",
    format: "texte",
    status: "en-revision",
    scheduledAt: at(-1, 10, 5),
    createdAt: at(-4, 16, 15),
    body: "Pourquoi 2026 est l'année idéale pour investir en bourse.",
    comments: [
      {
        id: "cmt-12-1",
        author: "client",
        body: "Formulation trop affirmative sur la performance attendue — à reformuler de façon plus neutre avant nouvelle proposition.",
        createdAt: at(-1, 11, 40),
      },
    ],
  },
  {
    id: "pub-13",
    network: "instagram",
    format: "image",
    status: "en-revision",
    scheduledAt: at(-2, 19, 10),
    createdAt: at(-5, 14, 25),
    caption: "Le visage caché de la fiscalité française.",
    mediaUrl: "/mock/publications/fiscalite-visuel.jpg",
    comments: [
      {
        id: "cmt-13-1",
        author: "client",
        body: "Angle trop polémique pour notre positionnement. On repart sur un ton plus factuel.",
        createdAt: at(-2, 20, 5),
      },
    ],
  },
  {
    id: "pub-14",
    network: "facebook",
    format: "carousel",
    status: "publiee",
    scheduledAt: at(-12, 15, 25),
    createdAt: at(-14, 10, 0),
    caption: "Nos bureaux en images.",
    mediaUrls: [
      "/mock/publications/bureaux-1.jpg",
      "/mock/publications/bureaux-2.jpg",
    ],
    comments: [],
  },
  {
    id: "pub-15",
    network: "linkedin",
    format: "video",
    status: "publiee",
    scheduledAt: at(-14, 11, 0),
    createdAt: at(-16, 9, 30),
    caption: "Retour sur notre intervention à la convention CGP 2026.",
    mediaUrl: "/mock/publications/convention.mp4",
    thumbnailUrl: "/mock/publications/convention-thumb.jpg",
    comments: [],
  },
  {
    id: "pub-16",
    network: "x",
    format: "image",
    status: "publiee",
    scheduledAt: at(-1, 8, 5),
    createdAt: at(-3, 12, 10),
    caption: "Bonne nouvelle semaine à tous nos clients et partenaires.",
    mediaUrl: "/mock/publications/semaine.jpg",
    comments: [],
  },
];
