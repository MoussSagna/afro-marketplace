import { describe, expect, it } from 'vitest';
import {
  capitalize,
  formatDayLong,
  formatDayMonth,
  formatDayMonthYear,
  formatDayShort,
  formatDayShortWithYear,
  formatInstantDayMonth,
  formatInstantDayMonthYear,
  formatInstantLong,
  formatMonthShort,
  formatMonthYear,
  formatWeekdayShort,
} from './dates';

describe('un jour « AAAA-MM-JJ »', () => {
  it('écrit le jour dans tous les formats du site', () => {
    expect(formatDayLong('2027-06-12')).toBe('samedi 12 juin');
    expect(formatDayShort('2027-06-12')).toBe('sam. 12 juin');
    expect(formatDayShortWithYear('2027-02-10')).toBe('mer. 10 févr. 2027');
    expect(formatDayMonth('2099-11-29')).toBe('29 nov.');
    expect(formatDayMonthYear('2027-02-27')).toBe('27 févr. 2027');
    expect(formatMonthYear('2027-06-12')).toBe('juin 2027');
    expect(formatWeekdayShort('2027-06-12')).toBe('sam.');
    expect(formatMonthShort('2027-02-12')).toBe('févr.');
  });

  it('ne change jamais de jour (lu et affiché en UTC)', () => {
    expect(formatDayMonth('2027-01-01')).toBe('1 janv.');
    expect(formatDayMonth('2027-12-31')).toBe('31 déc.');
  });
});

describe('un instant ISO', () => {
  it("s'affiche à l'heure de Paris", () => {
    // 23 h 30 UTC le 31 décembre = 0 h 30 le 1er janvier à Paris.
    expect(formatInstantDayMonth('2026-12-31T23:30:00Z')).toBe('1 janv.');
    expect(formatInstantDayMonthYear('2026-12-31T23:30:00Z')).toBe('1 janv. 2027');
    expect(formatInstantLong('2026-12-12T10:00:00Z')).toBe('12 décembre 2026');
  });
});

describe('capitalize', () => {
  it('met la première lettre en majuscule', () => {
    expect(capitalize('sam. 12 juin')).toBe('Sam. 12 juin');
    expect(capitalize('')).toBe('');
  });
});
