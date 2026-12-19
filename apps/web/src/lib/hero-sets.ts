/**
 * Heldensets: eigene Zusammenstellungen aus der Ausrüstung, z. B. zum
 * Farmen von XP oder Gold. Sie stehen in src/data/hero-sets.json; der
 * Aufbau ist in der README beschrieben. `npm test` prüft die Datei.
 */

import {
  equipmentSlots,
  type EquipmentItem,
  type EquipmentSlot,
} from "./equipment.ts"

/** Wofür ein Heldenset gedacht ist */
export const heroSetPurposes = [
  "xp",
  "gold",
  "pearls",
  "skulls",
  "medals",
  "treasure",
] as const
export type HeroSetPurpose = (typeof heroSetPurposes)[number]

/** Symbol je Zweck (Schlüssel von StatIcon) */
export const heroSetPurposeIcons: Record<HeroSetPurpose, string> = {
  xp: "xp",
  gold: "gold",
  pearls: "pearls",
  skulls: "skull",
  medals: "medal",
  treasure: "treasure",
}

/** Ein Heldenset, wie es in src/data/hero-sets.json steht */
export type HeroSetEntry = {
  name: string
  purposes: string[]
  description?: string
  /** Gegenstand je Platz: Name wie auf der Seite oder seine id */
  items: Record<string, string>
}

export type HeroSetFile = {
  /** Verweis auf hero-sets.schema.json, damit der Editor Vorschläge macht */
  $schema?: string
  sets: HeroSetEntry[]
}

/** Ein geprüftes Heldenset mit den Gegenständen aus equipment.json */
export type HeroSet = {
  id: string
  name: string
  purposes: HeroSetPurpose[]
  description: string
  items: Partial<Record<EquipmentSlot, EquipmentItem>>
}

/** "XP-Farm Midgame" → "xp-farm-midgame" */
export function heroSetId(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Für Vergleiche: Groß-/Kleinschreibung und Apostroph-Formen egal */
const normalize = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")

const isSlot = (slot: string): slot is EquipmentSlot =>
  (equipmentSlots as readonly string[]).includes(slot)

const isPurpose = (purpose: string): purpose is HeroSetPurpose =>
  (heroSetPurposes as readonly string[]).includes(purpose)

/**
 * Sucht den Gegenstand eines Platzes über id oder Namen. Liefert einen
 * Fehlertext, wenn es ihn dort nicht oder mehrfach gibt.
 */
export function findItem(
  items: EquipmentItem[],
  slot: EquipmentSlot,
  ref: string
): EquipmentItem | string {
  const wanted = normalize(ref)
  const inSlot = items.filter((item) => item.slot === slot)

  const byId = inSlot.find((item) => item.id === wanted)
  if (byId) return byId

  const matches = inSlot.filter(
    (item) =>
      normalize(item.name) === wanted ||
      (item.alias !== undefined && normalize(item.alias) === wanted)
  )
  if (matches.length === 1) return matches[0]
  if (matches.length > 1) {
    const choices = matches
      .map((item) => `"${item.id}" (${item.sets.join(", ") || "ohne Set"})`)
      .join(" oder ")
    return `„${ref}“ gibt es mehrfach – bitte die id angeben: ${choices}`
  }

  const elsewhere = items.find(
    (item) => item.id === wanted || normalize(item.name) === wanted
  )
  return elsewhere
    ? `„${ref}“ gehört nicht auf „${slot}“, sondern auf „${elsewhere.slot}“`
    : `„${ref}“ gibt es nicht – Name wie auf der Seite unter Wiki › Ausrüstung`
}

/** Prüft die Heldensets; ungültige Angaben fallen weg und landen in `errors` */
export function readHeroSets(
  file: HeroSetFile,
  items: EquipmentItem[]
): { sets: HeroSet[]; errors: string[] } {
  const errors: string[] = []
  const seen = new Set<string>()
  const sets: HeroSet[] = []

  file.sets.forEach((entry, index) => {
    const name = entry.name?.trim() ?? ""
    const label = name ? `Heldenset „${name}“` : `Heldenset Nr. ${index + 1}`
    if (!name) {
      errors.push(`${label}: Name fehlt`)
      return
    }

    const id = heroSetId(name)
    if (seen.has(id)) errors.push(`${label}: Name kommt doppelt vor`)
    seen.add(id)

    const purposes: HeroSetPurpose[] = []
    for (const purpose of entry.purposes ?? []) {
      if (isPurpose(purpose)) purposes.push(purpose)
      else
        errors.push(
          `${label}: unbekannter Zweck „${purpose}“ – erlaubt: ${heroSetPurposes.join(", ")}`
        )
    }
    if (purposes.length === 0) errors.push(`${label}: kein Zweck angegeben`)

    const chosen: HeroSet["items"] = {}
    for (const [slot, ref] of Object.entries(entry.items ?? {})) {
      if (!isSlot(slot)) {
        errors.push(
          `${label}: unbekannter Platz „${slot}“ – erlaubt: ${equipmentSlots.join(", ")}`
        )
        continue
      }
      if (!ref?.trim()) continue
      const found = findItem(items, slot, ref)
      if (typeof found === "string") errors.push(`${label}, ${slot}: ${found}`)
      else chosen[slot] = found
    }

    sets.push({
      id,
      name,
      purposes,
      description: entry.description?.trim() ?? "",
      items: chosen,
    })
  })

  return { sets, errors }
}
