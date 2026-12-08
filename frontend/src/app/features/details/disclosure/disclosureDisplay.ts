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

export function splitPhone(value: string): {
  area: string | null;
  number: string | null;
} {
  const digits = value.replace(/\D/g, '');
  if (!digits) {
    return { area: null, number: null };
  }
  if (digits.length >= 10) {
    return { area: digits.slice(0, 3), number: digits.slice(3, 10) };
  }
  if (digits.length <= 3) {
    return { area: digits, number: null };
  }
  return { area: null, number: digits };
}

export function splitCoordinate(value: string): {
  degrees: number | null;
  minutes: number | null;
  seconds: string | null;
} {
  const parts = value.match(/-?\d+(?:\.\d+)?/g) ?? [];
  if (parts.length === 0) {
    return { degrees: null, minutes: null, seconds: null };
  }
  return {
    degrees: Number(parts[0]),
    minutes: parts[1] != null ? Number(parts[1]) : null,
    seconds: parts[2] ?? null,
  };
}

export function displayText(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed || PLACEHOLDER_VALUES.has(trimmed.toUpperCase())) {
    return null;
  }
  return trimmed;
}

export const DISCLOSURE_REPORT_DISCLAIMER =
  'Historical Site Profiles and Site Disclosure Statements from the post-2021 form use different questions. This report lists the questions on the form that were answered Yes.';

export type DisclosureField = {
  key: string;
  label: string;
  editable?: boolean;
};

export const disclosureDateFields: DisclosureField[] = [
  {
    key: 'siteRegDateRecd',
    label: 'Date Received by Site Registrar',
    editable: true,
  },
  { key: 'dateCompleted', label: 'Date Completed', editable: true },
  {
    key: 'localAuthDateRecd',
    label: 'Date Received by Local Authority',
    editable: true,
  },
  {
    key: 'localAuthDateSubmitted',
    label: 'Date Submitted to Site Registrar',
  },
  {
    key: 'localAuthDateForwarded',
    label: 'Date Forwarded to Regional Waste Manager',
  },
  {
    key: 'rwmDateReceived',
    label: 'Date Received by Regional Waste Manager',
  },
  {
    key: 'rwmDateDecision',
    label: 'Date of Regional Waste Manager Decision',
    editable: true,
  },
  { key: 'siteRegDateEntered', label: 'Date Entered', editable: true },
];

export const officialFields: DisclosureField[] = [
  { key: 'localAuthorityName', label: 'Local Authority' },
  { key: 'localAuthorityAgency', label: 'Agency' },
  { key: 'localAuthorityAddress', label: 'Address' },
  { key: 'localAuthorityEmail', label: 'Email' },
  { key: 'localAuthorityPhone', label: 'Phone' },
  { key: 'localAuthorityFax', label: 'Fax' },
  { key: 'siteRegistrarName', label: 'Site Registrar' },
  { key: 'regionalWasteManagerName', label: 'Regional Waste Manager' },
  { key: 'regionalWasteManagerPhone', label: 'Regional Waste Manager Phone' },
  { key: 'regionalWasteManagerFax', label: 'Regional Waste Manager Fax' },
];

export const sectionOneFields: DisclosureField[] = [
  { key: 'completorName', label: 'Person Who Completed the Site Profile' },
  { key: 'contactName', label: 'Primary Contact' },
];

export const sectionTwoFields: DisclosureField[] = [
  { key: 'siteAddress', label: 'Address' },
  { key: 'siteCity', label: 'City' },
  { key: 'sitePostalCode', label: 'Postal Code' },
  { key: 'latitude', label: 'Latitude' },
  { key: 'longitude', label: 'Longitude' },
];

export function populatedFields(
  source: Record<string, unknown> | null | undefined,
  fields: DisclosureField[],
): Array<DisclosureField & { value: string }> {
  if (!source) {
    return [];
  }
  return fields.flatMap((field) => {
    const value = source[field.key];
    if (value == null || value === '') {
      return [];
    }
    return [{ ...field, value: String(value) }];
  });
}
