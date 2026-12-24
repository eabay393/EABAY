export type OwnerIdOptionValue =
  | 'NATIONAL_ID'
  | 'PASSPORT'
  | 'GOV_ID'
  | 'RESIDENCE_PERMIT'
  | 'OTHER_GOV_ID';

export interface OwnerIdOption {
  value: OwnerIdOptionValue;
  label: string;
  placeholder: string;
}

export const OWNER_ID_TYPE_OPTIONS: OwnerIdOption[] = [
  {
    value: 'NATIONAL_ID',
    label: 'National ID card',
    placeholder: 'e.g., ID number from your national card',
  },
  {
    value: 'PASSPORT',
    label: 'Passport',
    placeholder: 'e.g., Passport number',
  },
  {
    value: 'GOV_ID',
    label: 'Government-issued identification',
    placeholder: 'e.g., Official government ID number',
  },
  {
    value: 'RESIDENCE_PERMIT',
    label: 'Residence permit',
    placeholder: 'e.g., Residence or work permit number',
  },
  {
    value: 'OTHER_GOV_ID',
    label: 'Other government-issued identification',
    placeholder: 'e.g., Issued identification number',
  },
];

export function formatOwnerIdTypeLabel(value?: string): string {
  const match = OWNER_ID_TYPE_OPTIONS.find((opt) => opt.value === value);
  return match ? match.label : value || 'Government-issued identification';
}

export function validateInternationalIdNumber(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return 'Please enter your identification number.';
  if (cleaned.length < 3) return 'Identification number must be at least 3 characters.';
  if (cleaned.length > 60) return 'Identification number cannot exceed 60 characters.';
  return null;
}

export const INTERNATIONAL_COUNTRIES: Array<{ name: string; code: string }> = [
  { name: 'South Africa', code: 'ZA' },
  { name: 'Ethiopia', code: 'ET' },
  { name: 'Kenya', code: 'KE' },
  { name: 'Nigeria', code: 'NG' },
  { name: 'Ghana', code: 'GH' },
  { name: 'Uganda', code: 'UG' },
  { name: 'Tanzania', code: 'TZ' },
  { name: 'Rwanda', code: 'RW' },
  { name: 'Egypt', code: 'EG' },
  { name: 'Morocco', code: 'MA' },
  { name: 'Senegal', code: 'SN' },
  { name: 'Zimbabwe', code: 'ZW' },
  { name: 'Zambia', code: 'ZM' },
  { name: 'Botswana', code: 'BW' },
  { name: 'Namibia', code: 'NA' },
  { name: 'United Arab Emirates', code: 'AE' },
  { name: 'Saudi Arabia', code: 'SA' },
  { name: 'Qatar', code: 'QA' },
  { name: 'United Kingdom', code: 'GB' },
  { name: 'United States', code: 'US' },
  { name: 'Canada', code: 'CA' },
  { name: 'Germany', code: 'DE' },
  { name: 'France', code: 'FR' },
  { name: 'Netherlands', code: 'NL' },
  { name: 'Italy', code: 'IT' },
  { name: 'Spain', code: 'ES' },
  { name: 'Sweden', code: 'SE' },
  { name: 'Norway', code: 'NO' },
  { name: 'Switzerland', code: 'CH' },
  { name: 'Belgium', code: 'BE' },
  { name: 'Ireland', code: 'IE' },
  { name: 'Australia', code: 'AU' },
  { name: 'New Zealand', code: 'NZ' },
  { name: 'India', code: 'IN' },
  { name: 'China', code: 'CN' },
  { name: 'Japan', code: 'JP' },
  { name: 'South Korea', code: 'KR' },
  { name: 'Singapore', code: 'SG' },
  { name: 'Malaysia', code: 'MY' },
  { name: 'Turkey', code: 'TR' },
  { name: 'Brazil', code: 'BR' },
  { name: 'Mexico', code: 'MX' },
  { name: 'Other', code: 'XX' },
];
