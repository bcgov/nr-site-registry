import { formatDate, parseDate } from './utility';

describe('utility date helpers', () => {
  describe('parseDate', () => {
    it('returns null for null, empty, or invalid values', () => {
      expect(parseDate(null)).toBeNull();
      expect(parseDate('')).toBeNull();
      expect(parseDate('not-a-date')).toBeNull();
      expect(parseDate('2024-02-31')).toBeNull();
    });

    it('preserves calendar date for date-only and ISO timestamp strings without timezone shift', () => {
      const d1 = parseDate('2022-08-17');
      expect(d1?.getFullYear()).toBe(2022);
      expect(d1?.getMonth()).toBe(7);
      expect(d1?.getDate()).toBe(17);

      const d2 = parseDate('2025-01-04T00:00:00.000Z');
      expect(d2?.getFullYear()).toBe(2025);
      expect(d2?.getMonth()).toBe(0);
      expect(d2?.getDate()).toBe(4);

      const d3 = parseDate('2024-01-26T23:59:59-08:00');
      expect(d3?.getFullYear()).toBe(2024);
      expect(d3?.getMonth()).toBe(0);
      expect(d3?.getDate()).toBe(26);
    });
  });

  describe('formatDate', () => {
    it('returns empty string for null, empty, or invalid values instead of today', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate('')).toBe('');
      expect(formatDate('invalid-date')).toBe('');
    });

    it('formats YYYY-MM-DD and UTC ISO strings accurately without shifting day', () => {
      expect(formatDate('2022-08-17')).toBe('August 17, 2022');
      expect(formatDate('2008-07-03T00:00:00.000Z')).toBe('July 3, 2008');
      expect(formatDate('2024-01-26T00:00:00.000Z')).toBe('January 26, 2024');
    });
  });
});
