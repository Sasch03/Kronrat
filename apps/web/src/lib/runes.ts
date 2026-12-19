/**
 * Runen aus dem Royal Revolt 2 Wiki. Jede Rune steht dort in einer eigenen
 * Datenvorlage, z. B. {{DataRune UnitKnight}}; die Kosten stehen auf der
 * Seite „Runes“.
 */

import {
  CELL_SEPARATOR,
  cleanCell,
  cleanText,
  parseTables,
  tabSections,
  templateFields,
  toGrid,
} from "./wiki.ts"
import { symbolIcon } from "./symbols.ts"

export const runeTypes = ["units", "spells", "obstacles", "items"] as const
export type RuneType = (typeof runeTypes)[number]

export type Rune = {
  /** Aus dem Vorlagennamen, z. B. "unit-knight" */
  id: string
  type: RuneType
  /** Name wie im Wiki, z. B. "Knight: Fearless" */
  name: string
  description: string
  /** Was die Rune verändert, z. B. "Damage Bonus" */
  label: string
  /** Schlüssel für das Symbol, z. B. "fire"; null ohne Angabe */
  icon: string | null
  /**
   * Werte der Stufen 1–6 und der Höchstwert, mit Vorzeichen und Einheit,
   * z. B. "+1%". Eine Rune der Stufe N liegt zwischen dem Wert ihrer Stufe
   * und dem nächsten.
   */
  values: string[]
  /** Zusatz je Stufe, z. B. "2 Bounces"; nur, wenn das Wiki einen nennt */
  extras?: string[]
  /** Einzigartige Rune: zusätzlicher Effekt auf Stufe 6 */
  unique?: {
    description: string
    icon: string | null
    from: string
    to: string
    /** Weitere Angabe, z. B. "Dragon Dash" mit "1,100" */
    note?: { label: string; value: string }
  }
}

export type RuneTable = {
  /** Name des Reiters im Wiki, z. B. "Item / Obstacle"; null ohne Reiter */
  label: string | null
  columns: string[]
  rows: string[][]
}

export type RuneCosts = {
  /** Runen der Stufe 1 für eine Rune jeder Stufe */
  required: RuneTable[]
  /** Perlen fürs Aufwerten von einer Stufe zur nächsten */
  upgrade: RuneTable[]
  /** Perlen fürs Einsetzen einer Rune */
  apply: RuneTable[]
}

export type RuneData = {
  importedAt: string | null
  /** Seite „Runes“ im Wiki, Quelle der Kosten */
  url: string
  lastEdited: string | null
  runes: Rune[]
  costs: RuneCosts
}

/** "Template:DataRune UnitAttackRate" → "unit-attack-rate" */
export function runeId(title: string): string {
  return title
    .replace(/^Template:DataRune\s*/i, "")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
}

/** Liest eine Datenvorlage {{ {{{1|RuneTable}}} |type = … }}; null, wenn keine */
export function parseRune(title: string, wikitext: string): Rune | null {
  const start = wikitext.search(/\{\{\s*(?:\{\{\{1\|)?RuneTable/i)
  if (start < 0) return null

  const fields = templateFields(wikitext, start)
  const get = (key: string) => fields.get(key) ?? ""

  const type = get("type").toLowerCase()
  if (!isRuneType(type)) return null

  const sign = cleanText(get("value_sign"))
  const symbol = cleanText(get("value_symbol"))
  const values = ["1", "2", "3", "4", "5", "6", "max"].map((level) => {
    const value = number(
      get(level === "max" ? "value_max" : `value_level${level}`)
    )
    return value ? `${sign}${value}${symbol}` : ""
  })

  const extras = [1, 2, 3, 4, 5, 6].map((level) =>
    cleanText(get(`extra_level${level}`))
  )

  return {
    id: runeId(title),
    type,
    name: cleanText(get("name")),
    // "<amount>" ist im Wiki ein Platzhalter, kein HTML
    description: cleanText(get("description").replace(/<amount>/g, "x")),
    label: cleanText(get("value_label")),
    icon: icon(get("value_icon")),
    values,
    ...(extras.some(Boolean) && { extras }),
    ...(get("unique") && { unique: readUnique(get) }),
  }
}

function readUnique(get: (key: string) => string): NonNullable<Rune["unique"]> {
  const symbol = cleanText(get("unique_symbol"))
  // Der zweite Wert trägt manchmal weitere Angaben:
  // "2<br/>Dragon Dash:<br/>{{PiercingDamage}} <b>1,100</b>"
  const [from = ""] = cleanCell(get("unique_value1")).split(CELL_SEPARATOR)
  const [to = "", label, value] = cleanCell(get("unique_value2"))
    .split(CELL_SEPARATOR)
    // Platzhalter wie {pearls} gehören nicht in den Wert
    .map((part) => part.replace(/\{[a-z-]+\}\s*/g, ""))
  return {
    description: cleanText(get("unique_description")),
    icon: icon(get("unique_icon")),
    from: from && `${number(from)}${symbol}`,
    to: to && `${number(to)}${symbol}`,
    ...(label &&
      value && {
        note: { label: label.replace(/:\s*$/, ""), value: number(value) },
      }),
  }
}

/** "15.00*" → "15", "7.50%" → "7.5%", "1,000" bleibt "1,000" */
function number(raw: string): string {
  return cleanText(raw)
    .replace(/\*+$/, "")
    .replace(/(\d)\.(\d*?)0+(?!\d)/g, (_, whole: string, fraction: string) =>
      fraction ? `${whole}.${fraction}` : whole
    )
}

function icon(name: string): string | null {
  return symbolIcon(name)
}

function isRuneType(value: string): value is RuneType {
  return (runeTypes as readonly string[]).includes(value)
}

/* ------------------------------------------------------------------ */
/* Kosten von der Seite „Runes“                                        */
/* ------------------------------------------------------------------ */

export function extractRuneCosts(wikitext: string): RuneCosts {
  const read = (heading: RegExp) => {
    const text = sectionText(wikitext, heading)
    return text === null ? [] : readTables(text)
  }
  return {
    required: read(/Runes Level 1 Required/i),
    upgrade: read(/Pearls Required from one level/i),
    apply: read(/Pearls Cost to apply/i),
  }
}

/** Text unter einer Überschrift „== … ==“ bis zur nächsten gleichen Ebene */
function sectionText(wikitext: string, heading: RegExp): string | null {
  const lines = wikitext.split("\n")
  const isHeading = (line: string) => /^==[^=].*[^=]==$/.test(line.trim())
  const start = lines.findIndex((line) => isHeading(line) && heading.test(line))
  if (start < 0) return null
  const end = lines.findIndex((line, i) => i > start && isHeading(line))
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n")
}

/** Tabellen eines Abschnitts: erste Zeile = Spalten, dann eine Zeile je Stufe */
function readTables(text: string): RuneTable[] {
  return tabSections(text).flatMap(({ label, text: part }) =>
    parseTables(part).flatMap((table) => {
      const [header, ...body] = toGrid(table)
      if (!header) return []
      const rows = body
        .map((row) =>
          // "Level 2" → "2"
          header.map((_, i) =>
            cleanCell(row[i]?.raw ?? "").replace(/^level\s+/i, "")
          )
        )
        .filter((row) => /^\d+$/.test(row[0]))
      if (rows.length === 0) return []
      return [
        { label, columns: header.map((cell) => cleanText(cell.raw)), rows },
      ]
    })
  )
}
