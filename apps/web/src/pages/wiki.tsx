import { Calculator, Database } from "lucide-react"
import { useState } from "react"
import { Link, Navigate, NavLink, useNavigate, useParams } from "react-router"

import { cn } from "@workspace/ui/lib/utils"

import { Segmented } from "@/components/segmented"
import {
  LevelRangeFields,
  UpgradeSummary,
} from "@/components/upgrade-calculator"
import { StatIcon } from "@/components/stat-icon"
import { WikiSource } from "@/components/wiki-source"
import rawUpgrades from "@/data/upgrades.json"
import rawData from "@/data/wiki.json"
import { useLanguage } from "@/i18n/language-provider"
import {
  columnKey,
  localizeValue,
  type TypedValue,
  type WikiData,
  type WikiEntry,
} from "@/lib/towers"
import { useUpgradeSelection, type LevelRange } from "@/lib/upgrade-selection"
import type {
  Currency,
  UpgradeCategory,
  UpgradeData,
  UpgradeItem,
} from "@/lib/upgrades"
import { CELL_SEPARATOR } from "@/lib/wiki"
import { getTool } from "@/tools"

const data = rawData as WikiData
const upgrades = rawUpgrades as UpgradeData

const categories: UpgradeCategory[] = [
  "tower",
  "building",
  "troop",
  "spell",
  "scroll",
]
const currencyTokens = new Set(["gems", "pearls"])

export function Wiki() {
  const { t } = useLanguage()
  const { entryId } = useParams()
  const Icon = getTool("wiki").icon

  const entry = entryId
    ? data.entries.find((e) => e.id === entryId)
    : data.entries[0]

  // Unbekannte Adresse wie /wiki/xyz → zurück zur Übersicht
  if (entryId && !entry) return <Navigate to="/wiki" replace />

  return (
    <main className="relative flex-1">
      <section className="mx-auto max-w-6xl px-6 py-14 lg:py-20">
        <header className="text-center">
          <div className="mx-auto mb-7 emblem size-16">
            <Icon aria-hidden="true" className="size-8" />
          </div>
          <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
            {t.tools.wiki.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg">
            {t.wiki.intro}
          </p>
        </header>

        {entry ? (
          <>
            <EntryPicker active={entry} />
            {/* key: Reiterwahl beim Wechsel des Eintrags zurücksetzen */}
            <EntryDetails key={entry.id} entry={entry} />
          </>
        ) : (
          <EmptyState />
        )}
      </section>
    </main>
  )
}

function EmptyState() {
  const { t } = useLanguage()

  return (
    <div className="panel-card mx-auto mt-12 max-w-md px-6 py-8 text-center">
      <Database
        aria-hidden="true"
        className="mx-auto mb-3 size-6 text-trim-500"
      />
      <h2 className="font-display text-lg font-semibold text-ink-heading">
        {t.wiki.empty.title}
      </h2>
      <p className="mt-2 text-sm text-ink-faint">{t.wiki.empty.text}</p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Hilfen für die Anzeige                                             */
/* ------------------------------------------------------------------ */

function useTowerText() {
  const { t, locale } = useLanguage()

  const name = (entry: WikiEntry) => t.upgradeItems[entry.id] ?? entry.name

  /** Wert aus dem Wiki in der gewählten Sprache */
  const value = (text: string, column = ""): string => {
    // "Varies ▲": Pfeil zeigt, dass der Wert mit der Stufe steigt
    const arrow = text.match(/^(.*?)\s*([▲▼])$/)
    if (arrow) return `${value(arrow[1], column)} ${arrow[2]}`

    const word = t.wiki.values[text.toLowerCase()]
    if (word) return word

    // Namen von Truppen, Zaubern und Bauwerken, z. B. "Knight" beim Allianzturm
    const item =
      t.upgradeItems[
        text
          .toLowerCase()
          .replace(/'/g, "")
          .replace(/[^a-z0-9]+/g, "-")
      ]
    if (item) return item

    const level = text.match(/^Level (\d+)$/i)
    if (level) return t.upgrades.level(Number(level[1]))

    return localizeValue(text, column, locale, t.upgrades.duration).replace(
      /\bVaries\b/i,
      t.wiki.values.varies
    )
  }

  const type = (key: string) => t.wiki.types[key] ?? key

  /**
   * Tabellenzelle: mehrere Werte (" · ") und Platzhalter wie {silo}
   * "{silo} Level 18" → "Silo Stufe 18", "{gems} 10K" → "10.000 Edelsteine"
   */
  const cell = (text: string, column: string) =>
    text
      .split(CELL_SEPARATOR)
      .map((part) => {
        const tokens = [...part.matchAll(/\{([a-z-]+)\}/g)].map((m) => m[1])
        const shown = value(part.replace(/\{[a-z-]+\}\s*/g, "").trim(), column)
        // In „Gem Cost“ steht die Währung schon in der Spalte: "1", nicht "1 Edelsteine"
        const currency =
          columnKey(column) === "gemcost"
            ? []
            : tokens.filter((token) => currencyTokens.has(token))
        const labels = tokens
          .filter((token) => !currencyTokens.has(token))
          .map((token) => t.upgradeItems[token] ?? token)
        return [
          ...labels,
          shown,
          ...currency.map((c) => t.upgrades.currencies[c as Currency]),
        ].join(" ")
      })
      .join(CELL_SEPARATOR)

  return { t, name, value, type, cell }
}

/* ------------------------------------------------------------------ */
/* Auswahl: Kategorie und Eintrag                                     */
/* ------------------------------------------------------------------ */

function EntryPicker({ active }: { active: WikiEntry }) {
  const { t, locale } = useLanguage()
  const { name } = useTowerText()
  const navigate = useNavigate()

  const entries = data.entries
    .filter((e) => e.category === active.category)
    .sort((a, b) => name(a).localeCompare(name(b), locale))

  const available = categories.filter((c) =>
    data.entries.some((e) => e.category === c)
  )

  return (
    <div className="mt-12 flex flex-col items-center gap-5">
      {available.length > 1 && (
        <Segmented
          label={t.upgrades.category}
          value={active.category}
          className="max-w-full overflow-x-auto sm:w-full sm:max-w-2xl sm:[&>button]:flex-1"
          options={available.map((c) => ({
            value: c,
            label: t.upgrades.categories[c],
            title: t.upgrades.categories[c],
          }))}
          onChange={(category) => {
            const first = data.entries
              .filter((e) => e.category === category)
              .sort((a, b) => name(a).localeCompare(name(b), locale))[0]
            if (first) navigate(`/wiki/${first.id}`)
          }}
        />
      )}

      <nav
        aria-label={t.upgrades.categories[active.category]}
        className="flex flex-wrap justify-center gap-2"
      >
        {entries.map((entry) => (
          <NavLink
            key={entry.id}
            to={`/wiki/${entry.id}`}
            aria-current={entry.id === active.id ? "page" : undefined}
            className={cn(
              "rounded-md border px-3 py-1 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none",
              entry.id === active.id
                ? "border-transparent bg-royal font-medium text-on-royal"
                : "border-trim-800 bg-panel text-ink-soft hover:border-trim-700 hover:text-gold-400"
            )}
          >
            {name(entry)}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Details eines Eintrags                                             */
/* ------------------------------------------------------------------ */

function EntryDetails({ entry: tower }: { entry: WikiEntry }) {
  const { t, name, value, type, cell } = useTowerText()
  const selection = useUpgradeSelection()

  // Baukosten gibt es nur, wenn das Objekt auch Upgrade-Daten hat
  const item = upgrades.items.find((i) => i.id === tower.id)
  const range = item ? selection.rangeOf(item) : null

  /** Klick auf Stufe N: N wird Ziel; liegt N nicht über „von“, nur dieser Schritt */
  const selectTarget = (level: number) => {
    if (!item || !range) return
    selection.setRange(
      item,
      level > range.from ? { to: level } : { from: level - 1, to: level }
    )
  }
  const inRange = (level: number) =>
    range !== null && level > range.from && level <= range.to

  // Truppen: Angriff und Verteidigung in eigenen Reitern
  const [variantIndex, setVariantIndex] = useState(0)
  const variants = tower.variants ?? []
  const table = variants[variantIndex] ?? tower
  // "Offensive Knight" → "Angriff", beim Nekromanten "Defensive Skeleton"
  // → "Skelett (Verteidigung)"
  const variantLabel = (label: string) => {
    const match = label.match(/^(offensive|defensive)\s+(.+)$/i)
    if (!match) return label
    const role = /^off/i.test(match[1])
      ? t.wiki.variants.offense
      : t.wiki.variants.defense
    const unit = match[2]
    if (unit.toLowerCase() === tower.name.toLowerCase()) return role
    const id = unit.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    return `${t.upgradeItems[id] ?? unit} (${role})`
  }
  // Nur Tabellen mit Upgrade-Kosten übernehmen per Klick das Ziel
  const costTable = table.columns.some(
    (column) => columnKey(column) === "upgradecost"
  )

  const statValue = (key: string, text: string) => {
    // "{troop-academy} Level 1" → "Truppenakademie Stufe 1"
    if (key === "requirement") return cell(text, key)
    if (
      key === "damage" ||
      key === "type" ||
      key === "specialdamage" ||
      // Bei Kugelblitz ist die Fähigkeit eine Schadensart
      (key === "ability" && t.wiki.types[text.toLowerCase()])
    ) {
      // Sonst z. B. "Varies" beim zweiten Schaden des Wikingers
      return t.wiki.types[text.toLowerCase()] ?? value(text)
    }
    // "Arrow Tower: Bullseye" → "Bullseye"
    if (key === "uniquerune") return value(text.replace(/^[^:]+:\s*/, ""))
    return value(text)
  }

  // Die meisten Gebäude haben im Wiki keinen Steckbrief – dann volle Breite
  const hasTraits =
    tower.resistances.length + tower.weaknesses.length + tower.perks.length > 0
  const hasProfile = tower.stats.length > 0 || hasTraits

  return (
    <div
      className={cn(
        "mt-8 grid items-start gap-6",
        hasProfile && "lg:grid-cols-[20rem_1fr]"
      )}
    >
      {hasProfile && (
        <div className="flex flex-col gap-6">
          {/* Steckbrief */}
          <section className="panel-card p-6">
            <h2 className="font-display text-xl font-semibold text-ink-heading">
              {name(tower)}
            </h2>
            <p className="mt-1 eyebrow text-trim-500">{t.wiki.profile}</p>

            <dl className="mt-5 flex flex-col gap-3 text-sm">
              {tower.stats.map((stat, index) => (
                <div
                  key={`${stat.key}-${index}`}
                  className="flex justify-between gap-4 border-b border-line/60 pb-2 last:border-0 last:pb-0"
                >
                  <dt className="flex items-center gap-2 text-ink-muted">
                    <StatIcon name={stat.key} reserve />
                    {t.wiki.stats[stat.key] ?? stat.key}
                  </dt>
                  <dd className="flex items-center justify-end gap-1.5 text-right font-medium text-ink">
                    {(stat.key === "damage" || stat.key === "type") && (
                      <StatIcon name={stat.value} />
                    )}
                    {statValue(stat.key, stat.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Resistenzen, Schwächen, Perks */}
          {hasTraits && (
            <section className="panel-card flex flex-col gap-5 p-6">
              <TypedList
                title={t.wiki.resistances}
                icon="resistances"
                items={tower.resistances}
                type={type}
                value={value}
                empty={t.wiki.none}
              />
              <TypedList
                title={t.wiki.weaknesses}
                icon="weaknesses"
                items={tower.weaknesses}
                type={type}
                value={value}
                empty={t.wiki.none}
              />
              <TypedList
                title={t.wiki.perks}
                icon="perks"
                items={tower.perks}
                type={type}
                value={value}
                empty={t.wiki.none}
              />
            </section>
          )}
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-6">
        {/* Stufentabelle */}
        <section className="panel-card flex min-w-0 flex-col gap-4 p-6">
          <div className="flex items-baseline justify-between gap-4">
            {hasProfile ? (
              <h2 className="font-display text-xl font-semibold text-ink-heading">
                {t.wiki.levels}
              </h2>
            ) : (
              <div>
                <h2 className="font-display text-xl font-semibold text-ink-heading">
                  {name(tower)}
                </h2>
                <p className="mt-1 eyebrow text-trim-500">{t.wiki.levels}</p>
              </div>
            )}
            <p className="text-sm text-ink-muted">
              {t.wiki.levelCount(table.rows.length)}
            </p>
          </div>

          {variants.length > 1 && (
            <Segmented
              label={t.wiki.variants.label}
              value={String(variantIndex)}
              className="self-start"
              options={variants.map((variant, index) => ({
                value: String(index),
                label: variantLabel(variant.label),
                title: variantLabel(variant.label),
              }))}
              onChange={(value) => setVariantIndex(Number(value))}
            />
          )}

          <div className="-mx-6 overflow-x-auto px-6">
            <table className="w-full text-sm whitespace-nowrap tabular-nums">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  {table.columns.map((column, index) => (
                    <th
                      // Spaltennamen können doppelt vorkommen (Wikinger: 2× Damage)
                      key={index}
                      scope="col"
                      className={cn(
                        "py-2 font-medium",
                        index === 0 ? "pr-4 pl-2 text-left" : "px-3 text-right"
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <StatIcon
                          name={columnKey(column)}
                          className="size-3.5"
                        />
                        {t.wiki.columns[columnKey(column)] ?? column}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => {
                  const level = Number(row[0])
                  const selectable =
                    item !== undefined && costTable && level > 0
                  const marked = selectable && inRange(level)
                  const target = marked && level === range?.to
                  return (
                    <tr
                      key={row[0]}
                      onClick={
                        selectable ? () => selectTarget(level) : undefined
                      }
                      className={cn(
                        "border-b border-line/60 text-ink-soft hover:bg-royal",
                        selectable && "cursor-pointer",
                        marked && "bg-gold-400/5",
                        target && "bg-gold-400/10"
                      )}
                    >
                      {row.map((text, index) =>
                        index === 0 ? (
                          <th
                            key={index}
                            scope="row"
                            className={cn(
                              "py-2 pr-4 pl-2 text-left font-semibold text-gold-400",
                              marked &&
                                "shadow-[inset_3px_0_0_var(--color-gold-500)]"
                            )}
                          >
                            {selectable ? (
                              <button
                                type="button"
                                aria-label={t.wiki.selectTarget(level)}
                                aria-pressed={target}
                                className="-mx-1 rounded px-1 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none"
                              >
                                {text}
                              </button>
                            ) : (
                              text
                            )}
                          </th>
                        ) : (
                          <td key={index} className="px-3 py-2 text-right">
                            {cell(text, table.columns[index])}
                          </td>
                        )
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <WikiSource
            name={tower.name}
            url={tower.url}
            lastEdited={tower.lastEdited}
            importedAt={data.importedAt}
          >
            {costTable && <p>{t.wiki.tableHint}</p>}
          </WikiSource>
        </section>

        {item && range && (
          <CostCard
            item={item}
            range={range}
            onChange={(change) => selection.setRange(item, change)}
          />
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Baukosten unter der Tabelle                                        */
/* ------------------------------------------------------------------ */

function CostCard({
  item,
  range,
  onChange,
}: {
  item: UpgradeItem
  range: LevelRange
  onChange: (change: Partial<LevelRange>) => void
}) {
  const { t } = useLanguage()
  const selection = useUpgradeSelection()

  return (
    <section className="panel-card flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="font-display text-xl font-semibold text-ink-heading">
          {t.wiki.costs}
        </h2>
        <Link
          to="/calculator"
          onClick={() => selection.selectItem(item.id)}
          className="inline-flex items-center gap-2 text-sm text-ink-muted underline decoration-trim-800 underline-offset-2 hover:text-gold-400"
        >
          <Calculator aria-hidden="true" className="size-4" />
          {t.wiki.openCalculator}
        </Link>
      </div>

      <LevelRangeFields
        item={item}
        range={range}
        onChange={onChange}
        className="sm:max-w-md"
      />

      <UpgradeSummary item={item} range={range} compact />

      <p className="text-xs leading-5 text-ink-faint">{t.wiki.costsHint}</p>
    </section>
  )
}

function TypedList({
  title,
  icon,
  items,
  type,
  value,
  empty,
}: {
  title: string
  /** Schlüssel für StatIcon, z. B. "resistances" */
  icon: string
  items: TypedValue[]
  type: (key: string) => string
  value: (text: string) => string
  empty: string
}) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <StatIcon name={icon} />
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-ink-faint">{empty}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1.5 text-sm">
          {items.map((item, index) => (
            <li key={index} className="flex justify-between gap-4">
              <span className="flex items-center gap-2 text-ink-muted">
                <StatIcon name={item.type} reserve />
                {type(item.type)}
              </span>
              <span className="font-medium text-ink tabular-nums">
                {value(item.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Wiki
