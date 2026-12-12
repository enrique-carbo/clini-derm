import i18n, { type BackendModule } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

export type SupportedLanguage = 'es' | 'en';
export type I18nNamespace = 'common' | 'scales' | 'report';

const localeLoaders: Record<string, () => Promise<{ default: Record<string, unknown> }>> = {
  'es/common': () => import('../locales/es/common.json'),
  'es/scales': () => import('../locales/es/scales.json'),
  'es/report': () => import('../locales/es/report.json'),
  'en/common': () => import('../locales/en/common.json'),
  'en/scales': () => import('../locales/en/scales.json'),
  'en/report': () => import('../locales/en/report.json'),
};

const lazyImportBackend: BackendModule = {
  type: 'backend',
  init() {
    // No external initialization required
  },
  read(language, namespace, callback) {
    const normalizedLang = language.startsWith('en') ? 'en' : 'es';
    const key = `${normalizedLang}/${namespace}`;
    const loader = localeLoaders[key];

    if (!loader) {
      callback(new Error(`Missing locale resource: ${key}`), null);
      return;
    }

    loader()
      .then((mod) => callback(null, mod.default))
      .catch((err) => callback(err as Error, null));
  },
};

void i18n
  .use(lazyImportBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'es',
    supportedLngs: ['es', 'en'],
    ns: ['common', 'scales'],
    defaultNS: 'common',
    partialBundledLanguages: true,
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'cliniderm-lang',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
