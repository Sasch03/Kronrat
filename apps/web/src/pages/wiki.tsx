import { Calculator, Database } from "lucide-react"
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Link, Navigate, NavLink, useNavigate, useParams } from "react-router"

import { cn } from "@workspace/ui/lib/utils"

import { Segmented } from "@/components/segmented"
import {
  LevelRangeFields,
  UpgradeSummary,
} from "@/components/upgrade-calculator"
import { StatIcon } from "@/components/stat-icon"
import { WikiSource } from "@/components/wiki-source"
import rawRunes from "@/data/runes.json"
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
import { equipmentSlots } from "@/lib/equipment"
import { heroSetFile } from "@/lib/hero-set-file"
import { heroSetPurposeIcons, heroSetPurposes } from "@/lib/hero-sets"
import {
  runeTypes,
  type Rune,
  type RuneData,
  type RuneTable,
} from "@/lib/runes"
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
const runeData = rawRunes as RuneData

const categories: UpgradeCategory[] = [
  "tower",
  "building",
  "troop",
  "spell",
  "scroll",
]
const currencyTokens = new Set(["gems", "pearls"])

/** Runen: eine Gruppe je Art, dazu die Kosten */
const runeSections = [...runeTypes, "costs"] as const
type RuneSection = (typeof runeSections)[number]
const runeCostTables = Object.values(runeData.costs).flat()
const availableRuneSections = runeSections.filter((section) =>
  section === "costs"
    ? runeCostTables.length > 0
    : runeData.runes.some((rune) => rune.type === section)
)

/** Ausrüstung: eine Seite je Platz, dazu die Perks; Daten erst bei Bedarf laden */
const equipmentSections = [...equipmentSlots, "perks"] as const
type EquipmentSection = (typeof equipmentSections)[number]
const EquipmentDetails = lazy(() => import("./wiki-equipment"))

// Heldensets: alle oder nur die für einen Zweck, z. B. /wiki/hero-sets/xp
const heroSetSections = ["all", ...heroSetPurposes] as const
type HeroSetSection = (typeof heroSetSections)[number]
const HeroSetList = lazy(() => import("./wiki-hero-sets"))

type WikiCategory = UpgradeCategory | "rune" | "equipment" | "heroSets"

export function Wiki() {
  const { t } = useLanguage()
  const { entryId, runeSection, equipmentSection, heroSetSection } = useParams()
  const Icon = getTool("wiki").icon

  // /wiki/runes/units: Runen statt eines Eintrags
  const section =
    runeSection === undefined
      ? undefined
      : availableRuneSections.find((s) => s === runeSection)
  const equipment =
    equipmentSection === undefined
      ? undefined
      : equipmentSections.find((s) => s === equipmentSection)
  const heroSets =
    heroSetSection === undefined
      ? undefined
      : heroSetSections.find((s) => s === heroSetSection)
  const entry =
    runeSection !== undefined ||
    equipmentSection !== undefined ||
    heroSetSection !== undefined
      ? undefined
      : entryId
        ? data.entries.find((e) => e.id === entryId)
        : data.entries[0]

  // Unbekannte Adresse wie /wiki/xyz → zurück zur Übersicht
  if (
    (entryId && !entry) ||
    (runeSection !== undefined && !section) ||
    (equipmentSection !== undefined && !equipment) ||
    (heroSetSection !== undefined && !heroSets)
  ) {
    return <Navigate to="/wiki" replace />
  }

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

        {heroSets ? (
          <>
            <HeroSetPicker active={heroSets} />
            <Suspense
              fallback={
                <p className="mt-12 text-center text-sm text-ink-faint">
                  {t.heroSets.loading}
                </p>
              }
            >
              <HeroSetList purpose={heroSets} />
            </Suspense>
          </>
        ) : equipment ? (
          <>
            <EquipmentPicker active={equipment} />
            <Suspense
              fallback={
                <p className="mt-12 text-center text-sm text-ink-faint">
                  {t.equipment.loading}
                </p>
              }
            >
              <EquipmentDetails key={equipment} section={equipment} />
            </Suspense>
          </>
        ) : section ? (
          <>
            <RunePicker active={section} />
            <RuneDetails key={section} section={section} />
          </>
        ) : entry ? (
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

/** Wahl der Kategorie: Türme, Gebäude … und Runen */
function CategoryPicker({ active }: { active: WikiCategory }) {
  const { t, locale } = useLanguage()
  const { name } = useTowerText()
  const navigate = useNavigate()

  const available: WikiCategory[] = [
    ...categories.filter((c) => data.entries.some((e) => e.category === c)),
    ...(runeData.runes.length > 0 ? (["rune"] as const) : []),
    "equipment",
    "heroSets",
  ]

  // Schmal scrollt die Leiste: aktive Kategorie in die Mitte holen,
  // ohne die Seite selbst zu verschieben
  const wrapper = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const center = () => {
      const group = wrapper.current?.firstElementChild
      const button = group?.querySelector('[aria-pressed="true"]')
      if (!group || !button) return
      const box = group.getBoundingClientRect()
      const target = button.getBoundingClientRect()
      group.scrollLeft +=
        target.left + target.width / 2 - (box.left + box.width / 2)
    }
    center()
    // Mit der geladenen Schrift werden die Knöpfe breiter
    let mounted = true
    void document.fonts?.ready.then(() => mounted && center())
    return () => {
      mounted = false
    }
  }, [active])

  if (available.length < 2) return null

  const label = (category: WikiCategory) =>
    category === "rune"
      ? t.runes.title
      : category === "equipment"
        ? t.equipment.title
        : category === "heroSets"
          ? t.heroSets.title
          : t.upgrades.categories[category]

  return (
    <div ref={wrapper} className="flex w-full justify-center">
      <Segmented
        label={t.upgrades.category}
        value={active}
        // Schmal: waagerecht scrollen statt die Knöpfe zu stauchen
        className="max-w-full overflow-x-auto sm:w-full sm:max-w-4xl [&>button]:shrink-0 [&>button]:whitespace-nowrap sm:[&>button]:flex-1"
        options={available.map((c) => ({
          value: c,
          label: label(c),
          title: label(c),
        }))}
        onChange={(category) => {
          if (category === "rune") {
            navigate(`/wiki/runes/${availableRuneSections[0]}`)
            return
          }
          if (category === "heroSets") {
            navigate("/wiki/hero-sets/all")
            return
          }
          if (category === "equipment") {
            navigate(`/wiki/equipment/${equipmentSections[0]}`)
            return
          }
          const first = data.entries
            .filter((e) => e.category === category)
            .sort((a, b) => name(a).localeCompare(name(b), locale))[0]
          if (first) navigate(`/wiki/${first.id}`)
        }}
      />
    </div>
  )
}

/** Knopf in der Auswahlleiste unter den Kategorien */
function PickerLink({
  to,
  active,
  children,
}: {
  to: string
  active: boolean
  children: ReactNode
}) {
  return (
    <NavLink
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-md border px-3 py-1 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none",
        active
          ? "border-transparent bg-royal font-medium text-on-royal"
          : "border-trim-800 bg-panel text-ink-soft hover:border-trim-700 hover:text-gold-400"
      )}
    >
      {children}
    </NavLink>
  )
}

function EntryPicker({ active }: { active: WikiEntry }) {
  const { t, locale } = useLanguage()
  const { name } = useTowerText()

  const entries = data.entries
    .filter((e) => e.category === active.category)
    .sort((a, b) => name(a).localeCompare(name(b), locale))

  return (
    <div className="mt-12 flex flex-col items-center gap-5">
      <CategoryPicker active={active.category} />

      <nav
        aria-label={t.upgrades.categories[active.category]}
        className="flex flex-wrap justify-center gap-2"
      >
        {entries.map((entry) => (
          <PickerLink
            key={entry.id}
            to={`/wiki/${entry.id}`}
            active={entry.id === active.id}
          >
            {name(entry)}
          </PickerLink>
        ))}
      </nav>
    </div>
  )
}

function EquipmentPicker({ active }: { active: EquipmentSection }) {
  const { t } = useLanguage()

  return (
    <div className="mt-12 flex flex-col items-center gap-5">
      <CategoryPicker active="equipment" />

      <nav
        aria-label={t.equipment.title}
        className="flex flex-wrap justify-center gap-2"
      >
        {equipmentSections.map((section) => (
          <PickerLink
            key={section}
            to={`/wiki/equipment/${section}`}
            active={section === active}
          >
            {section === "perks"
              ? t.equipment.perksSection
              : t.equipment.slots[section]}
          </PickerLink>
        ))}
      </nav>
    </div>
  )
}

function HeroSetPicker({ active }: { active: HeroSetSection }) {
  const { t } = useLanguage()

  // Nur Zwecke, für die es Sets gibt – plus den gerade gewählten
  const used = new Set(heroSetFile.sets.flatMap((set) => set.purposes))
  const sections = heroSetSections.filter(
    (s) => s === "all" || s === active || used.has(s)
  )

  return (
    <div className="mt-12 flex flex-col items-center gap-5">
      <CategoryPicker active="heroSets" />

      {sections.length > 1 && (
        <nav
          aria-label={t.heroSets.purpose}
          className="flex flex-wrap justify-center gap-2"
        >
          {sections.map((section) => (
            <PickerLink
              key={section}
              to={`/wiki/hero-sets/${section}`}
              active={section === active}
            >
              <span className="inline-flex items-center gap-1.5">
                {section !== "all" && (
                  <StatIcon
                    name={heroSetPurposeIcons[section]}
                    className="size-3.5"
                  />
                )}
                {t.heroSets.sections[section]}
              </span>
            </PickerLink>
          ))}
        </nav>
      )}
    </div>
  )
}

function RunePicker({ active }: { active: RuneSection }) {
  const { t } = useLanguage()

  return (
    <div className="mt-12 flex flex-col items-center gap-5">
      <CategoryPicker active="rune" />

      <nav
        aria-label={t.runes.title}
        className="flex flex-wrap justify-center gap-2"
      >
        {availableRuneSections.map((section) => (
          <PickerLink
            key={section}
            to={`/wiki/runes/${section}`}
            active={section === active}
          >
            {t.runes.sections[section]}
          </PickerLink>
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

/* ------------------------------------------------------------------ */
/* Runen                                                              */
/* ------------------------------------------------------------------ */

function useRuneText() {
  const { t } = useLanguage()
  const { value } = useTowerText()

  const text = (rune: Rune) => t.runes.texts[rune.id]
  const label = (raw: string) => t.runes.labels[raw.toLowerCase()] ?? raw
  /** "+26s" → "+26 Sek", "-80%" → "-80 %", "1,000" → "1.000" */
  const amount = (raw: string) => {
    const [, sign = "", rest = ""] = raw.match(/^([+-]?)(.*)$/) ?? []
    return rest ? sign + value(rest) : "–"
  }

  return { t, text, label, amount }
}

function RuneDetails({ section }: { section: RuneSection }) {
  const { t } = useLanguage()
  if (section === "costs") return <RuneCosts />

  const runes = runeData.runes.filter((rune) => rune.type === section)
  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl font-semibold text-ink-heading">
          {t.runes.title} · {t.runes.sections[section]}
        </h2>
        <p className="text-sm text-ink-muted">{t.runes.count(runes.length)}</p>
      </div>

      <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        {runes.map((rune) => (
          <RuneCard key={rune.id} rune={rune} />
        ))}
      </div>

      <RuneSource>
        <p>{t.runes.levelHint}</p>
      </RuneSource>
    </div>
  )
}

function RuneSource({ children }: { children?: ReactNode }) {
  return (
    <WikiSource
      name="Runes"
      url={runeData.url}
      lastEdited={runeData.lastEdited}
      importedAt={runeData.importedAt}
    >
      {children}
    </WikiSource>
  )
}

function RuneCard({ rune }: { rune: Rune }) {
  const { t, text, label, amount } = useRuneText()
  const own = text(rune)
  const extras = rune.extras?.map((extra, i) => own?.extras?.[i] ?? extra)
  const { unique } = rune

  return (
    <article className="panel-card flex flex-col gap-4 p-6">
      <header>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-ink-heading">
            {own?.name ?? rune.name}
          </h3>
          {unique && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-trim-800 px-2 py-0.5 text-xs font-medium text-ink-soft">
              <StatIcon name="uniquerune" className="size-3.5" />
              {t.runes.unique}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {own?.description ?? rune.description}
        </p>
      </header>

      <table className="w-full text-sm tabular-nums">
        <thead>
          <tr className="border-b border-line text-ink-muted">
            <th scope="col" className="py-2 pr-4 text-left font-medium">
              {t.runes.level}
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              <span className="inline-flex items-center gap-1.5">
                {rune.icon && (
                  <StatIcon name={rune.icon} className="size-3.5" />
                )}
                {label(rune.label)}
              </span>
            </th>
            {extras && (
              <th scope="col" className="py-2 pl-3 text-right font-medium">
                {t.runes.extra}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rune.values.slice(0, 6).map((from, index) => (
            <tr
              key={index}
              className="border-b border-line/60 text-ink-soft last:border-0"
            >
              <th
                scope="row"
                className="py-1.5 pr-4 text-left font-semibold text-gold-400"
              >
                {index + 1}
              </th>
              <td className="py-1.5 text-right whitespace-nowrap">
                {t.runes.range(amount(from), amount(rune.values[index + 1]))}
              </td>
              {extras && (
                <td className="py-1.5 pl-3 text-right whitespace-nowrap">
                  {extras[index]}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {unique && (
        <div className="rounded-lg border border-line bg-royal/40 p-4 text-sm">
          <p className="eyebrow text-trim-500">{t.runes.uniqueEffect}</p>
          <p className="mt-2 leading-6 text-ink-soft">
            {own?.unique ?? unique.description}
          </p>
          {(unique.from || unique.to) && (
            <p className="mt-2 flex items-center gap-1.5 font-medium text-ink">
              {unique.icon && <StatIcon name={unique.icon} />}
              {unique.from && unique.to
                ? t.runes.range(amount(unique.from), amount(unique.to))
                : amount(unique.from || unique.to)}
            </p>
          )}
          {unique.note && (
            <p className="mt-1 text-ink-muted">
              {label(unique.note.label)}: {amount(unique.note.value)}
            </p>
          )}
        </div>
      )}
    </article>
  )
}

function RuneCosts() {
  const { t } = useLanguage()
  const { required, upgrade, apply } = runeData.costs

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
      {required.length > 0 && (
        <RuneCostCard
          title={t.runes.costs.required.title}
          hint={t.runes.costs.required.hint}
          tables={required}
        />
      )}
      {apply.length > 0 && (
        <RuneCostCard
          title={t.runes.costs.apply.title}
          hint={t.runes.costs.apply.hint}
          tables={apply}
        />
      )}
      {upgrade.length > 0 && (
        <RuneCostCard
          title={t.runes.costs.upgrade.title}
          hint={t.runes.costs.upgrade.hint}
          tables={upgrade}
          className="lg:col-span-2"
        />
      )}
    </div>
  )
}

function RuneCostCard({
  title,
  hint,
  tables,
  className,
}: {
  title: string
  hint: string
  tables: RuneTable[]
  className?: string
}) {
  const { t, value } = useTowerText()
  const [tab, setTab] = useState(0)
  const table = tables[tab] ?? tables[0]

  const tabLabel = (label: string | null) =>
    label ? (t.runes.tabs[label.toLowerCase()] ?? label) : ""
  // Die Währung steht schon in der Spalte: "75", nicht "75 Perlen"
  const amount = (text: string) =>
    value(text.replace(/\{[a-z-]+\}\s*/g, "").trim())

  return (
    <section className={cn("panel-card flex flex-col gap-4 p-6", className)}>
      <div>
        <h2 className="font-display text-xl font-semibold text-ink-heading">
          {title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{hint}</p>
      </div>

      {tables.length > 1 && (
        <Segmented
          label={title}
          value={String(tab)}
          className="max-w-full self-start overflow-x-auto"
          options={tables.map((table, index) => ({
            value: String(index),
            label: tabLabel(table.label),
            title: tabLabel(table.label),
          }))}
          onChange={(value) => setTab(Number(value))}
        />
      )}

      <div className="-mx-6 overflow-x-auto px-6">
        <table className="w-full text-sm whitespace-nowrap tabular-nums">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              {table.columns.map((column, index) => (
                <th
                  key={index}
                  scope="col"
                  className={cn(
                    "py-2 font-medium",
                    index === 0 ? "pr-4 pl-2 text-left" : "px-3 text-right"
                  )}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <StatIcon name={columnKey(column)} className="size-3.5" />
                    {t.runes.columns[columnKey(column)] ?? column}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr
                key={row[0]}
                className="border-b border-line/60 text-ink-soft"
              >
                {row.map((text, index) =>
                  index === 0 ? (
                    <th
                      key={index}
                      scope="row"
                      className="py-2 pr-4 pl-2 text-left font-semibold text-gold-400"
                    >
                      {text}
                    </th>
                  ) : (
                    <td key={index} className="px-3 py-2 text-right">
                      {amount(text)}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <RuneSource />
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
