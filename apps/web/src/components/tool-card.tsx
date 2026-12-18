import { ChevronRight } from "lucide-react"
import { Link } from "react-router"

import { useLanguage } from "@/i18n/language-provider"
import type { Tool } from "@/tools"

export function ToolCard({ tool }: { tool: Tool }) {
  const { t } = useLanguage()
  const Icon = tool.icon
  const text = t.tools[tool.id]

  return (
    <Link
      to={tool.path}
      className="group relative block overflow-hidden rounded-xl border border-trim-700 bg-panel shadow-rr-card transition-all duration-300 outline-none hover:border-gold-600 hover:shadow-rr-card-hover focus-visible:border-gold-400 focus-visible:ring-2 focus-visible:ring-gold-400/40"
    >
      <article className="relative h-full p-6">
        <div className="mb-6 flex items-start justify-between">
          <div className="emblem size-12">
            <Icon aria-hidden="true" className="size-6" />
          </div>

          <ChevronRight
            aria-hidden="true"
            className="size-5 text-trim-900 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-gold-600"
          />
        </div>

        <h2 className="font-display text-2xl font-semibold text-ink-heading">
          {text.title}
        </h2>

        <p className="mt-3 leading-6 text-ink-muted">{text.description}</p>

        <div className="mt-7 border-t border-line pt-4">
          <span className="inline-block rounded-full border border-trim-800 bg-panel-raised px-2.5 py-0.5 text-xs font-medium text-ink-soft">
            {t.status[tool.status]}
          </span>
        </div>
      </article>
    </Link>
  )
}
