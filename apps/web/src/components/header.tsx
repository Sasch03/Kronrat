import { Link } from "react-router"

import { useLanguage } from "@/i18n/language-provider"

import { LanguageToggle } from "./language-toggle"
import { NavigationMenu } from "./navigation-menu"
import { Divider } from "./ornament"
import { ThemeToggle } from "./theme-toggle"

export function Header() {
  const { t } = useLanguage()

  return (
    <header className="sticky top-0 z-40 flex h-20 items-center border-b-2 border-trim-700 bg-panel/95 px-5 shadow-rr-header backdrop-blur-md">
      <NavigationMenu />

      <div className="ml-4 hidden h-9 w-px bg-gradient-to-b from-transparent via-trim-700 to-transparent sm:block" />

      <Link to="/" className="ml-3 min-w-0 rounded-sm sm:ml-4">
        <p className="truncate font-serif text-lg font-bold tracking-wide text-gold-400">
          {t.header.brand}
        </p>

        <p className="hidden text-xs tracking-[0.18em] text-ink-faint uppercase sm:block">
          {t.header.tagline}
        </p>
      </Link>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <Divider
          className="hidden text-trim-800 lg:flex"
          lineClassName="w-14"
        />
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}
