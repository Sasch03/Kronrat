import { Link } from "react-router"

import { NavigationMenu } from "./navigation-menu"
import { Divider } from "./ornament"

export function Header() {
  return (
    <header className="border-bronze-700 bg-coal/95 sticky top-0 z-40 flex h-20 items-center border-b px-5 shadow-[0_4px_20px_rgba(0,0,0,0.55)] backdrop-blur-md">
      <NavigationMenu />

      <div className="via-bronze-700 ml-4 h-9 w-px bg-gradient-to-b from-transparent to-transparent" />

      <Link to="/" className="ml-4 rounded-sm">
        <p className="text-gold-400 font-serif text-lg font-bold tracking-wide">
          Royal Revolt 2
        </p>

        <p className="text-dust text-xs tracking-[0.18em] uppercase">
          Calculator & Simulator
        </p>
      </Link>

      <Divider
        className="text-bronze-800 ml-auto hidden sm:flex"
        lineClassName="w-14"
      />
    </header>
  )
}
