import { Castle, Shield } from "lucide-react"

import { Divider } from "@/components/ornament"
import { ToolCard } from "@/components/tool-card"
import { tools } from "@/tools"

export function Home() {
  return (
    <main className="relative flex-1 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gold-600/5 blur-[120px]"
      />

      <section className="relative mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <Divider className="mb-12 gap-4 text-bronze-800" lineClassName="w-20">
          <span className="text-xs">◆</span>
          <Shield className="size-5 text-bronze-500" />
          <span className="text-xs">◆</span>
        </Divider>

        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-7 flex size-16 items-center justify-center rounded-lg border border-bronze-600 bg-gradient-to-br from-plate to-panel text-gold-500 shadow-rr-plate">
            <Castle aria-hidden="true" className="size-8" />
          </div>

          <p className="mb-4 text-xs font-semibold tracking-[0.35em] text-bronze-500 uppercase">
            Royal Revolt 2 Tools
          </p>

          <h1 className="font-serif text-4xl font-bold tracking-wide text-ink sm:text-5xl lg:text-6xl">
            Willkommen, König
          </h1>

          <Divider
            className="mx-auto my-6 max-w-md text-bronze-800"
            lineClassName="flex-1"
          />

          <p className="mx-auto max-w-2xl text-base leading-7 text-ink-muted sm:text-lg">
            Rechner und Simulatoren für Royal Revolt 2. Wähle ein Werkzeug und
            plane deine nächsten Schritte.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
          {tools.map((tool) => (
            <ToolCard key={tool.path} tool={tool} />
          ))}
        </div>

        <Divider className="mt-20 text-bronze-900">
          <span className="text-[9px]">◆</span>
          <span className="text-xs">◆</span>
          <span className="text-[9px]">◆</span>
        </Divider>
      </section>
    </main>
  )
}

export default Home
