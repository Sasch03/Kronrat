import { Castle } from "lucide-react"

import { ToolCard } from "@/components/tool-card"
import { useLanguage } from "@/i18n/language-provider"
import { tools } from "@/tools"

export function Home() {
  const { t } = useLanguage()

  return (
    <main className="relative flex-1 overflow-hidden">
      <section className="relative mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-7 emblem size-16">
            <Castle aria-hidden="true" className="size-8" />
          </div>

          <p className="mb-4 eyebrow text-trim-500">{t.home.eyebrow}</p>

          <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl lg:text-6xl">
            {t.home.title}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg">
            {t.home.intro}
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.path} tool={tool} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default Home
