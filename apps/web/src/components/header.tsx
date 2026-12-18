import { Crown } from "lucide-react"
import { Link, NavLink } from "react-router"

import { cn } from "@workspace/ui/lib/utils"

import { useLanguage } from "@/i18n/language-provider"
import { tools } from "@/tools"

import { LanguageToggle } from "./language-toggle"
import { NavigationMenu } from "./navigation-menu"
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
    <header className="sticky top-0 z-40 flex h-16 items-center border-b border-trim-700 bg-panel/95 px-5 backdrop-blur-md">
      <NavigationMenu />

      <Link
        to="/"
        className="ml-3 flex min-w-0 items-center gap-2.5 rounded-sm sm:ml-4 md:ml-0"
      >
        <span className="emblem size-8">
          <Crown aria-hidden="true" className="size-4" />
        </span>

        <span className="min-w-0 truncate font-display text-base font-bold text-gold-400">
          {t.header.brand}
        </span>
      </Link>

      {/* Desktop: Navigation direkt in der Kopfzeile, sonst im Menü */}
      <nav className="ml-6 hidden items-center gap-1 md:flex">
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

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}
