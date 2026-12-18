import { useState } from "react"
import { Castle, Menu, type LucideIcon } from "lucide-react"
import { NavLink, useLocation } from "react-router"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { cn } from "@workspace/ui/lib/utils"

import { useLanguage } from "@/i18n/language-provider"
import { tools } from "@/tools"

type NavItem = { path: string; title: string; icon: LucideIcon }

export function NavigationMenu() {
  const { pathname } = useLocation()
  const { t } = useLanguage()

  // Das Menü gilt nur für die Seite, auf der es geöffnet wurde: Bei jedem
  // Seitenwechsel (Klick, Zurück-Taste, Link) ist es automatisch wieder zu.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null)

  const navItems: NavItem[] = [
    { path: "/", title: t.nav.home, icon: Castle },
    ...tools.map((tool) => ({
      path: tool.path,
      title: t.tools[tool.id].title,
      icon: tool.icon,
    })),
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="group knob md:hidden" aria-label={t.nav.open}>
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent
        side="left"
        closeLabel={t.nav.close}
        className="w-80 border-r border-trim-500 bg-panel text-ink shadow-rr-sheet"
      >
        <SheetHeader className="border-b border-trim-800 pb-5">
          <div className="mb-2 flex items-center gap-3">
            <div className="emblem size-10 rounded-lg">
              <Castle className="size-5" />
            </div>

            <div>
              <SheetTitle className="font-display text-xl text-gold-400">
                {t.header.brand}
              </SheetTitle>

              <SheetDescription className="text-ink-faint">
                {t.header.tagline}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <nav className="flex flex-col gap-2 px-4">
          {navItems.map(({ path, title, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "border-transparent bg-royal font-medium text-on-royal hover:bg-royal-hover"
                    : "border-transparent text-ink-soft hover:border-trim-900 hover:bg-panel-raised hover:text-gold-400"
                )
              }
            >
              <Icon className="size-4" />
              {title}
            </NavLink>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
