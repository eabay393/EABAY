export type TextDirection = 'ltr' | 'rtl';

export interface LanguageDefinition {
  languageCode: string;
  languageName: string;
  nativeName: string;
  direction: TextDirection;
  enabled: boolean;
  translationVersion: string;
  regionHint?: string;
}

export const SUPPORTED_LANGUAGES: LanguageDefinition[] = [
  {
    languageCode: 'en',
    languageName: 'English',
    nativeName: 'English',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Global Fallback'
  },
  {
    languageCode: 'am',
    languageName: 'Amharic',
    nativeName: 'አማርኛ',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Ethiopia'
  },
  {
    languageCode: 'zu',
    languageName: 'isiZulu',
    nativeName: 'isiZulu',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'South Africa'
  },
  {
    languageCode: 'xh',
    languageName: 'isiXhosa',
    nativeName: 'isiXhosa',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'South Africa'
  },
  {
    languageCode: 'af',
    languageName: 'Afrikaans',
    nativeName: 'Afrikaans',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'South Africa / Namibia'
  },
  {
    languageCode: 'st',
    languageName: 'Sesotho',
    nativeName: 'Sesotho',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Lesotho / South Africa'
  },
  {
    languageCode: 'tn',
    languageName: 'Setswana',
    nativeName: 'Setswana',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Botswana / South Africa'
  },
  {
    languageCode: 'nso',
    languageName: 'Sepedi',
    nativeName: 'Sepedi',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'South Africa'
  },
  {
    languageCode: 'ss',
    languageName: 'siSwati',
    nativeName: 'siSwati',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Eswatini / South Africa'
  },
  {
    languageCode: 've',
    languageName: 'Tshivenda',
    nativeName: 'Tshivenḓa',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'South Africa'
  },
  {
    languageCode: 'ts',
    languageName: 'Xitsonga',
    nativeName: 'Xitsonga',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'South Africa / Mozambique'
  },
  {
    languageCode: 'nd',
    languageName: 'isiNdebele',
    nativeName: 'isiNdebele',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Zimbabwe / South Africa'
  },
  {
    languageCode: 'om',
    languageName: 'Oromo',
    nativeName: 'Afaan Oromoo',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Ethiopia / Kenya'
  },
  {
    languageCode: 'so',
    languageName: 'Somali',
    nativeName: 'Soomaaliga',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Somalia / Djibouti / Kenya'
  },
  {
    languageCode: 'ha',
    languageName: 'Hausa',
    nativeName: 'Harshen Hausa',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Nigeria / Niger / West Africa'
  },
  {
    languageCode: 'yo',
    languageName: 'Yoruba',
    nativeName: 'Èdè Yorùbá',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Nigeria / Benin'
  },
  {
    languageCode: 'ig',
    languageName: 'Igbo',
    nativeName: 'Asụsụ Igbo',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Nigeria'
  },
  {
    languageCode: 'sw',
    languageName: 'Swahili',
    nativeName: 'Kiswahili',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Kenya / Tanzania / Uganda'
  },
  {
    languageCode: 'rw',
    languageName: 'Kinyarwanda',
    nativeName: 'Ikinyarwanda',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Rwanda'
  },
  {
    languageCode: 'rn',
    languageName: 'Kirundi',
    nativeName: 'Ikirundi',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Burundi'
  },
  {
    languageCode: 'lg',
    languageName: 'Luganda',
    nativeName: 'Oluganda',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Uganda'
  },
  {
    languageCode: 'ak',
    languageName: 'Akan / Twi',
    nativeName: 'Akan / Twi',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Ghana'
  },
  {
    languageCode: 'wo',
    languageName: 'Wolof',
    nativeName: 'Wolof',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Senegal / The Gambia'
  },
  {
    languageCode: 'sn',
    languageName: 'Shona',
    nativeName: 'chiShona',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Zimbabwe'
  },
  {
    languageCode: 'ti',
    languageName: 'Tigrinya',
    nativeName: 'ትግርኛ',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Eritrea / Ethiopia'
  },
  {
    languageCode: 'ar',
    languageName: 'Arabic',
    nativeName: 'العربية',
    direction: 'rtl',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'North Africa / Middle East'
  },
  {
    languageCode: 'fr',
    languageName: 'French',
    nativeName: 'Français',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Francophone Africa / Global'
  },
  {
    languageCode: 'pt',
    languageName: 'Portuguese',
    nativeName: 'Português',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Angola / Mozambique / Global'
  },
  {
    languageCode: 'es',
    languageName: 'Spanish',
    nativeName: 'Español',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Equatorial Guinea / Global'
  },
  {
    languageCode: 'de',
    languageName: 'German',
    nativeName: 'Deutsch',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Global'
  },
  {
    languageCode: 'hi',
    languageName: 'Hindi',
    nativeName: 'हिन्दी',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Global'
  },
  {
    languageCode: 'tr',
    languageName: 'Turkish',
    nativeName: 'Türkçe',
    direction: 'ltr',
    enabled: true,
    translationVersion: '1.0.0',
    regionHint: 'Global'
  }
];

export const DEFAULT_LANGUAGE = 'en';

export const getLanguageConfig = (code: string): LanguageDefinition => {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.languageCode === code) ||
    SUPPORTED_LANGUAGES[0]
  );
};
