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
        <div className="mx-auto mb-7 flex size-16 items-center justify-center rounded-lg border border-bronze-600 bg-gradient-to-br from-plate to-panel text-gold-500 shadow-rr-plate">
          <Icon aria-hidden="true" className="size-8" />
        </div>

        <h1 className="font-serif text-4xl font-bold tracking-wide text-ink sm:text-5xl">
          {tool.title}
        </h1>

        <Divider
          className="mx-auto my-6 max-w-sm text-bronze-800"
          lineClassName="flex-1"
        />

        <p className="mx-auto max-w-xl text-base leading-7 text-ink-muted sm:text-lg">
          {tool.description}
        </p>

        <div className="relative mx-auto mt-12 max-w-md rounded-lg border border-line bg-panel-raised/60 px-6 py-8">
          <CornerGems />
          <Hammer
            aria-hidden="true"
            className="mx-auto mb-3 size-6 text-bronze-500"
          />
          <p className="text-xs tracking-[0.18em] text-bronze-500 uppercase">
            In Arbeit
          </p>
          <p className="mt-2 text-sm text-ink-faint">
            Dieses Werkzeug wird gerade geschmiedet.
          </p>
        </div>

        <Link
          to="/"
          className="mt-10 inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-gold-400"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Zurück zur Startseite
        </Link>
      </section>
    </main>
  )
}
