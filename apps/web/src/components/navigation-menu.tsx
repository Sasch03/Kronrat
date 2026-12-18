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
        className="group border-bronze-600 from-steel-500 via-steel-700 to-steel-900 text-gold-400 hover:border-gold-600 hover:text-gold-300 relative flex size-11 cursor-pointer items-center justify-center rounded-md border bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_3px_8px_rgba(0,0,0,0.6)] transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_12px_rgba(196,164,94,0.25)]"
        aria-label="Navigation öffnen"
      >
        {rivets.map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={cn(
              "bg-rivet absolute size-1 rounded-full shadow-inner",
              position
            )}
          />
        ))}

        <Menu className="size-6 drop-shadow-md" />
      </SheetTrigger>

      <SheetContent
        side="left"
        className="border-bronze-500 bg-coal text-parchment w-80 border-r shadow-[10px_0_35px_rgba(0,0,0,0.65)]"
      >
        <SheetHeader className="border-bronze-800 border-b pb-5">
          <div className="mb-2 flex items-center gap-3">
            <div className="border-bronze-600 bg-umber text-gold-500 flex size-10 items-center justify-center rounded-md border">
              <Castle className="size-5" />
            </div>

            <div>
              <SheetTitle className="text-gold-400 font-serif text-xl tracking-wide">
                Royal Revolt 2
              </SheetTitle>

              <SheetDescription className="text-dust">
                Rechner & Simulator
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <Divider className="text-bronze-800 px-4" lineClassName="flex-1" />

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
                    ? "border-bronze-800 bg-bark text-gold-400 hover:bg-bark-hover font-medium"
                    : "text-sand-light hover:border-bronze-900 hover:bg-umber hover:text-gold-400 border-transparent"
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
