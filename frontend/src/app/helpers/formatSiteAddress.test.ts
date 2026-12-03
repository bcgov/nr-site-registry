import { formatSiteAddress } from './formatSiteAddress';

describe('formatSiteAddress', () => {
  it('returns empty string when site is missing', () => {
    expect(formatSiteAddress(null)).toBe('');
    expect(formatSiteAddress(undefined)).toBe('');
  });

  it('includes only populated address components', () => {
    expect(
      formatSiteAddress({
        addrLine_1: '100 Main St',
        addrLine_2: '',
        addrLine_3: null,
        city: 'Victoria',
        provState: 'BC',
        postalCode: 'V8W 1A1',
      }),
    ).toBe('100 Main St, Victoria, BC V8W 1A1');
  });

  it('retains address lines 2 and 3 when present (Site 1724 style)', () => {
    expect(
      formatSiteAddress({
        addrLine_1: '1724 Harbour Rd',
        addrLine_2: 'Building B',
        addrLine_3: '',
        city: 'Victoria',
        provState: 'BC',
        postalCode: 'V8V 2W2',
      }),
    ).toBe('1724 Harbour Rd, Building B, Victoria, BC V8V 2W2');
  });

  it('formats multi-line addresses with city, province, and postal code', () => {
    expect(
      formatSiteAddress({
        addrLine_1: 'Line 1',
        addrLine_2: 'Line 2',
        addrLine_3: 'Line 3',
        city: 'Vancouver',
        provState: 'BC',
        postalCode: 'V6B 1A1',
      }),
    ).toBe('Line 1, Line 2, Line 3, Vancouver, BC V6B 1A1');
  });

  it('trims whitespace and omits blank parts without extra spacing', () => {
    expect(
      formatSiteAddress({
        addrLine_1: '  10 First Ave  ',
        addrLine_2: '   ',
        addrLine_3: 'Suite 5',
        city: ' Nanaimo ',
        provState: '',
        postalCode: 'V9R 1A1',
      }),
    ).toBe('10 First Ave, Suite 5, Nanaimo, V9R 1A1');
  });

  it('omits standalone N/A or NA placeholders in any address field', () => {
    expect(
      formatSiteAddress({
        addrLine_1: '5433 ARGYLE STREET',
        addrLine_2: 'N/A',
        addrLine_3: 'na',
        city: 'PORT ALBERNI',
        provState: 'BC',
        postalCode: 'N/A',
      }),
    ).toBe('5433 ARGYLE STREET, PORT ALBERNI, BC');
  });

  it('omits city when it is only N/A', () => {
    expect(
      formatSiteAddress({
        addrLine_1: '100 Main St',
        city: 'N.A.',
        provState: 'BC',
        postalCode: 'NA',
      }),
    ).toBe('100 Main St, BC');
  });

  it('omits additional placeholder variants found in source data', () => {
    expect(
      formatSiteAddress({
        addrLine_1: '100 Main St',
        addrLine_2: '/A',
        addrLine_3: 'NA/',
        city: 'N.A',
        provState: 'BC',
        postalCode: 'N\\A',
      }),
    ).toBe('100 Main St, BC');

    expect(
      formatSiteAddress({
        addrLine_1: '200 Oak Ave',
        city: 'Victoria',
        provState: 'BC',
        postalCode: 'UNKNOWN',
      }),
    ).toBe('200 Oak Ave, Victoria, BC');

    expect(
      formatSiteAddress({
        addrLine_1: 'unknown',
        city: 'Victoria',
        provState: 'BC',
        postalCode: 'V8W 1A1',
      }),
    ).toBe('Victoria, BC V8W 1A1');
  });
});
