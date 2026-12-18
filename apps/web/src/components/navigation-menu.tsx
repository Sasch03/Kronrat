import { useState } from "react"
import { Castle, Menu, type LucideIcon } from "lucide-react"
import { NavLink } from "react-router"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { cn } from "@workspace/ui/lib/utils"

import { Divider } from "@/components/ornament"
import { tools } from "@/tools"

type NavItem = { path: string; title: string; icon: LucideIcon }

const navItems: NavItem[] = [
  { path: "/", title: "Startseite", icon: Castle },
  ...tools,
]

const rivets = [
  "top-1 left-1",
  "top-1 right-1",
  "bottom-1 left-1",
  "right-1 bottom-1",
]

export function NavigationMenu() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="group relative flex size-11 cursor-pointer items-center justify-center rounded-md border border-bronze-600 bg-gradient-to-br from-steel-500 via-steel-700 to-steel-900 text-gold-400 shadow-rr-button transition-all duration-200 hover:border-gold-600 hover:text-gold-300 hover:shadow-rr-button-hover"
        aria-label="Navigation öffnen"
      >
        {rivets.map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={cn(
              "absolute size-1 rounded-full bg-rivet shadow-inner",
              position
            )}
          />
        ))}

        <Menu className="size-6 drop-shadow-md" />
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-80 border-r border-bronze-500 bg-panel text-ink shadow-rr-sheet"
      >
        <SheetHeader className="border-b border-bronze-800 pb-5">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md border border-bronze-600 bg-panel-raised text-gold-500">
              <Castle className="size-5" />
            </div>

            <div>
              <SheetTitle className="font-serif text-xl tracking-wide text-gold-400">
                Royal Revolt 2
              </SheetTitle>

              <SheetDescription className="text-ink-faint">
                Rechner & Simulator
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <Divider className="px-4 text-bronze-800" lineClassName="flex-1" />

        <nav className="flex flex-col gap-2 px-4">
          {navItems.map(({ path, title, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-md border px-4 py-3 text-sm transition-colors",
                  isActive
                    ? "border-bronze-800 bg-well font-medium text-gold-400 hover:bg-well-hover"
                    : "border-transparent text-ink-soft hover:border-bronze-900 hover:bg-panel-raised hover:text-gold-400"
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
