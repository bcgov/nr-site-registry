import { formatDateOnlyToIso, parseDateOnlyToUtcDate } from './date.util';

describe('date.util', () => {
  describe('parseDateOnlyToUtcDate', () => {
    it('returns null for null, undefined, empty, or invalid inputs', () => {
      expect(parseDateOnlyToUtcDate(null)).toBeNull();
      expect(parseDateOnlyToUtcDate(undefined)).toBeNull();
      expect(parseDateOnlyToUtcDate('')).toBeNull();
      expect(parseDateOnlyToUtcDate('   ')).toBeNull();
      expect(parseDateOnlyToUtcDate('not-a-date')).toBeNull();
      expect(parseDateOnlyToUtcDate(new Date('invalid'))).toBeNull();
      expect(parseDateOnlyToUtcDate('2024-02-31')).toBeNull();
      expect(parseDateOnlyToUtcDate(20220817 as any)).toBeNull();
    });

    it('preserves calendar date for YYYY-MM-DD and timestamp strings without timezone shift', () => {
      expect(parseDateOnlyToUtcDate('2022-08-17')?.toISOString()).toBe(
        '2022-08-17T00:00:00.000Z',
      );
      expect(parseDateOnlyToUtcDate('2025-01-04 23:45:00')?.toISOString()).toBe(
        '2025-01-04T00:00:00.000Z',
      );
      expect(
        parseDateOnlyToUtcDate('2024-01-26T00:00:00.000Z')?.toISOString(),
      ).toBe('2024-01-26T00:00:00.000Z');
      expect(
        parseDateOnlyToUtcDate('2024-01-26T23:59:59-08:00')?.toISOString(),
      ).toBe('2024-01-26T00:00:00.000Z');
      expect(parseDateOnlyToUtcDate('August 17, 2022')?.toISOString()).toBe(
        '2022-08-17T00:00:00.000Z',
      );
    });

    it('preserves calendar date for UTC midnight Date instances', () => {
      const utcMidnight = new Date('2022-08-17T00:00:00.000Z');
      expect(parseDateOnlyToUtcDate(utcMidnight)?.toISOString()).toBe(
        '2022-08-17T00:00:00.000Z',
      );
    });

    it('preserves local calendar date for non-UTC-midnight Date instances from node-pg', () => {
      const eveningLocal = new Date(2025, 0, 4, 21, 30, 0);
      expect(parseDateOnlyToUtcDate(eveningLocal)?.toISOString()).toBe(
        '2025-01-04T00:00:00.000Z',
      );
    });
  });

  describe('formatDateOnlyToIso', () => {
    it('returns null when input is null', () => {
      expect(formatDateOnlyToIso(null)).toBeNull();
    });

    it('returns UTC midnight ISO string for valid dates', () => {
      expect(formatDateOnlyToIso('2008-07-03')).toBe(
        '2008-07-03T00:00:00.000Z',
      );
    });
  });
});
