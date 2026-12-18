import { ChevronRight } from "lucide-react"
import { Link } from "react-router"

import { CornerGems } from "@/components/ornament"
import { statusLabel, type Tool } from "@/tools"

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon

  return (
    <Link
      to={tool.path}
      className="group relative block overflow-hidden rounded-lg border border-bronze-700 bg-gradient-to-br from-panel-raised via-panel-mid to-panel p-[1px] shadow-rr-card transition-all duration-300 outline-none hover:border-gold-600 hover:shadow-rr-card-hover focus-visible:border-gold-400 focus-visible:ring-2 focus-visible:ring-gold-400/40"
    >
      <article className="relative h-full rounded-[7px] border border-line p-7">
        <CornerGems />

        <div className="mb-6 flex items-start justify-between">
          <div className="flex size-12 items-center justify-center rounded-md border border-bronze-800 bg-well text-gold-500">
            <Icon aria-hidden="true" className="size-6" />
          </div>

          <ChevronRight
            aria-hidden="true"
            className="size-5 text-bronze-900 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-gold-600"
          />
        </div>

        <h2 className="font-serif text-2xl font-semibold text-ink-heading">
          {tool.title}
        </h2>

        <p className="mt-3 leading-6 text-ink-muted">{tool.description}</p>

        <div className="mt-7 border-t border-line pt-4">
          <span className="text-xs tracking-[0.18em] text-bronze-500 uppercase">
            {statusLabel[tool.status]}
          </span>
        </div>
      </article>
    </Link>
  )
}
