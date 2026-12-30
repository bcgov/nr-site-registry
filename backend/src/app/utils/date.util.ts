const ISO_DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/;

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
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    const prefixMatch = ISO_DATE_PREFIX.exec(trimmed);
    if (prefixMatch) {
      const year = Number(prefixMatch[1]);
      const month = Number(prefixMatch[2]);
      const day = Number(prefixMatch[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      if (
        !Number.isNaN(utcDate.getTime()) &&
        utcDate.getUTCFullYear() === year &&
        utcDate.getUTCMonth() === month - 1 &&
        utcDate.getUTCDate() === day
      ) {
        return utcDate;
      }
      return null;
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }
    return new Date(
      Date.UTC(
        parsed.getUTCFullYear(),
        parsed.getUTCMonth(),
        parsed.getUTCDate(),
      ),
    );
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }

    const isUtcMidnight =
      value.getUTCHours() === 0 &&
      value.getUTCMinutes() === 0 &&
      value.getUTCSeconds() === 0 &&
      value.getUTCMilliseconds() === 0;

    if (isUtcMidnight) {
      return new Date(
        Date.UTC(
          value.getUTCFullYear(),
          value.getUTCMonth(),
          value.getUTCDate(),
        ),
      );
    }

    return new Date(
      Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()),
    );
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
