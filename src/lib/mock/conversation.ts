import { addDays } from "date-fns";

import { parisWallClockToUtc } from "@/lib/datetime";

/**
 * Conversation de démonstration avec le Cabinet Martin.
 *
 * Elle illustre le registre attendu : de la stratégie éditoriale et des
 * arbitrages de fond, jamais une remarque sur un visuel précis — celle-là
 * appartient au commentaire de la publication concernée.
 *
 * Deux messages de l'équipe restent non lus, ce qui alimente la pastille de
 * la Sidebar (elle affichait « 2 » en dur jusqu'ici).
 */

const today = new Date();

function at(offsetDays: number, hour: number, minute: number): string {
  return parisWallClockToUtc(addDays(today, offsetDays), hour, minute).toISOString();
}

export const MOCK_CONVERSATION = [
  {
    id: "msg-01",
    workspaceId: "ws-01",
    author: "equipe",
    body: "Bonjour, votre espace est prêt. Nous avons repris les éléments de votre base de connaissance pour calibrer les premières propositions.",
    createdAt: at(-12, 9, 30),
    readByClient: true,
  },
  {
    id: "msg-02",
    workspaceId: "ws-01",
    author: "client",
    body: "Merci. Point d'attention : nous ne voulons rien qui ressemble à une recommandation d'investissement, même implicite.",
    createdAt: at(-12, 14, 5),
    readByClient: true,
  },
  {
    id: "msg-03",
    workspaceId: "ws-01",
    author: "equipe",
    body: "Entendu, c'est encodé dans vos formulations proscrites. Nos contenus resteront pédagogiques, jamais prescriptifs.",
    createdAt: at(-12, 15, 20),
    readByClient: true,
  },
  {
    id: "msg-04",
    workspaceId: "ws-01",
    author: "client",
    body: "Sur le rythme : trois publications par semaine, est-ce tenable côté production ?",
    createdAt: at(-6, 10, 15),
    readByClient: true,
  },
  {
    id: "msg-05",
    workspaceId: "ws-01",
    author: "equipe",
    body: "Oui. Nous proposons deux contenus de fond et un format court chaque semaine. Vous gardez la main sur chacun avant mise en ligne.",
    createdAt: at(-6, 11, 40),
    readByClient: true,
  },
  {
    id: "msg-06",
    workspaceId: "ws-01",
    author: "equipe",
    body: "Nous préparons une série sur la transmission d'entreprise pour la rentrée. Souhaitez-vous que l'on couvre aussi le pacte Dutreil, ou préférez-vous rester sur des sujets plus généralistes ?",
    createdAt: at(-1, 16, 45),
    readByClient: false,
  },
  {
    id: "msg-07",
    workspaceId: "ws-01",
    author: "equipe",
    body: "Autre point : votre référent conformité souhaite-t-il relire les contenus réglementaires avant qu'ils ne vous soient proposés ?",
    createdAt: at(-1, 17, 10),
    readByClient: false,
  },
  // Espace perso : un fil distinct, avec un seul non-lu — la pastille de la
  // Sidebar change donc selon l'espace actif.
  {
    id: "msg-08",
    workspaceId: "ws-02",
    author: "equipe",
    body: "Pour votre espace perso, on part sur un ton plus direct et une ligne éditoriale centrée sur votre regard d'expert. Ça vous convient ?",
    createdAt: at(-4, 10, 0),
    readByClient: true,
  },
  {
    id: "msg-09",
    workspaceId: "ws-02",
    author: "equipe",
    body: "Première proposition de post perso prête à valider dès aujourd'hui.",
    createdAt: at(-1, 9, 15),
    readByClient: false,
  },
];
