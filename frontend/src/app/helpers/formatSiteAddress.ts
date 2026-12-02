export type SiteAddressParts = {
  addrLine_1?: string | null;
  addrLine_2?: string | null;
  addrLine_3?: string | null;
  city?: string | null;
  provState?: string | null;
  postalCode?: string | null;
};

const trimPart = (value?: string | null): string =>
  typeof value === 'string' ? value.trim() : '';

/**
 * Builds a readable site address from populated components only.
 * Blank fields are omitted (no empty gaps).
 */
export function formatSiteAddress(site?: SiteAddressParts | null): string {
  if (!site) {
    return '';
  }

  const addressLines = [
    trimPart(site.addrLine_1),
    trimPart(site.addrLine_2),
    trimPart(site.addrLine_3),
  ].filter((part) => part.length > 0);

  const provincePostal = [trimPart(site.provState), trimPart(site.postalCode)]
    .filter((part) => part.length > 0)
    .join(' ');

  const locality = [trimPart(site.city), provincePostal]
    .filter((part) => part.length > 0)
    .join(', ');

  return [...addressLines, locality]
    .filter((part) => part.length > 0)
    .join(', ');
}
