import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { de, type Messages } from "./de"
import { en } from "./en"

export const languages = ["de", "en"] as const
export type Language = (typeof languages)[number]

const dictionaries: Record<Language, Messages> = { de, en }

/** Für Zahlen- und Datumsformate, z. B. Intl.NumberFormat(locale) */
const locales: Record<Language, string> = { de: "de-DE", en: "en-US" }

const STORAGE_KEY = "language"

type LanguageState = {
  language: Language
  setLanguage: (language: Language) => void
  /** Texte der aktuellen Sprache, z. B. t.home.title */
  t: Messages
  locale: string
}

const LanguageContext = createContext<LanguageState | undefined>(undefined)

function isLanguage(value: string | null): value is Language {
  return languages.includes(value as Language)
}

/** Gespeicherte Wahl, sonst Browsersprache, sonst Deutsch */
function getInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLanguage(stored)) {
      return stored
    }
  } catch {
    // localStorage nicht verfügbar (z. B. privater Modus) – weiter mit Browsersprache
  }

  const browser = navigator.language.slice(0, 2).toLowerCase()
  return isLanguage(browser) ? browser : "de"
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  const setLanguage = useCallback((next: Language) => {
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Wahl gilt dann nur bis zum Neuladen
    }
    setLanguageState(next)
  }, [])

  const t = dictionaries[language]

  // Sprache und Seitentitel im HTML-Dokument aktuell halten
  useEffect(() => {
    document.documentElement.lang = language
    document.title = t.meta.title
  }, [language, t])

  const value = useMemo(
    () => ({ language, setLanguage, t, locale: locales[language] }),
    [language, setLanguage, t]
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }

  return context
}
