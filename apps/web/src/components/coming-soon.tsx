import { ArrowLeft, Hammer } from "lucide-react"
import { Link } from "react-router"

import { CornerGems, Divider } from "@/components/ornament"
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

        <h1 className="font-serif text-4xl font-bold tracking-wide text-ink sm:text-5xl">
          {text.title}
        </h1>

        <Divider
          className="mx-auto my-6 max-w-sm text-trim-800"
          lineClassName="flex-1"
        />

        <p className="mx-auto max-w-xl text-base leading-7 text-ink-muted sm:text-lg">
          {text.description}
        </p>

        <div className="relative mx-auto mt-12 max-w-md rounded-2xl border-2 border-trim-800 bg-panel-raised/70 px-6 py-8">
          <CornerGems />
          <Hammer
            aria-hidden="true"
            className="mx-auto mb-3 size-6 text-trim-500"
          />
          <p className="inline-block rounded-full border border-trim-800 bg-panel px-3 py-1 text-xs tracking-[0.18em] text-trim-500 uppercase">
            {t.comingSoon.badge}
          </p>
          <p className="mt-2 text-sm text-ink-faint">{t.comingSoon.text}</p>
        </div>

        <Link to="/" className="mt-10 button-royal">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t.common.backHome}
        </Link>
      </section>
    </main>
  )
}
