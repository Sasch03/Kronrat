import { Castle, Shield } from "lucide-react"

import { Divider } from "@/components/ornament"
import { ToolCard } from "@/components/tool-card"
import { tools } from "@/tools"

export function Home() {
  return (
    <main className="relative flex-1 overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-gold-600/5 pointer-events-none absolute top-0 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full blur-[120px]"
      />

      <section className="relative mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <Divider className="text-bronze-800 mb-12 gap-4" lineClassName="w-20">
          <span className="text-xs">◆</span>
          <Shield className="text-bronze-500 size-5" />
          <span className="text-xs">◆</span>
        </Divider>

        <div className="mx-auto max-w-3xl text-center">
          <div className="border-bronze-600 from-plate to-coal text-gold-500 mx-auto mb-7 flex size-16 items-center justify-center rounded-lg border bg-gradient-to-br shadow-[0_8px_25px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,230,160,0.12)]">
            <Castle aria-hidden="true" className="size-8" />
          </div>

          <p className="text-bronze-500 mb-4 text-xs font-semibold tracking-[0.35em] uppercase">
            Royal Revolt 2 Tools
          </p>

          <h1 className="text-parchment font-serif text-4xl font-bold tracking-wide sm:text-5xl lg:text-6xl">
            Willkommen, König
          </h1>

          <Divider
            className="text-bronze-800 mx-auto my-6 max-w-md"
            lineClassName="flex-1"
          />

          <p className="text-sand mx-auto max-w-2xl text-base leading-7 sm:text-lg">
            Rechner und Simulatoren für Royal Revolt 2. Wähle ein Werkzeug und
            plane deine nächsten Schritte.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
          {tools.map((tool) => (
            <ToolCard key={tool.path} tool={tool} />
          ))}
        </div>

        <Divider className="text-bronze-900 mt-20">
          <span className="text-[9px]">◆</span>
          <span className="text-xs">◆</span>
          <span className="text-[9px]">◆</span>
        </Divider>
      </section>
    </main>
  )
}

export default Home
