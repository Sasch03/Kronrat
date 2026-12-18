import { Crown } from "lucide-react"
import { Link, NavLink } from "react-router"

import { cn } from "@workspace/ui/lib/utils"

import { useLanguage } from "@/i18n/language-provider"
import { tools } from "@/tools"

import { LanguageToggle } from "./language-toggle"
import { NavigationMenu } from "./navigation-menu"
import { Divider } from "./ornament"
import { StyleToggle } from "./style-toggle"
import { ThemeToggle } from "./theme-toggle"

export function Header() {
  const { t } = useLanguage()

  const links = [
    { path: "/", title: t.nav.home },
    ...tools.map((tool) => ({
      path: tool.path,
      title: t.tools[tool.id].title,
    })),
  ]

  return (
    <header className="sticky top-0 z-40 flex h-20 items-center border-b-2 border-trim-700 bg-panel/95 px-5 shadow-rr-header backdrop-blur-md clean:h-16 clean:border-b">
      <NavigationMenu />

      <div className="ml-4 hidden ornament h-9 w-px bg-gradient-to-b from-transparent via-trim-700 to-transparent sm:block" />

      <Link
        to="/"
        className="ml-3 flex min-w-0 items-center gap-2.5 rounded-sm sm:ml-4 clean:md:ml-0"
      >
        {/* Im Clean-Stil ersetzt ein kleines Logo die Royal-Verzierung */}
        <span className="hidden clean:flex">
          <span className="emblem size-8">
            <Crown aria-hidden="true" className="size-4" />
          </span>
        </span>

        <span className="min-w-0">
          <span className="block truncate font-display text-lg font-bold text-gold-400 clean:text-base">
            {t.header.brand}
          </span>
          <span className="hidden text-xs tracking-[0.18em] text-ink-faint uppercase sm:block clean:sm:hidden">
            {t.header.tagline}
          </span>
        </span>
      </Link>

      {/* Clean-Stil, Desktop: Navigation direkt in der Kopfzeile */}
      <nav className="ml-6 hidden items-center gap-1 clean:md:flex">
        {links.map(({ path, title }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors",
                isActive
                  ? "bg-royal font-medium text-ink"
                  : "text-ink-muted hover:bg-royal hover:text-ink"
              )
            }
          >
            {title}
          </NavLink>
        ))}
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 clean:gap-2">
        <Divider
          className="hidden text-trim-800 lg:flex"
          lineClassName="w-14"
        />
        <StyleToggle className="hidden md:flex" />
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}
