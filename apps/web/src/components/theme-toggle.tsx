import { Moon, Sun } from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { useLanguage } from "@/i18n/language-provider"

function prefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

/** Metall-Knopf in der Kopfzeile: wechselt zwischen hellem und dunklem Modus */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const { t } = useLanguage()
  const isDark = theme === "dark" || (theme === "system" && prefersDark())
  const label = isDark ? t.theme.toLight : t.theme.toDark

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={`${label} (${t.theme.shortcut})`}
      className="knob size-11"
    >
      {isDark ? (
        <Sun aria-hidden="true" className="size-5 drop-shadow-md" />
      ) : (
        <Moon aria-hidden="true" className="size-5 drop-shadow-md" />
      )}
    </button>
  )
}
