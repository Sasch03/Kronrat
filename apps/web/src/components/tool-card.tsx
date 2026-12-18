import { ChevronRight } from "lucide-react"
import { Link } from "react-router"

import { CornerGems } from "@/components/ornament"
import { statusLabel, type Tool } from "@/tools"

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon

  return (
    <Link
      to={tool.path}
      className="group border-bronze-700 from-umber via-ash to-coal hover:border-gold-600 focus-visible:border-gold-400 focus-visible:ring-gold-400/40 relative block overflow-hidden rounded-lg border bg-gradient-to-br p-[1px] shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-all duration-300 outline-none hover:shadow-[0_12px_40px_rgba(0,0,0,0.55)] focus-visible:ring-2"
    >
      <article className="border-line relative h-full rounded-[7px] border p-7">
        <CornerGems />

        <div className="mb-6 flex items-start justify-between">
          <div className="border-bronze-800 bg-bark text-gold-500 flex size-12 items-center justify-center rounded-md border">
            <Icon aria-hidden="true" className="size-6" />
          </div>

          <ChevronRight
            aria-hidden="true"
            className="text-bronze-900 group-hover:text-gold-600 size-5 transition-transform duration-300 group-hover:translate-x-1"
          />
        </div>

        <h2 className="text-vellum font-serif text-2xl font-semibold">
          {tool.title}
        </h2>

        <p className="text-sand mt-3 leading-6">{tool.description}</p>

        <div className="border-line mt-7 border-t pt-4">
          <span className="text-bronze-500 text-xs tracking-[0.18em] uppercase">
            {statusLabel[tool.status]}
          </span>
        </div>
      </article>
    </Link>
  )
}
