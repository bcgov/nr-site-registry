import { SisAddresses } from '../entities/sisAddresses.entity';
import {
  formatParticipantLocation,
  formatSisAddress,
  isDocumentAuthorRole,
  selectPrimaryAddress,
} from './participant.util';

const buildAddress = (overrides: Partial<SisAddresses> = {}): SisAddresses =>
  ({
    id: '1',
    psnorgId: '33391',
    effectiveDate: new Date('2022-12-22T00:00:00.000Z'),
    terminationDate: null,
    addrType: 'MAILING',
    addrLine_1: '4515 CENTRAL BLVD',
    addrLine_2: null,
    addrLine_3: null,
    addrLine_4: null,
    city: 'BURNABY',
    provState: 'BC',
    country: 'CA',
    postalCode: 'V5H 0C6',
    ...overrides,
  }) as SisAddresses;

describe('participant.util', () => {
  describe('selectPrimaryAddress', () => {
    it('prefers active addresses over terminated addresses', () => {
      const terminated = buildAddress({
        id: '10',
        effectiveDate: new Date('2024-01-01T00:00:00.000Z'),
        terminationDate: new Date('2025-01-01T00:00:00.000Z'),
        addrLine_1: 'OLD ADDRESS',
      });
      const active = buildAddress({
        id: '5',
        effectiveDate: new Date('2020-01-01T00:00:00.000Z'),
        terminationDate: null,
        addrLine_1: 'CURRENT ADDRESS',
      });

      expect(selectPrimaryAddress([terminated, active])?.addrLine_1).toBe(
        'CURRENT ADDRESS',
      );
    });

    it('returns null when no addresses are provided', () => {
      expect(selectPrimaryAddress(null)).toBeNull();
      expect(selectPrimaryAddress([])).toBeNull();
    });

    it('uses the highest id when active status and effective dates match', () => {
      const olderId = buildAddress({
        id: '3',
        effectiveDate: null,
        addrLine_1: 'OLDER ID',
      });
      const newerId = buildAddress({
        id: '9',
        effectiveDate: null,
        addrLine_1: 'NEWER ID',
      });

      expect(selectPrimaryAddress([olderId, newerId])?.addrLine_1).toBe(
        'NEWER ID',
      );
    });

    it('prefers the most recent effectiveDate among active addresses', () => {
      const older = buildAddress({
        id: '1',
        effectiveDate: new Date('2010-01-01T00:00:00.000Z'),
        addrLine_1: 'OLDER ADDRESS',
      });
      const newer = buildAddress({
        id: '2',
        effectiveDate: new Date('2023-07-12T00:00:00.000Z'),
        addrLine_1: '18TH FLOOR 4730 KINGSWAY',
      });

      expect(selectPrimaryAddress([older, newer])?.addrLine_1).toBe(
        '18TH FLOOR 4730 KINGSWAY',
      );
    });
  });

  describe('formatSisAddress & formatParticipantLocation', () => {
    it('formats full address from sis_addresses', () => {
      const address = buildAddress();
      expect(formatSisAddress(address)).toBe(
        '4515 CENTRAL BLVD, BURNABY, BC V5H 0C6',
      );
    });

    it('omits empty and NA placeholder fields', () => {
      const address = buildAddress({
        addrLine_2: 'N/A',
        postalCode: 'NA',
      });
      expect(formatSisAddress(address)).toBe('4515 CENTRAL BLVD, BURNABY, BC');
    });

    it('falls back to people_orgs.location when sis_addresses is empty', () => {
      expect(
        formatParticipantLocation({
          location: 'COMPLIANCE AND ENFORCEMENT BRANCH',
          sisAddresses: [],
        }),
      ).toBe('COMPLIANCE AND ENFORCEMENT BRANCH');
    });

    it('returns an empty location when the participant is missing', () => {
      expect(formatParticipantLocation(null)).toBe('');
      expect(formatSisAddress(null)).toBe('');
    });
  });

  describe('isDocumentAuthorRole', () => {
    it('recognizes ATH and CATH as author roles and rejects REV/REC/COM', () => {
      expect(isDocumentAuthorRole('ATH')).toBe(true);
      expect(isDocumentAuthorRole('CATH')).toBe(true);
      expect(isDocumentAuthorRole(' ath ')).toBe(true);
      expect(isDocumentAuthorRole('REV')).toBe(false);
      expect(isDocumentAuthorRole('REC')).toBe(false);
      expect(isDocumentAuthorRole('COM')).toBe(false);
      expect(isDocumentAuthorRole(null)).toBe(false);
    });
  });
});
