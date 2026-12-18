import { Link } from "react-router"

import { NavigationMenu } from "./navigation-menu"
import { Divider } from "./ornament"
import { ThemeToggle } from "./theme-toggle"

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-20 items-center border-b border-bronze-700 bg-panel/95 px-5 shadow-rr-header backdrop-blur-md">
      <NavigationMenu />

      <div className="ml-4 h-9 w-px bg-gradient-to-b from-transparent via-bronze-700 to-transparent" />

      <Link to="/" className="ml-4 rounded-sm">
        <p className="font-serif text-lg font-bold tracking-wide text-gold-400">
          Royal Revolt 2
        </p>

        <p className="text-xs tracking-[0.18em] text-ink-faint uppercase">
          Calculator & Simulator
        </p>
      </Link>

      <div className="ml-auto flex items-center gap-4">
        <Divider
          className="hidden text-bronze-800 sm:flex"
          lineClassName="w-14"
        />
        <ThemeToggle />
      </div>
    </header>
  )
}
