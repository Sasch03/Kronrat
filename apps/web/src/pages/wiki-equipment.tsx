/**
 * Ausrüstung im Wiki: Gegenstände je Platz und die Perk-Übersicht.
 * Eigene Datei, damit die Seite die Daten (~450 Gegenstände) erst lädt,
 * wenn jemand die Ausrüstung öffnet.
 */

import { Check, Search } from "lucide-react"
import { useId, useState } from "react"

import {
  Badge,
  ItemLink,
  PerkLabel,
  usePerkName,
} from "@/components/equipment-parts"
import { Segmented } from "@/components/segmented"
import { StatIcon } from "@/components/stat-icon"
import { WikiSource } from "@/components/wiki-source"
import rawEquipment from "@/data/equipment.json"
import { useLanguage } from "@/i18n/language-provider"
import {
  equipmentSlots,
  type EquipmentData,
  type EquipmentItem,
  type EquipmentSlot,
  type ItemPerk,
} from "@/lib/equipment"

const data = rawEquipment as EquipmentData

export type EquipmentSection = EquipmentSlot | "perks"

export default function EquipmentDetails({
  section,
}: {
  section: EquipmentSection
}) {
  return section === "perks" ? <PerkTable /> : <ItemList slot={section} />
}

const rarityOrder = (rarity: string) => {
  const index = ["Uber", "Pro"].indexOf(rarity)
  return index < 0 ? 99 : index
}

/* ------------------------------------------------------------------ */
/* Gegenstände eines Platzes                                          */
/* ------------------------------------------------------------------ */

function ItemList({ slot }: { slot: EquipmentSlot }) {
  const { t, locale } = useLanguage()
  const perkName = usePerkName()
  const searchId = useId()
  const [query, setQuery] = useState("")
  const [rarity, setRarity] = useState("all")

  const items = data.items
    .filter((item) => item.slot === slot)
    .sort((a, b) => a.name.localeCompare(b.name, locale))
  // Uber vor Pro, wie im Spiel
  const rarities = [...new Set(items.map((item) => item.rarity))].sort(
    (a, b) => rarityOrder(a) - rarityOrder(b)
  )

  const needle = query.trim().toLocaleLowerCase(locale)
  const matches = (item: EquipmentItem) =>
    [
      item.name,
      item.alias ?? "",
      ...item.sets,
      ...[item.topPerk, ...item.perks]
        .filter((perk): perk is ItemPerk => perk !== null)
        .map(perkName),
    ].some((text) => text.toLocaleLowerCase(locale).includes(needle))
  const shown = items.filter(
    (item) =>
      (rarity === "all" || item.rarity === rarity) && (!needle || matches(item))
  )

  return (
    <section className="panel-card mt-8 flex flex-col gap-5 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-xl font-semibold text-ink-heading">
          {t.equipment.slots[slot]}
        </h2>
        <p className="text-sm text-ink-muted" aria-live="polite">
          {t.equipment.count(shown.length, items.length)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <label htmlFor={searchId} className="sr-only">
            {t.equipment.search}
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.equipment.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            className="field w-full cursor-text pr-3 pl-9"
          />
        </div>
        {rarities.length > 1 && (
          <Segmented
            label={t.equipment.rarity}
            value={rarity}
            options={[
              {
                value: "all",
                label: t.equipment.rarityAll,
                title: t.equipment.rarityAll,
              },
              ...rarities.map((r) => ({ value: r, label: r, title: r })),
            ]}
            onChange={setRarity}
          />
        )}
      </div>

      {shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-faint">
          {t.equipment.noResults}
        </p>
      ) : (
        <div className="-mx-6 overflow-x-auto px-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink-muted">
                <th scope="col" className="py-2 pr-4 pl-2 font-medium">
                  {t.equipment.columns.item}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.equipment.columns.set}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.equipment.columns.perk1}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.equipment.columns.perk2}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.equipment.columns.perk3}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <WikiSource
        name="List of Items"
        url={data.itemsUrl}
        lastEdited={data.itemsLastEdited}
        importedAt={data.importedAt}
      >
        <p>{t.equipment.listHint}</p>
      </WikiSource>
    </section>
  )
}

function ItemRow({ item }: { item: EquipmentItem }) {
  const { t } = useLanguage()
  const [second, third] = item.perks

  return (
    <tr className="border-b border-line/60 align-top text-ink-soft hover:bg-royal">
      <th scope="row" className="py-2 pr-4 pl-2 text-left font-normal">
        <ItemLink item={item} />
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge>{item.rarity}</Badge>
          {item.tags.map((tag) => (
            <Badge key={tag} muted>
              {t.equipment.tags[tag.toLowerCase()] ?? tag}
            </Badge>
          ))}
        </div>
      </th>
      <td className="px-3 py-2 text-ink-muted">
        {item.sets.length > 0 ? item.sets.join(", ") : "–"}
      </td>
      <PerkCell perk={item.topPerk} />
      <PerkCell perk={second ?? null} />
      <PerkCell perk={third ?? null} />
    </tr>
  )
}

function PerkCell({ perk }: { perk: ItemPerk | null }) {
  return (
    <td className="px-3 py-2">
      {perk ? (
        <PerkLabel perk={perk} />
      ) : (
        <span className="text-ink-faint">–</span>
      )}
    </td>
  )
}

/* ------------------------------------------------------------------ */
/* Perk-Übersicht                                                     */
/* ------------------------------------------------------------------ */

function PerkTable() {
  const { t, locale } = useLanguage()

  const chance = (value: string | null) => {
    if (value === null) return null
    const percent = value.match(/^(\d+(?:\.\d+)?)%$/)
    if (percent) {
      return new Intl.NumberFormat(locale, { style: "percent" }).format(
        Number(percent[1]) / 100
      )
    }
    return (
      <>
        <Check aria-hidden="true" className="inline size-4" />
        <span className="sr-only">{t.equipment.perks.possible}</span>
      </>
    )
  }

  return (
    <section className="panel-card mt-8 flex flex-col gap-4 p-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink-heading">
          {t.equipment.perks.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.equipment.perks.hint}</p>
      </div>

      <div className="-mx-6 overflow-x-auto px-6">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th scope="col" className="py-2 pr-4 pl-2 text-left font-medium">
                {t.equipment.perks.perk}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-right font-medium whitespace-nowrap"
              >
                {t.equipment.perks.itemLevel}
              </th>
              {equipmentSlots.map((slot) => (
                <th
                  key={slot}
                  scope="col"
                  className="px-2 py-2 text-right font-medium whitespace-nowrap"
                >
                  {t.equipment.slots[slot]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.perks.map((perk) => {
              const own = t.equipment.details[perk.id]
              return (
                <tr
                  key={perk.id}
                  className="border-b border-line/60 align-top text-ink-soft hover:bg-royal"
                >
                  <th
                    scope="row"
                    className="min-w-64 py-2 pr-4 pl-2 text-left font-normal"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      {perk.icon && (
                        <StatIcon name={perk.icon} className="size-3.5" />
                      )}
                      {own?.name ?? perk.name}
                    </span>
                    <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                      {own?.description ?? perk.description}
                    </p>
                  </th>
                  <td className="px-3 py-2 text-right">
                    {perk.itemLevel ?? "–"}
                  </td>
                  {perk.chances.map((value, index) => (
                    <td key={index} className="px-2 py-2 text-right">
                      {chance(value)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <WikiSource
        name="List of Items Perks"
        url={data.perksUrl}
        lastEdited={data.perksLastEdited}
        importedAt={data.importedAt}
      />
    </section>
  )
}
