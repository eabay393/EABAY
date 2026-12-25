import { useMemo, useState, useEffect } from 'react';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, getLanguageConfig, TextDirection } from '../locales/languages';
import { STATIC_LOCALES, loadLanguageTranslations } from '../locales/loader';

export { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, getLanguageConfig };
export type { TextDirection };

export interface TranslateOptions {
  fallback?: string;
  vars?: Record<string, string | number | undefined>;
}

// In-memory cache of loaded dictionaries
const loadedDictionaries: Record<string, Record<string, string>> = {
  ...STATIC_LOCALES
};

// Missing keys registry for admin diagnostics
const missingKeysRegistry: Record<string, Set<string>> = {};

export const getMissingKeysLog = (): Record<string, string[]> => {
  const result: Record<string, string[]> = {};
  for (const [lang, keys] of Object.entries(missingKeysRegistry)) {
    result[lang] = Array.from(keys);
  }
  return result;
};

export const getTotalKeyCount = (): number => {
  const enDict = loadedDictionaries[DEFAULT_LANGUAGE] || {};
  return Object.keys(enDict).length;
};

export const getTranslationCompleteness = (langCode: string): number => {
  const enDict = loadedDictionaries[DEFAULT_LANGUAGE] || {};
  const enKeys = Object.keys(enDict);
  if (enKeys.length === 0) return 100;
  if (langCode === DEFAULT_LANGUAGE) return 100;
  
  const targetDict = loadedDictionaries[langCode] || {};
  let translatedCount = 0;
  for (const k of enKeys) {
    if (targetDict[k]) {
      translatedCount++;
    }
  }
  return Math.round((translatedCount / enKeys.length) * 100);
};

export const sanitizeTranslation = (str: string): string => {
  if (typeof str !== 'string') return '';
  return str;
};

export const interpolate = (text: string, vars?: Record<string, string | number | undefined>): string => {
  if (!vars) return text;
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
    return vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`;
  });
};

const AMHARIC_FALLBACK_MAP: Record<string, string> = {
  'Search': 'ፈልግ',
  'Filter': 'አጣራ',
  'All': 'ሁሉም',
  'Loading...': 'በመጫን ላይ...',
  'Save': 'አስቀምጥ',
  'Cancel': 'ይቅር',
  'Delete': 'ሰርዝ',
  'Edit': 'አስተካክል',
  'View': 'እይ',
  'Back': 'ተመለስ',
  'Close': 'ዝጋ',
  'Submit': 'አስገባ',
  'Confirm': 'አረጋግጥ',
  'Success': 'ተሳክቷል',
  'Error': 'ስህተት',
  'Home': 'ቤት',
  'Restaurants': 'ምግብ ቤቶች',
  'Groceries': 'ሸቀጣሸቀጥ',
  'Hotels': 'ሆቴሎች',
  'Jobs': 'ስራዎች',
  'Services': 'አገልግሎቶች',
  'Packages': 'ፓኬጆች',
  'Printing': 'ህትመት',
  'Wallet': 'ዋሌት',
  'Account': 'አካውንት',
  'Cart': 'ቅርጫት',
  'Orders': 'ትዕዛዞች',
  'Sign In': 'ይግቡ',
  'Sign Out': 'ውጣ',
  'Delivery': 'ማድረስ',
  'Pickup': 'መውሰድ',
  'Total': 'ጠቅላላ ድምር',
  'Subtotal': 'ንዑስ ድምር',
  'Delivery Fee': 'የማድረሻ ክፍያ',
  'Platform Fee': 'የፕላትፎርም ክፍያ',
  'Checkout': 'ክፍያ ፈጽም',
  'Place Order': 'ትዕዛዝ አስገባ',
  'Track Order': 'ትዕዛዝ ተከታተል',
  'Settings': 'ቅንብሮች',
  'Profile': 'መገለጫ',
  'Language': 'ቋንቋ',
  'Country': 'ሀገር',
  'Region': 'ክልል',
  'City': 'ከተማ',
  'Address': 'አድራሻ',
  'Description': 'መግለጫ',
  'Category': 'ምድብ',
  'Price': 'ዋጋ',
  'Quantity': 'ብዛት',
  'Status': 'ሁኔታ',
  'Active': 'ንቁ',
  'Pending': 'በመጠባበቅ ላይ',
  'Approved': 'ጸድቋል',
  'Rejected': 'ውድቅ ተደርጓል',
  'Completed': 'ተጠናቋል',
  'Cancelled': 'ተሰርዟል',
  'View All': 'ሁሉንም እይ',
  'Order Now': 'አሁን እዘዝ',
  'Add to Cart': 'ወደ ቅርጫት ጨምር',
  'Buy Now': 'አሁን ግዛ',
  'Search restaurants, food, shops...': 'ምግብ ቤቶች፣ ምግብ፣ ሱቆች ይፈልጉ...',
  'No records found': 'ምንም መረጃ አልተገኘም',
  'Your basket is empty': 'ቅርጫትዎ ባዶ ነው',
};

export const translate = (
  key: string,
  targetLang: string = DEFAULT_LANGUAGE,
  options?: TranslateOptions
): string => {
  try {
    const dictionary = loadedDictionaries[targetLang] || loadedDictionaries[DEFAULT_LANGUAGE] || {};
    const enDictionary = loadedDictionaries[DEFAULT_LANGUAGE] || {};

    let text = dictionary[key];
    if (!text && targetLang === 'am' && AMHARIC_FALLBACK_MAP[key]) {
      text = AMHARIC_FALLBACK_MAP[key];
    }
    if (!text) {
      // Record missing key in target language for diagnostics
      if (targetLang !== DEFAULT_LANGUAGE) {
        if (!missingKeysRegistry[targetLang]) {
          missingKeysRegistry[targetLang] = new Set();
        }
        missingKeysRegistry[targetLang].add(key);
      }

      // 1. Fallback to English
      text = enDictionary[key];
      
      // 2. Fallback option or formatted key
      if (!text) {
        text = options?.fallback || (targetLang === 'am' && AMHARIC_FALLBACK_MAP[key]) || key.split('.').pop() || key;
      }
    }

    return interpolate(sanitizeTranslation(text), options?.vars);
  } catch (err) {
    console.warn(`[i18n] Error translating key '${key}':`, err);
    return options?.fallback || key;
  }
};

export const useTranslation = (langCode: string = DEFAULT_LANGUAGE) => {
  const [loaded, setLoaded] = useState<boolean>(!!loadedDictionaries[langCode]);
  const langConfig = useMemo(() => getLanguageConfig(langCode), [langCode]);

  useEffect(() => {
    if (!loadedDictionaries[langCode]) {
      loadLanguageTranslations(langCode).then((dict) => {
        loadedDictionaries[langCode] = dict;
        setLoaded(true);
      });
    } else {
      setLoaded(true);
    }
  }, [langCode]);

  const t = useMemo(() => {
    return (key: string, options?: TranslateOptions) => {
      return translate(key, langCode, options);
    };
  }, [langCode, loaded]);

  return {
    t,
    currentLanguage: langConfig,
    direction: langConfig.direction,
    isRtl: langConfig.direction === 'rtl',
    isLoaded: loaded
  };
};
