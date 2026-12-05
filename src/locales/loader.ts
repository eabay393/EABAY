import { enLocale } from './en';
import { amLocale } from './am';
import { zuLocale } from './zu';
import { arLocale } from './ar';
import { frLocale } from './fr';
import { afLocale } from './af';
import { ptLocale } from './pt';
import { swLocale } from './sw';
import { esLocale } from './es';
import { deLocale } from './de';

export const STATIC_LOCALES: Record<string, Record<string, string>> = {
  en: enLocale,
  am: amLocale,
  zu: zuLocale,
  ar: arLocale,
  fr: frLocale,
  af: afLocale,
  pt: ptLocale,
  sw: swLocale,
  es: esLocale,
  de: deLocale
};

export async function loadLanguageTranslations(code: string): Promise<Record<string, string>> {
  if (STATIC_LOCALES[code]) {
    return STATIC_LOCALES[code];
  }
  // Safe fallback to English for any language code pending full localized dictionary
  return STATIC_LOCALES['en'] || {};
}
