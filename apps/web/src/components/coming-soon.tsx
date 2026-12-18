import { ArrowLeft, Hammer } from "lucide-react"
import { Link } from "react-router"

import { CornerGems, Divider } from "@/components/ornament"
import type { Tool } from "@/tools"

/** Platzhalter-Seite für Werkzeuge, die noch gebaut werden */
export function ComingSoon({ tool }: { tool: Tool }) {
  const Icon = tool.icon

  return (
    <main className="relative flex-1">
      <section className="mx-auto max-w-3xl px-6 py-16 text-center lg:py-24">
        <div className="border-bronze-600 from-plate to-coal text-gold-500 mx-auto mb-7 flex size-16 items-center justify-center rounded-lg border bg-gradient-to-br shadow-[0_8px_25px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,230,160,0.12)]">
          <Icon aria-hidden="true" className="size-8" />
        </div>

        <h1 className="text-parchment font-serif text-4xl font-bold tracking-wide sm:text-5xl">
          {tool.title}
        </h1>

        <Divider
          className="text-bronze-800 mx-auto my-6 max-w-sm"
          lineClassName="flex-1"
        />

        <p className="text-sand mx-auto max-w-xl text-base leading-7 sm:text-lg">
          {tool.description}
        </p>

        <div className="border-line bg-umber/60 relative mx-auto mt-12 max-w-md rounded-lg border px-6 py-8">
          <CornerGems />
          <Hammer
            aria-hidden="true"
            className="text-bronze-500 mx-auto mb-3 size-6"
          />
          <p className="text-bronze-500 text-xs tracking-[0.18em] uppercase">
            In Arbeit
          </p>
          <p className="text-dust mt-2 text-sm">
            Dieses Werkzeug wird gerade geschmiedet.
          </p>
        </div>

        <Link
          to="/"
          className="text-sand-light hover:text-gold-400 mt-10 inline-flex items-center gap-2 text-sm transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Zurück zur Startseite
        </Link>
      </section>
    </main>
  )
}
