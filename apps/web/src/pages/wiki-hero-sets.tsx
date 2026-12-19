/**
 * Heldensets im Wiki: eigene Zusammenstellungen aus
 * src/data/hero-sets.json. Eigene Datei, weil sie die Ausrüstungsdaten
 * braucht und diese erst beim Öffnen geladen werden sollen.
 */

import { FlaskConical, TriangleAlert } from "lucide-react"
import { useId } from "react"

import { cn } from "@workspace/ui/lib/utils"

import { Badge, ItemLink, PerkLabel } from "@/components/equipment-parts"
import { StatIcon } from "@/components/stat-icon"
import rawEquipment from "@/data/equipment.json"
import { useLanguage } from "@/i18n/language-provider"
import {
  equipmentSlots,
  type EquipmentData,
  type EquipmentItem,
  type EquipmentSlot,
  type ItemPerk,
} from "@/lib/equipment"
import { heroSetFile, usesExample } from "@/lib/hero-set-file"
import {
  heroSetPurposeIcons,
  readHeroSets,
  type HeroSet,
  type HeroSetPurpose,
} from "@/lib/hero-sets"

const { sets, errors } = readHeroSets(
  heroSetFile,
  (rawEquipment as EquipmentData).items
)

export default function HeroSetList({
  purpose,
}: {
  purpose: HeroSetPurpose | "all"
}) {
  const { t } = useLanguage()
  const text = t.heroSets
  const shown =
    purpose === "all"
      ? sets
      : sets.filter((set) => set.purposes.includes(purpose))

  return (
    <div className="mt-8 flex flex-col gap-6">
      {import.meta.env.DEV && <DevNotes />}

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-ink-muted">{text.hint}</p>
        {shown.length > 0 && (
          <p className="text-sm text-ink-muted" aria-live="polite">
            {text.count(shown.length)}
          </p>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="panel-card px-6 py-10 text-center">
          <p className="font-medium text-ink">
            {purpose === "all"
              ? text.empty
              : text.emptyPurpose(text.sections[purpose])}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{text.emptyHint}</p>
        </div>
      ) : (
        shown.map((set) => <HeroSetCard key={set.id} set={set} />)
      )}
    </div>
  )
}

/** Nur in der lokalen Vorschau: Beispiel-Hinweis und Fehler der Datei */
function DevNotes() {
  const { t } = useLanguage()

  return (
    <>
      {usesExample && (
        <p className="flex items-start gap-2 rounded-lg border border-dashed border-trim-700 px-4 py-3 text-sm text-ink-muted">
          <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t.heroSets.exampleNote}
        </p>
      )}
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/5 px-4 py-3 text-sm"
        >
          <p className="flex items-center gap-2 font-medium text-ink">
            <TriangleAlert
              aria-hidden="true"
              className="size-4 shrink-0 text-red-500"
            />
            {t.heroSets.errors}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-ink-soft">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function HeroSetCard({ set }: { set: HeroSet }) {
  const { t } = useLanguage()
  const titleId = useId()

  return (
    <article aria-labelledby={titleId} className="panel-card p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h2
            id={titleId}
            className="flex flex-wrap items-center gap-2 font-display text-xl font-semibold text-ink-heading"
          >
            {set.name}
            {usesExample && <Badge muted>{t.heroSets.example}</Badge>}
          </h2>
          {set.description && (
            <p className="mt-1 max-w-3xl text-sm leading-6 text-ink-muted">
              {set.description}
            </p>
          )}
        </div>
        <ul aria-label={t.heroSets.purpose} className="flex flex-wrap gap-1.5">
          {set.purposes.map((purpose) => (
            <li
              key={purpose}
              className="inline-flex items-center gap-1.5 rounded-full border border-trim-800 px-2.5 py-0.5 text-sm text-ink-soft"
            >
              <StatIcon
                name={heroSetPurposeIcons[purpose]}
                className="size-3.5"
              />
              {t.heroSets.sections[purpose]}
            </li>
          ))}
        </ul>
      </header>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {equipmentSlots.map((slot) => (
          <SlotTile key={slot} slot={slot} item={set.items[slot]} />
        ))}
      </ul>
    </article>
  )
}

function SlotTile({
  slot,
  item,
}: {
  slot: EquipmentSlot
  item: EquipmentItem | undefined
}) {
  const { t } = useLanguage()
  const perks = item
    ? [item.topPerk, ...item.perks].filter(
        (perk): perk is ItemPerk => perk !== null
      )
    : []

  return (
    <li
      className={cn(
        "flex flex-col gap-1.5 rounded-lg border p-3",
        item ? "border-trim-800" : "border-dashed border-trim-800"
      )}
    >
      <p className="text-xs font-medium tracking-wide text-ink-faint uppercase">
        {t.equipment.slots[slot]}
      </p>
      {item ? (
        <>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ItemLink item={item} />
            <Badge>{item.rarity}</Badge>
          </div>
          <ul className="flex flex-col gap-1 text-sm text-ink-soft">
            {perks.map((perk, index) => (
              <li key={index}>
                <PerkLabel perk={perk} />
              </li>
            ))}
          </ul>
          {item.sets.length > 0 && (
            <p className="text-xs text-ink-faint">
              {t.equipment.columns.set}: {item.sets.join(", ")}
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-ink-faint">{t.heroSets.slotEmpty}</p>
      )}
    </li>
  )
}
