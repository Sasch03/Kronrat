import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

/**
 * Optik der Seite: "royal" (Purpur & Gold, verspielt) oder "clean"
 * (schlicht im shadcn-Stil). Unabhängig davon gibt es hell/dunkel.
 */
export const styles = ["royal", "clean"] as const
export type SiteStyle = (typeof styles)[number]

/** Muss zum Vorab-Skript in index.html passen */
const STORAGE_KEY = "style"
const DEFAULT_STYLE: SiteStyle = "royal"

type StyleState = {
  style: SiteStyle
  setStyle: (style: SiteStyle) => void
}

const StyleContext = createContext<StyleState | undefined>(undefined)

function isStyle(value: string | null): value is SiteStyle {
  return styles.includes(value as SiteStyle)
}

function getInitialStyle(): SiteStyle {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isStyle(stored)) {
      return stored
    }
  } catch {
    // localStorage nicht verfügbar – Standardstil verwenden
  }
  return DEFAULT_STYLE
}

export function StyleProvider({ children }: { children: ReactNode }) {
  const [style, setStyleState] = useState<SiteStyle>(getInitialStyle)

  const setStyle = useCallback((next: SiteStyle) => {
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Wahl gilt dann nur bis zum Neuladen
    }
    setStyleState(next)
  }, [])

  // data-style am <html> steuert Farben und Formen in index.css
  useEffect(() => {
    document.documentElement.dataset.style = style
  }, [style])

  const value = useMemo(() => ({ style, setStyle }), [style, setStyle])

  return <StyleContext.Provider value={value}>{children}</StyleContext.Provider>
}

export function useSiteStyle() {
  const context = useContext(StyleContext)

  if (context === undefined) {
    throw new Error("useSiteStyle must be used within a StyleProvider")
  }

  return context
}
