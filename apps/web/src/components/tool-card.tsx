import { ChevronRight } from "lucide-react"
import { Link } from "react-router"

import { CornerGems } from "@/components/ornament"
import { useLanguage } from "@/i18n/language-provider"
import type { Tool } from "@/tools"

export function ToolCard({ tool }: { tool: Tool }) {
  const { t } = useLanguage()
  const Icon = tool.icon
  const text = t.tools[tool.id]

  return (
    <Link
      to={tool.path}
      className="group relative block overflow-hidden rounded-2xl border-2 border-trim-700 bg-gradient-to-br from-panel-raised via-panel-mid to-panel p-1 shadow-rr-card transition-all duration-300 outline-none hover:border-gold-600 hover:shadow-rr-card-hover focus-visible:border-gold-400 focus-visible:ring-2 focus-visible:ring-gold-400/40"
    >
      <article className="relative h-full rounded-xl border border-line p-7">
        <CornerGems />

        <div className="mb-6 flex items-start justify-between">
          <div className="emblem size-12">
            <Icon aria-hidden="true" className="size-6" />
          </div>

          <ChevronRight
            aria-hidden="true"
            className="size-5 text-trim-900 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-gold-600"
          />
        </div>

        <h2 className="font-serif text-2xl font-semibold text-ink-heading">
          {text.title}
        </h2>

        <p className="mt-3 leading-6 text-ink-muted">{text.description}</p>

        <div className="mt-7 border-t border-line pt-4">
          <span className="inline-block rounded-full border border-trim-800 bg-panel px-3 py-1 text-xs tracking-[0.18em] text-trim-500 uppercase">
            {t.status[tool.status]}
          </span>
        </div>
      </article>
    </Link>
  )
}
