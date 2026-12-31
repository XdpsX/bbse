import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import vi from './vi.json'

export const LANGUAGES = { vi: 'Tiếng Việt', en: 'English' }

const STORAGE_KEY = 'bbse.language'

// A key missing from one language is a type error.
const vietnamese: typeof en = vi

i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, vi: { translation: vietnamese } },
  lng: localStorage.getItem(STORAGE_KEY) ?? 'vi',
  supportedLngs: Object.keys(LANGUAGES),
  fallbackLng: 'en',
  // React already escapes text.
  interpolation: { escapeValue: false },
})

document.documentElement.lang = i18next.language
i18next.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language)
  document.documentElement.lang = language
})

export default i18next
