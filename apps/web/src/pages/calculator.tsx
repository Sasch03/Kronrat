import { BookOpen, Database } from "lucide-react"
import { Link } from "react-router"

import { CornerGems, Divider } from "@/components/ornament"
import { Segmented } from "@/components/segmented"
import { SelectField } from "@/components/select-field"
import {
  LevelRangeFields,
  UpgradeSummary,
} from "@/components/upgrade-calculator"
import { WikiSource } from "@/components/wiki-source"
import rawData from "@/data/upgrades.json"
import { useLanguage } from "@/i18n/language-provider"
import { useUpgradeSelection } from "@/lib/upgrade-selection"
import {
  type UpgradeCategory,
  type UpgradeData,
  type UpgradeItem,
} from "@/lib/upgrades"
import { getTool } from "@/tools"

const data = rawData as UpgradeData

const categories: UpgradeCategory[] = ["tower", "building"]

/* ------------------------------------------------------------------ */
/* Seite                                                              */
/* ------------------------------------------------------------------ */

export function Calculator() {
  const { t } = useLanguage()
  const tool = getTool("calculator")
  const Icon = tool.icon

  return (
    <main className="relative flex-1">
      <section className="mx-auto max-w-5xl px-6 py-14 lg:py-20">
        <header className="text-center">
          <div className="mx-auto mb-7 emblem size-16">
            <Icon aria-hidden="true" className="size-8" />
          </div>
          <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
            {t.tools.calculator.title}
          </h1>
          <Divider
            className="mx-auto my-6 max-w-sm text-trim-800"
            lineClassName="flex-1"
          />
          <p className="mx-auto max-w-2xl text-base leading-7 text-ink-muted sm:text-lg clean:mt-4">
            {t.upgrades.intro}
          </p>
        </header>

        {data.items.length > 0 ? <UpgradeCalculator /> : <EmptyState />}
      </section>
    </main>
  )
}

function EmptyState() {
  const { t } = useLanguage()

  return (
    <div className="panel-card mx-auto mt-12 max-w-md px-6 py-8 text-center">
      <CornerGems />
      <Database
        aria-hidden="true"
        className="mx-auto mb-3 size-6 text-trim-500"
      />
      <h2 className="font-display text-lg font-semibold text-ink-heading">
        {t.upgrades.empty.title}
      </h2>
      <p className="mt-2 text-sm text-ink-faint">{t.upgrades.empty.text}</p>
    </div>
  )
}

function UpgradeCalculator() {
  const { t, locale } = useLanguage()
  const selection = useUpgradeSelection()
  const itemName = (i: UpgradeItem) => t.upgradeItems[i.id] ?? i.name

  const item =
    data.items.find((i) => i.id === selection.current) ?? data.items[0]
  const range = selection.rangeOf(item)

  const availableCategories = categories.filter((c) =>
    data.items.some((i) => i.category === c)
  )

  return (
    <div className="mt-12 grid items-start gap-6 lg:grid-cols-[24rem_1fr]">
      {/* Eingaben */}
      <form
        className="panel-card flex flex-col gap-5 p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <CornerGems />

        {availableCategories.length > 1 && (
          <Segmented
            label={t.upgrades.category}
            value={item.category}
            className="w-full [&>button]:flex-1"
            options={availableCategories.map((c) => ({
              value: c,
              label: t.upgrades.categories[c],
              title: t.upgrades.categories[c],
            }))}
            onChange={(category) => {
              const first = data.items
                .filter((i) => i.category === category)
                .sort((a, b) =>
                  itemName(a).localeCompare(itemName(b), locale)
                )[0]
              if (first) selection.selectItem(first.id)
            }}
          />
        )}

        <SelectField
          label={t.upgrades.item}
          value={item.id}
          options={data.items
            .filter((i) => i.category === item.category)
            .map((i) => ({ value: i.id, label: itemName(i) }))
            .sort((a, b) => a.label.localeCompare(b.label, locale))}
          onChange={(itemId) => selection.selectItem(itemId)}
        />

        <LevelRangeFields
          item={item}
          range={range}
          onChange={(change) => selection.setRange(item, change)}
        />

        <Link
          to={`/wiki/${item.id}`}
          className="inline-flex items-center gap-2 self-start text-sm text-ink-muted underline decoration-trim-800 underline-offset-2 hover:text-gold-400"
        >
          <BookOpen aria-hidden="true" className="size-4" />
          {t.upgrades.openInWiki(itemName(item))}
        </Link>
      </form>

      {/* Ergebnis */}
      <section className="panel-card flex flex-col gap-6 p-6 sm:p-8">
        <CornerGems />
        <UpgradeSummary item={item} range={range} title={itemName(item)} />
        <WikiSource
          name={item.name}
          url={item.url}
          lastEdited={item.lastEdited}
          importedAt={data.importedAt}
        >
          <p>{t.upgrades.costRule}</p>
        </WikiSource>
      </section>
    </div>
  )
}

export default Calculator
