const ISO_DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/;

function utcDateFromParts(
  year: number,
  month: number,
  day: number,
): Date | null {
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(utcDate.getTime()) ||
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }
  return utcDate;
}

function parseDateOnlyString(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const prefixMatch = ISO_DATE_PREFIX.exec(trimmed);
  if (prefixMatch) {
    return utcDateFromParts(
      Number(prefixMatch[1]),
      Number(prefixMatch[2]),
      Number(prefixMatch[3]),
    );
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return utcDateFromParts(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth() + 1,
    parsed.getUTCDate(),
  );
}

function isUtcMidnight(value: Date): boolean {
  return (
    value.getUTCHours() === 0 &&
    value.getUTCMinutes() === 0 &&
    value.getUTCSeconds() === 0 &&
    value.getUTCMilliseconds() === 0
  );
}

function parseDateOnlyObject(value: Date): Date | null {
  if (Number.isNaN(value.getTime())) {
    return null;
  }

  if (isUtcMidnight(value)) {
    return utcDateFromParts(
      value.getUTCFullYear(),
      value.getUTCMonth() + 1,
      value.getUTCDate(),
    );
  }

  return utcDateFromParts(
    value.getFullYear(),
    value.getMonth() + 1,
    value.getDate(),
  );
}

/**
 * Normalizes a date-only value (or Postgres `timestamp without time zone`) into
 * a UTC-midnight Date without shifting calendar dates across timezones.
 *
 * Null, undefined, empty, and invalid values remain null.
 */
export function parseDateOnlyToUtcDate(
  value: Date | string | null | undefined,
): Date | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'string') {
    return parseDateOnlyString(value);
  }

  if (value instanceof Date) {
    return parseDateOnlyObject(value);
  }

  return null;
}

/**
 * Formats a date-only value to an ISO UTC-midnight string (`YYYY-MM-DDT00:00:00.000Z`),
 * preserving null for null/invalid inputs and avoiding timezone day shifts.
 */
export function formatDateOnlyToIso(
  value: Date | string | null | undefined,
): string | null {
  const utcDate = parseDateOnlyToUtcDate(value);
  return utcDate ? utcDate.toISOString() : null;
}
