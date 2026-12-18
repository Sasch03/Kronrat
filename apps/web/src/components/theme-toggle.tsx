import { Moon, Sun } from "lucide-react"

import { useTheme } from "@/components/theme-provider"

function prefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

/** Metall-Knopf in der Kopfzeile: wechselt zwischen hellem und dunklem Modus */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark" || (theme === "system" && prefersDark())
  const label = isDark ? "Hellen Modus aktivieren" : "Dunklen Modus aktivieren"

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={`${label} (Taste D)`}
      className="relative flex size-11 cursor-pointer items-center justify-center rounded-md border border-bronze-600 bg-gradient-to-br from-steel-500 via-steel-700 to-steel-900 text-gold-400 shadow-rr-button transition-all duration-200 hover:border-gold-600 hover:text-gold-300 hover:shadow-rr-button-hover focus-visible:ring-2 focus-visible:ring-gold-400/40 focus-visible:outline-none"
    >
      {isDark ? (
        <Sun aria-hidden="true" className="size-5 drop-shadow-md" />
      ) : (
        <Moon aria-hidden="true" className="size-5 drop-shadow-md" />
      )}
    </button>
  )
}
