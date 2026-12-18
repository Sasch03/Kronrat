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
