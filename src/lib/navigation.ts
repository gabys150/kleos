import {
  BookOpen,
  CalendarDays,
  Inbox,
  LayoutDashboard,
  MessagesSquare,
  Settings2,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Clé du compteur affiché en pastille, le cas échéant. */
  badge?: "pendingPublications" | "unreadMessages";
  /** Mots-clés supplémentaires pour la recherche ⌘K. */
  keywords?: string[];
};

/**
 * Navigation primaire — le travail quotidien.
 * L'ordre reflète la fréquence d'usage : le client passe l'essentiel de son
 * temps dans la file « À valider ».
 */
export const PRIMARY_NAV: readonly NavItem[] = [
  {
    href: "/tableau-de-bord",
    label: "Tableau de bord",
    icon: LayoutDashboard,
    keywords: ["accueil", "vue d'ensemble"],
  },
  {
    href: "/publications",
    label: "Publications",
    icon: Inbox,
    badge: "pendingPublications",
    keywords: ["valider", "refuser", "file", "contenus", "programmées"],
  },
  {
    href: "/calendrier",
    label: "Calendrier",
    icon: CalendarDays,
    keywords: ["planning", "agenda", "quand"],
  },
  {
    href: "/base-de-connaissance",
    label: "Base de connaissance",
    // `Library` (rayonnage) se réduit à quatre bâtons illisibles à 16px.
    icon: BookOpen,
    keywords: ["cerveau", "identité", "ton", "conformité", "cabinet"],
  },
  {
    href: "/echanges",
    label: "Échanges",
    icon: MessagesSquare,
    badge: "unreadMessages",
    keywords: ["messages", "discussion", "chat", "question"],
  },
] as const;

/** Navigation secondaire — le paramétrage, consulté épisodiquement. */
export const SECONDARY_NAV: readonly NavItem[] = [
  {
    href: "/profil",
    label: "Profil",
    icon: UserRound,
    keywords: ["compte", "mot de passe", "cabinet"],
  },
  {
    href: "/parametres",
    label: "Paramètres",
    icon: Settings2,
    keywords: ["réseaux", "notifications", "équipe"],
  },
] as const;

export const ALL_NAV: readonly NavItem[] = [...PRIMARY_NAV, ...SECONDARY_NAV];

/**
 * Un lien est actif sur sa route exacte ou sur l'une de ses sous-routes, pour
 * que `/publications/[publicationId]` garde « Publications » allumé.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Titre de page dérivé de l'URL, consommé par la Topbar. */
export function getPageTitle(pathname: string): string {
  const match = ALL_NAV.find((item) => isNavItemActive(pathname, item.href));
  return match?.label ?? "Portail client";
}
