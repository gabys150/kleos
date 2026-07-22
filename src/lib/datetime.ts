import { addDays, subDays } from "date-fns";

/**
 * Formatage temporel du produit.
 *
 * Les dates sont stockées en ISO 8601 UTC ; tout l'affichage se fait en
 * Europe/Paris (journal de décisions CLAUDE.md). La conversion vit ici et
 * nulle part ailleurs — un `new Date().toLocaleString()` posé au hasard dans
 * un composant afficherait le fuseau du serveur, pas celui du cabinet.
 *
 * `Intl` fait ce travail nativement : pas de dépendance de fuseau à ajouter.
 */

const PARIS_TZ = "Europe/Paris";

/** Clé de jour `YYYY-MM-DD` en heure de Paris — base du groupement du flux. */
const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: PARIS_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: PARIS_TZ,
  hour: "2-digit",
  minute: "2-digit",
});

const dayLabelFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: PARIS_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});

export function parisDayKey(value: string | Date): string {
  return dayKeyFormatter.format(new Date(value));
}

/** Décalage réel de Paris à cet instant précis : +01:00 (CET) ou +02:00 (CEST). */
function parisOffsetMs(instant: Date): number {
  const asParis = new Date(instant.toLocaleString("en-US", { timeZone: PARIS_TZ }));
  const asUtc = new Date(instant.toLocaleString("en-US", { timeZone: "UTC" }));
  return asParis.getTime() - asUtc.getTime();
}

/**
 * Instant UTC correspondant à une heure MURALE parisienne, le jour de `day`.
 *
 * « 8h30 à Paris » n'est pas un décalage fixe : c'est 06:30 UTC l'été et
 * 07:30 UTC l'hiver. Coder l'offset en dur produirait des horaires justes en
 * juillet et faux en décembre — on interroge donc le fuseau à l'instant visé.
 */
export function parisWallClockToUtc(day: Date, hour: number, minute = 0): Date {
  const [year = 1970, month = 1, date = 1] = parisDayKey(day).split("-").map(Number);
  const naive = Date.UTC(year, month - 1, date, hour, minute);

  return new Date(naive - parisOffsetMs(new Date(naive)));
}

/** Heure d'une publication, ex. « 14:30 ». */
export function formatParisTime(value: string | Date): string {
  return timeFormatter.format(new Date(value));
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * En-tête de groupe de jour. Les trois jours autour d'aujourd'hui prennent un
 * libellé relatif : dans une file de validation, « Demain » se lit plus vite
 * qu'une date à décoder.
 */
export function formatParisDayLabel(value: string | Date, now: Date = new Date()): string {
  const key = parisDayKey(value);

  if (key === parisDayKey(now)) return "Aujourd'hui";
  if (key === parisDayKey(addDays(now, 1))) return "Demain";
  if (key === parisDayKey(subDays(now, 1))) return "Hier";

  return capitalize(dayLabelFormatter.format(new Date(value)));
}
