import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { enTranslation } from '@/locales/en/translation'
import { idTranslation } from '@/locales/id/translation'
import { tetTranslation } from '@/locales/tet/translation'
import { loadValidatedPreferences } from '@/services/session/sessionService'

const initialPrefs = loadValidatedPreferences()

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    id: { translation: idTranslation },
    tet: { translation: tetTranslation },
  },
  lng: initialPrefs.language,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n