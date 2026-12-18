import { ArrowLeft, Hammer } from "lucide-react"
import { Link } from "react-router"

import { useLanguage } from "@/i18n/language-provider"
import type { Tool } from "@/tools"

/** Platzhalter-Seite für Werkzeuge, die noch gebaut werden */
export function ComingSoon({ tool }: { tool: Tool }) {
  const { t } = useLanguage()
  const Icon = tool.icon
  const text = t.tools[tool.id]

  return (
    <main className="relative flex-1">
      <section className="mx-auto max-w-3xl px-6 py-16 text-center lg:py-24">
        <div className="mx-auto mb-7 emblem size-16">
          <Icon aria-hidden="true" className="size-8" />
        </div>

        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
          {text.title}
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-ink-muted sm:text-lg">
          {text.description}
        </p>

        <div className="relative mx-auto mt-12 max-w-md rounded-xl border border-trim-800 bg-panel-raised/70 px-6 py-8">
          <Hammer
            aria-hidden="true"
            className="mx-auto mb-3 size-6 text-trim-500"
          />
          <p className="inline-block rounded-full border border-trim-800 bg-panel-raised px-2.5 py-0.5 text-xs font-medium text-ink-soft">
            {t.comingSoon.badge}
          </p>
          <p className="mt-2 text-sm text-ink-faint">{t.comingSoon.text}</p>
        </div>

        <Link to="/" className="mt-10 button-action">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t.common.backHome}
        </Link>
      </section>
    </main>
  )
}
