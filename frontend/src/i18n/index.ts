import { en } from './en';
import { ta } from './ta';
import { te } from './te';

export type Language = 'en' | 'ta' | 'te';

export const translations = { en, ta, te };

let currentLanguage: Language = (localStorage.getItem('cropguard_language') as Language) || 'en';

export const setLangState = (lang: Language) => {
  currentLanguage = lang;
  localStorage.setItem('cropguard_language', lang);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
};

export const getLangState = (): Language => {
  return currentLanguage;
};

export function t(key: string, lang?: Language): string {
  const activeLang = lang || currentLanguage;
  const dict = translations[activeLang] || translations.en;

  const parts = key.split('.');
  let val: any = dict;
  for (const part of parts) {
    if (val && typeof val === 'object' && part in val) {
      val = val[part];
    } else {
      // Fallback to English dict if key missing
      let fallbackVal: any = translations.en;
      for (const fpart of parts) {
        if (fallbackVal && typeof fallbackVal === 'object' && fpart in fallbackVal) {
          fallbackVal = fallbackVal[fpart];
        } else {
          return key;
        }
      }
      return typeof fallbackVal === 'string' ? fallbackVal : key;
    }
  }

  return typeof val === 'string' ? val : key;
}
