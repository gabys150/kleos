import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { fr } from "date-fns/locale";

/**
 * Calendrier maison sur date-fns — pas de lib de calendrier tierce.
 *
 * Ce module ne calcule QUE des dates calendaires (des cases de grille), jamais
 * des instants. C'est ce qui le rend insensible au fuseau du serveur : une
 * case porte la clé `YYYY-MM-DD`, et une publication rejoint cette case si son
 * jour parisien (`parisDayKey`) donne la même chaîne. La conversion de fuseau
 * reste ainsi confinée à `lib/datetime.ts`.
 */

/** Semaine française : lundi en première colonne. */
const WEEK_OPTIONS = { weekStartsOn: 1 } as const;

export type CalendarView = "mois" | "semaine";

/** Clé calendaire d'une case, à comparer à `parisDayKey` d'une publication. */
export function cellKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Date d'ancrage depuis l'URL (`?date=YYYY-MM-DD`), sinon aujourd'hui. */
export function parseAnchor(value: string | undefined): Date {
  if (!value) return new Date();

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return new Date();

  const [, year, month, day] = match;
  // Construction par composants : `new Date("2026-07-22")` serait interprété
  // en UTC et pourrait retomber sur la veille selon le fuseau du serveur.
  return new Date(Number(year), Number(month) - 1, Number(day));
}

/**
 * Grille mensuelle complète — semaines entières, y compris les jours des mois
 * voisins qui complètent la première et la dernière ligne.
 */
export function buildMonthGrid(anchor: Date): Date[] {
  const start = startOfWeek(startOfMonth(anchor), WEEK_OPTIONS);
  const end = endOfWeek(endOfMonth(anchor), WEEK_OPTIONS);

  const days: Date[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

export function buildWeekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor, WEEK_OPTIONS);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function buildViewDays(view: CalendarView, anchor: Date): Date[] {
  return view === "mois" ? buildMonthGrid(anchor) : buildWeekDays(anchor);
}

/** Décale l'ancre d'une unité de vue — le pas du bouton précédent/suivant. */
export function shiftAnchor(view: CalendarView, anchor: Date, delta: number): Date {
  return view === "mois" ? addMonths(anchor, delta) : addWeeks(anchor, delta);
}

export function isOutsideMonth(day: Date, anchor: Date): boolean {
  return !isSameMonth(day, anchor);
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Intitulé de la période affichée, ex. « Juillet 2026 » ou « 20 – 26 juillet 2026 ». */
export function formatViewLabel(view: CalendarView, anchor: Date): string {
  if (view === "mois") {
    return capitalize(format(anchor, "LLLL yyyy", { locale: fr }));
  }

  const days = buildWeekDays(anchor);
  const first = days[0];
  const last = days[6];
  if (!first || !last) return "";

  const sameMonth = isSameMonth(first, last);
  const firstLabel = sameMonth
    ? format(first, "d", { locale: fr })
    : format(first, "d MMMM", { locale: fr });

  return `${firstLabel} – ${format(last, "d MMMM yyyy", { locale: fr })}`;
}

/** En-têtes de colonnes : « lun. », « mar. »… dans l'ordre de la semaine. */
export function weekdayHeaders(): string[] {
  return buildWeekDays(new Date()).map((day) =>
    capitalize(format(day, "EEE", { locale: fr })),
  );
}

export function formatDayNumber(day: Date): string {
  return format(day, "d");
}
