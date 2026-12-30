import { PeopleOrgs } from '../entities/peopleOrgs.entity';
import { SisAddresses } from '../entities/sisAddresses.entity';

const AUTHOR_ROLE_CODES = new Set(['ATH', 'CATH']);

const PLACEHOLDER_ADDRESS_VALUES = new Set(['NA', 'N/A', 'NONE', 'UNKNOWN']);

function cleanAddressPart(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return '';
  }
  if (PLACEHOLDER_ADDRESS_VALUES.has(trimmed.toUpperCase())) {
    return '';
  }
  return trimmed;
}

/**
 * Selects the primary address for a participant deterministically:
 * 1. Active addresses (no terminationDate) before terminated addresses
 * 2. Most recent effectiveDate first
 * 3. Highest numeric ID as stable tie-breaker
 */
export function selectPrimaryAddress(
  addresses?: SisAddresses[] | null,
): SisAddresses | null {
  if (!Array.isArray(addresses) || addresses.length === 0) {
    return null;
  }

  return [...addresses].sort((a, b) => {
    const aActive = a.terminationDate ? 1 : 0;
    const bActive = b.terminationDate ? 1 : 0;
    if (aActive !== bActive) {
      return aActive - bActive;
    }

    const aEffective = a.effectiveDate
      ? new Date(a.effectiveDate).getTime()
      : -Infinity;
    const bEffective = b.effectiveDate
      ? new Date(b.effectiveDate).getTime()
      : -Infinity;
    if (aEffective !== bEffective) {
      return bEffective - aEffective;
    }

    return Number(b.id ?? 0) - Number(a.id ?? 0);
  })[0];
}

export function formatSisAddress(address?: SisAddresses | null): string {
  if (!address) {
    return '';
  }

  const streetParts = [
    cleanAddressPart(address.addrLine_1),
    cleanAddressPart(address.addrLine_2),
    cleanAddressPart(address.addrLine_3),
    cleanAddressPart(address.addrLine_4),
  ].filter(Boolean);

  const city = cleanAddressPart(address.city);
  const provState = cleanAddressPart(address.provState);
  const postalCode = cleanAddressPart(address.postalCode);

  const regionParts = [provState, postalCode].filter(Boolean).join(' ');
  return [...streetParts, city, regionParts].filter(Boolean).join(', ');
}

/**
 * Returns the participant's displayable location/address string from migrated
 * `sis_addresses`, falling back to `people_orgs.location` when no address row exists.
 */
export function formatParticipantLocation(
  psnorg?: Pick<PeopleOrgs, 'location' | 'sisAddresses'> | null,
): string {
  if (!psnorg) {
    return '';
  }

  const primaryAddress = selectPrimaryAddress(psnorg.sisAddresses);
  const formattedAddress = formatSisAddress(primaryAddress);
  if (formattedAddress) {
    return formattedAddress;
  }

  return psnorg.location?.trim() || '';
}

export function isDocumentAuthorRole(dprCode?: string | null): boolean {
  if (!dprCode) {
    return false;
  }
  return AUTHOR_ROLE_CODES.has(dprCode.trim().toUpperCase());
}
