export type SiteAddressParts = {
  addrLine_1?: string | null;
  addrLine_2?: string | null;
  addrLine_3?: string | null;
  city?: string | null;
  provState?: string | null;
  postalCode?: string | null;
};

/** Placeholder-only values stored in source data; treat as blank for display. */
const PLACEHOLDER_VALUES = new Set([
  '/A',
  'N.A',
  'N.A.',
  'NA/',
  'N/A',
  'N\\A',
  'NA',
  'UNKNOWN',
]);

const normalizeAddressPart = (value?: string | null): string => {
  if (typeof value !== 'string') {
    return '';
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  if (PLACEHOLDER_VALUES.has(trimmed.toUpperCase())) {
    return '';
  }

  return trimmed;
};

/**
 * Builds a readable site address from populated components only.
 * Blank fields and standalone placeholders (N/A, NA, UNKNOWN, etc.) are omitted.
 */
export function formatSiteAddress(site?: SiteAddressParts | null): string {
  if (!site) {
    return '';
  }

  const addressLines = [
    normalizeAddressPart(site.addrLine_1),
    normalizeAddressPart(site.addrLine_2),
    normalizeAddressPart(site.addrLine_3),
  ].filter((part) => part.length > 0);

  const provincePostal = [
    normalizeAddressPart(site.provState),
    normalizeAddressPart(site.postalCode),
  ]
    .filter((part) => part.length > 0)
    .join(' ');

  const locality = [normalizeAddressPart(site.city), provincePostal]
    .filter((part) => part.length > 0)
    .join(', ');

  return [...addressLines, locality]
    .filter((part) => part.length > 0)
    .join(', ');
}
