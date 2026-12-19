/**
 * Ausrüstung des Helden aus dem Royal Revolt 2 Wiki. Jeder Gegenstand steht
 * dort in einer eigenen Datenvorlage, z. B. {{DataItem SerpentsFangs}};
 * die Listen „Template:List DataItemHelmet“ usw. ordnen sie den Plätzen zu.
 * Die Perks beschreibt „Template:List PerkDetails“.
 */

import { cleanText, templateFields } from "./wiki.ts"
import { symbolIcon } from "./symbols.ts"

/** Plätze in der Reihenfolge der Wiki-Seite „List of Items“ */
export const equipmentSlots = [
  "helmet",
  "cape",
  "armor",
  "pauldrons",
  "weapon",
  "gauntlets",
  "ring",
  "belt",
  "boots",
] as const
export type EquipmentSlot = (typeof equipmentSlots)[number]

/** "helmet" → "Template:List DataItemHelmet" */
export function itemListTitle(slot: EquipmentSlot): string {
  return `Template:List DataItem${slot[0].toUpperCase()}${slot.slice(1)}`
}

export const perkListTitle = "Template:List PerkDetails"

/**
 * Ein Perk eines Gegenstands wie im Wiki: Art, Unterart und Name, z. B.
 * { type: "unit", subtype: "damage", name: "Knight" } oder
 * { type: "spell", subtype: "", name: "Toxic Cloud" }
 */
export type ItemPerk = { type: string; subtype: string; name: string }

export type EquipmentItem = {
  /** Aus dem Vorlagennamen, z. B. "serpents-fangs", "anvil-kicks-pro" */
  id: string
  name: string
  /** Name im Spiel, wenn er nur aus Symbolen besteht, z. B. "🍴" */
  alias?: string
  slot: EquipmentSlot
  /** "Uber" oder "Pro" */
  rarity: string
  /** Sets, z. B. "Spell Power II" */
  sets: string[]
  /** Herkunft, z. B. "Festival", "Season", "Dungeon" */
  tags: string[]
  url: string
  /** Fester Perk; Ringe, Gürtel und Stiefel haben keinen */
  topPerk: ItemPerk | null
  /** 2. und 3. Perk, beim Schmieden freigeschaltet */
  perks: ItemPerk[]
}

export type PerkDetails = {
  /** Aus dem Vorlagennamen, z. B. "hero-health" */
  id: string
  name: string
  description: string
  /** Schlüssel für das Symbol, z. B. "health" */
  icon: string | null
  /** Nötige Gegenstandsstufe; null = keine */
  itemLevel: number | null
  /**
   * Chance je Platz in der Reihenfolge von equipmentSlots: "28%",
   * "yes" (möglich, ohne Angabe) oder null (nicht möglich)
   */
  chances: (string | null)[]
}

export type EquipmentData = {
  importedAt: string | null
  /** Wiki-Seiten „List of Items“ und „List of Items Perks“ */
  itemsUrl: string
  itemsLastEdited: string | null
  perksUrl: string
  perksLastEdited: string | null
  items: EquipmentItem[]
  perks: PerkDetails[]
}

/** Vorlagen in einer Liste, z. B. {{DataItem SerpentsFangs|…}} → "Template:DataItem SerpentsFangs" */
export function listedTemplates(wikitext: string, prefix: string): string[] {
  const pattern = new RegExp(`\\{\\{\\s*(${prefix}\\s[^|}]+?)\\s*[|}]`, "g")
  return [...new Set([...wikitext.matchAll(pattern)].map((m) => m[1]))].map(
    (name) => `Template:${name.replace(/\s+/g, " ")}`
  )
}

/** "Template:DataItem AnvilKicks Pro" → "anvil-kicks-pro" */
export function templateId(title: string): string {
  return title
    .replace(/^Template:\w+\s*/i, "")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
}

/** Liest eine Datenvorlage {{ {{{1|ItemIcon}}} |name = … }}; null, wenn keine */
export function parseItem(
  title: string,
  wikitext: string,
  slot: EquipmentSlot,
  wikiUrl: string
): EquipmentItem | null {
  const start = wikitext.search(/\{\{\s*\{\{\{1\|/)
  if (start < 0) return null
  const fields = templateFields(wikitext, start)
  const get = (key: string) => cleanText(fields.get(key) ?? "")

  const name = get("name")
  if (!name) return null

  const perk = (side: string): ItemPerk | null => {
    const perkName = get(`${side}_perk_name`)
    if (!perkName) return null
    return {
      type: get(`${side}_perk_type`).toLowerCase(),
      subtype: get(`${side}_perk_subtype`).toLowerCase(),
      name: perkName,
    }
  }
  const page = get("link") || name
  // Manche Masken heißen nur "🍴"; dann zählt der Name der Wiki-Seite
  const symbolsOnly = !/[a-z]/i.test(name.replace(/\(pro\)/i, ""))

  return {
    id: templateId(title),
    name: symbolsOnly ? page : name,
    ...(symbolsOnly && page !== name && { alias: name }),
    // Die Liste entscheidet: Im Wiki steht z. B. „Anvil Kicks (Pro)“ unter
    // Stiefeln, in der Vorlage aber slot = helmet
    slot,
    rarity: get("rarity"),
    sets: ["itemset1", "itemset2"].map(get).filter(Boolean),
    tags: ["tag1", "tag2", "tag3"].map(get).filter(Boolean),
    url: wikiUrl + encodeURIComponent(page.replace(/ /g, "_")),
    topPerk: perk("top"),
    perks: [perk("left"), perk("right")].filter(
      (p): p is ItemPerk => p !== null
    ),
  }
}

/** Liest eine Vorlage {{ {{{1|PerkDetails}}} |page_name = … }}; null, wenn keine */
export function parsePerkDetails(
  title: string,
  wikitext: string
): PerkDetails | null {
  const start = wikitext.search(/\{\{\s*\{\{\{1\|/)
  if (start < 0) return null
  const fields = templateFields(wikitext, start)
  const get = (key: string) => cleanText(fields.get(key) ?? "")

  const name = get("page_name")
  if (!name) return null

  const level = Number(get("item_level_required"))
  const symbol = get("chance_symbol")

  return {
    id: templateId(title),
    name,
    description: get("description"),
    icon: symbolIcon(fields.get("icon") ?? ""),
    itemLevel: Number.isFinite(level) && level > 0 ? level : null,
    chances: equipmentSlots.map((slot) => {
      const chance = get(`chance_${slot}`)
      if (!chance || chance === "-") return null
      return /^\d/.test(chance) ? `${chance}${symbol}` : chance.toLowerCase()
    }),
  }
}

/** "CriticalHit" → "Critical Hit", "LifeonHit" → "Lifeon Hit" */
export function splitCamel(name: string): string {
  return name.replace(/([a-z])([A-Z])/g, "$1 $2")
}

/** Symbol eines Perks, z. B. Feuer-Aura → "fire" */
export function perkIcon(perk: ItemPerk): string {
  const name = perk.name.replace(/\s+/g, "").toLowerCase()
  switch (perk.type) {
    case "unit":
      return perk.subtype === "health" ? "health" : "damage"
    case "spell":
      return "ability"
    case "pal":
      return "pal"
    case "damage":
      return name
    case "resistance":
      return `${name}Resistance`
    case "aura":
      return auraIcons[name] ?? "ability"
    case "bonus":
      return "pearls"
    default:
      return perkIcons[name] ?? name
  }
}

const auraIcons: Record<string, string> = {
  blizzard: "ice",
  bombkick: "bomb",
  easteregg: "egg",
  fear: "fear",
  fire: "fire",
  heal: "healing",
  lifedrain: "healing",
  poison: "poison",
  slow: "slowdown",
  sonicblast: "waves",
}

const perkIcons: Record<string, string> = {
  attackrate: "attackRate",
  criticalhit: "critical",
  health: "health",
  leadership: "leadership",
  scream: "battlecry",
  screamattackrate: "attackRate",
  screamunitspeed: "speed",
  skullboost: "skull",
  speed: "speed",
  startmorale: "morale",
  instatroopcooldown: "cooldown",
  mercboost: "summon",
  palattackpower: "pal",
  slowdown: "slowdown",
  farmer: "farmer",
  goldboost: "gold",
  luck: "luck",
  medal: "medal",
  treasure: "treasure",
  xpboost: "xp",
  confusion: "confusion",
  fear: "fear",
  infection: "infection",
  intimidate: "intimidate",
  lifeonhit: "healing",
  lightning: "lightning",
  petrify: "petrify",
  stun: "stun",
  translocation: "translocation",
}
