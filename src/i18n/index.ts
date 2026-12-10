import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import type { Lang } from '@/domain/types';

import en from './en';
import fr from './fr';

export function deviceLanguage(): Lang {
  try {
    const code = getLocales()[0]?.languageCode;
    return code === 'fr' ? 'fr' : 'en';
  } catch {
    return 'fr';
  }
}

if (!i18n.isInitialized) {
  // eslint-disable-next-line import/no-named-as-default-member
  i18n.use(initReactI18next).init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    lng: deviceLanguage(),
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
    returnObjects: true,
  });
}

export default i18n;
