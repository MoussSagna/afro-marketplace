/*
 * Les formats de dates du site, écrits une seule fois (ménage R2, 20/12/2026).
 *
 * Deux sortes de dates arrivent de l'API :
 * - un **jour** « AAAA-MM-JJ » (date d'un événement, jour d'agenda) : il n'a pas d'heure, on le lit à minuit UTC
 *   et on l'affiche en UTC, pour qu'il ne change jamais de jour, quel que soit le fuseau de l'écran ;
 * - un **instant** ISO en UTC (création d'un compte, d'un avis, d'un invité) : on l'affiche à l'heure de Paris.
 *
 * Les formats de l'app mobile et de `@afro/common` (`formatEventDate`, `formatMessageTime`…) restent dans le paquet
 * commun ; ceux-ci ne servent qu'au site.
 */

const LOCALE = 'fr-FR';
const PARIS = 'Europe/Paris';

const dayFormat = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: 'UTC' });
  return (day: string) => formatter.format(new Date(`${day}T00:00:00Z`));
};

const instantFormat = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: PARIS });
  return (iso: string) => formatter.format(new Date(iso));
};

// ------------------------------------------------------------------ Un jour « AAAA-MM-JJ »

/** « 2027-06-12 » → « samedi 12 juin ». */
export const formatDayLong = dayFormat({ weekday: 'long', day: 'numeric', month: 'long' });

/** « 2027-06-12 » → « sam. 12 juin ». */
export const formatDayShort = dayFormat({ weekday: 'short', day: 'numeric', month: 'short' });

/** « 2027-06-12 » → « sam. 12 juin 2027 ». */
export const formatDayShortWithYear = dayFormat({
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** « 2027-06-12 » → « 12 juin » (« 29 nov. »). */
export const formatDayMonth = dayFormat({ day: 'numeric', month: 'short' });

/** « 2027-02-27 » → « 27 févr. 2027 ». */
export const formatDayMonthYear = dayFormat({ day: 'numeric', month: 'short', year: 'numeric' });

/** « 2027-06-12 » → « juin 2027 ». */
export const formatMonthYear = dayFormat({ month: 'long', year: 'numeric' });

/** « 2027-06-12 » → « juin ». */
export const formatMonthLong = dayFormat({ month: 'long' });

/** « 2027-06-12 » → « sam. ». */
export const formatWeekdayShort = dayFormat({ weekday: 'short' });

/** « 2027-02-12 » → « févr. ». */
export const formatMonthShort = dayFormat({ month: 'short' });

// ------------------------------------------------------------------ Un instant ISO (heure de Paris)

/** « 2026-12-12T10:00:00Z » → « 12 déc. ». */
export const formatInstantDayMonth = instantFormat({ day: 'numeric', month: 'short' });

/** « 2026-12-12T10:00:00Z » → « 12 déc. 2026 ». */
export const formatInstantDayMonthYear = instantFormat({
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** « 2026-12-12T10:00:00Z » → « 12 décembre 2026 ». */
export const formatInstantLong = instantFormat({ day: 'numeric', month: 'long', year: 'numeric' });

/** Met la première lettre en majuscule : « sam. 12 juin » → « Sam. 12 juin ». */
export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
