/**
 * Liest Upgrade-Tabellen aus dem Quelltext (Wikitext) des Royal Revolt 2 Wikis.
 *
 * Reine Funktionen ohne Browser- oder Node-Abhängigkeiten: Sie laufen im
 * Import-Skript (scripts/import-wiki.ts) und in den Tests.
 */

import type { TowerStat, TypedValue } from "./towers.ts"
import type { Currency, UpgradeLevel } from "./upgrades.ts"

/* ------------------------------------------------------------------ */
/* Export-Datei (Special:Export)                                       */
/* ------------------------------------------------------------------ */

export type ExportedPage = {
  title: string
  /** Zeitpunkt der letzten Bearbeitung, ISO-Format */
  timestamp: string | null
  wikitext: string
}

const entities: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&#39;": "'",
  "&apos;": "'",
  "&amp;": "&",
}

export function decodeXml(text: string): string {
  return text.replace(/&(?:lt|gt|quot|#0?39|apos|amp);/g, (e) => entities[e])
}

/** Zerlegt eine XML-Datei aus Special:Export in einzelne Seiten */
export function parseExport(xml: string): ExportedPage[] {
  const pages: ExportedPage[] = []

  for (const [, page] of xml.matchAll(/<page>([\s\S]*?)<\/page>/g)) {
    const title = page.match(/<title>([\s\S]*?)<\/title>/)?.[1]
    // Bei mehreren Versionen gilt die letzte
    const revisions = [...page.matchAll(/<revision>([\s\S]*?)<\/revision>/g)]
    const revision = revisions.at(-1)?.[1]
    if (!title || !revision) continue

    pages.push({
      title: decodeXml(title),
      timestamp: revision.match(/<timestamp>([^<]+)<\/timestamp>/)?.[1] ?? null,
      wikitext: decodeXml(
        revision.match(/<text\b[^>]*>([\s\S]*?)<\/text>/)?.[1] ?? ""
      ),
    })
  }

  return pages
}

/* ------------------------------------------------------------------ */
/* Tabellen                                                           */
/* ------------------------------------------------------------------ */

export type Cell = {
  header: boolean
  /** Inhalt der Zelle im Wikitext, ohne Attribute */
  raw: string
  rowspan: number
  colspan: number
}

/**
 * Teilt einen Text an einem Trenner, aber nicht innerhalb von
 * [[Links]] oder {{Vorlagen}}.
 */
function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0

  for (let i = 0; i < text.length; i++) {
    const pair = text.slice(i, i + 2)
    if (pair === "[[" || pair === "{{") {
      depth++
      i++
    } else if ((pair === "]]" || pair === "}}") && depth > 0) {
      depth--
      i++
    } else if (depth === 0 && text.startsWith(separator, i)) {
      parts.push(text.slice(start, i))
      i += separator.length - 1
      start = i + 1
    }
  }

  parts.push(text.slice(start))
  return parts
}

function spanOf(attributes: string, name: "rowspan" | "colspan"): number {
  const value = attributes.match(new RegExp(`${name}\\s*=\\s*"?(\\d+)`, "i"))
  return value ? Math.max(1, Number(value[1])) : 1
}

function toCell(text: string, header: boolean): Cell {
  // "attribute | inhalt" – der erste Strich außerhalb von Links trennt beides
  const parts = splitTopLevel(text, "|")
  const hasAttributes = parts.length > 1 && /=/.test(parts[0])
  const attributes = hasAttributes ? parts[0] : ""
  const raw = hasAttributes ? parts.slice(1).join("|") : text

  return {
    header,
    raw: raw.trim(),
    rowspan: spanOf(attributes, "rowspan"),
    colspan: spanOf(attributes, "colspan"),
  }
}

/** Findet alle Tabellen der obersten Ebene und liefert ihre Zeilen */
export function parseTables(wikitext: string): Cell[][][] {
  const tables: Cell[][][] = []
  let rows: Cell[][] | null = null
  let depth = 0

  for (const rawLine of wikitext.split("\n")) {
    const line = rawLine.trim()

    if (line.startsWith("{|")) {
      depth++
      if (depth === 1) rows = [[]]
      continue
    }
    if (line.startsWith("|}")) {
      depth--
      if (depth === 0 && rows) {
        tables.push(rows.filter((row) => row.length > 0))
        rows = null
      }
      continue
    }
    // Verschachtelte Tabellen werden übersprungen
    if (!rows || depth !== 1) continue

    const row = rows[rows.length - 1]

    if (line.startsWith("|-")) {
      rows.push([])
    } else if (line.startsWith("|+")) {
      continue // Tabellenüberschrift
    } else if (line.startsWith("!")) {
      for (const part of splitTopLevel(line.slice(1), "!!")) {
        for (const cell of splitTopLevel(part, "||")) {
          row.push(toCell(cell, true))
        }
      }
    } else if (line.startsWith("|")) {
      for (const cell of splitTopLevel(line.slice(1), "||")) {
        row.push(toCell(cell, false))
      }
    } else if (row.length > 0 && line) {
      // Zelleninhalt über mehrere Zeilen
      row[row.length - 1].raw += `\n${line}`
    }
  }

  return tables
}

/**
 * Löst rowspan und colspan auf: Jede Zeile bekommt so viele Zellen,
 * wie sie Spalten hat. Zusammengefasste Zellen erscheinen mehrfach.
 */
export function toGrid(rows: Cell[][]): Cell[][] {
  const grid: Cell[][] = []
  const carried: { cell: Cell; remaining: number }[] = []

  for (const row of rows) {
    const out: Cell[] = []
    let column = 0

    const fillCarried = () => {
      while (carried[column]?.remaining > 0) {
        out[column] = carried[column].cell
        carried[column].remaining--
        column++
      }
    }

    for (const cell of row) {
      fillCarried()
      for (let span = 0; span < cell.colspan; span++) {
        out[column] = cell
        if (cell.rowspan > 1) {
          carried[column] = { cell, remaining: cell.rowspan - 1 }
        }
        column++
      }
    }
    fillCarried()

    grid.push(out)
  }

  return grid
}

/* ------------------------------------------------------------------ */
/* Werte                                                              */
/* ------------------------------------------------------------------ */

/** Macht aus Wikitext lesbaren Text: ohne Vorlagen, Bilder und HTML */
export function cleanText(raw: string): string {
  let text = raw
    .replace(/<br\s*\/?>/gi, " ")
    // Diese Vorlagen tragen einen Wert, z. B. {{BonusForge|Piercing}} → "Piercing"
    .replace(/\{\{\s*(?:BonusForge|BonusRune)\s*\|([^{}]*)\}\}/gi, "$1")

  // Übrige Vorlagen (meist Symbole) von innen nach außen entfernen ({{Gold}}, {{Time}} …)
  let previous
  do {
    previous = text
    text = text.replace(/\{\{[^{}]*\}\}/g, "")
  } while (text !== previous)

  return text
    .replace(/\[\[(?:File|Image|Datei):[^\]]*\]\]/gi, "")
    .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1")
    .replace(/\[\[([^\]]*)\]\]/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/'{2,}/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

const multipliers: Record<string, number> = {
  "": 1,
  k: 1_000,
  m: 1_000_000,
  b: 1_000_000_000,
}

/** "2.5K" → 2500, "18M" → 18000000, "1,000" → 1000, "FREE" → 0, "?" → null */
export function parseAmount(text: string): number | null {
  const value = text.trim()
  if (/^(free|kostenlos|gratis)$/i.test(value)) return 0

  // "2,5K" (Komma als Dezimalzeichen, kommt im Wiki vereinzelt vor) → "2.5K"
  const normalized = /^\d+,\d{1,2}\s*[kmb]$/i.test(value)
    ? value.replace(",", ".")
    : value
  const match = normalized
    .replace(/[,\s]/g, "")
    .match(/^(\d+(?:\.\d+)?)([kmb]?)$/i)
  if (!match) return null

  return Math.round(Number(match[1]) * multipliers[match[2].toLowerCase()])
}

const seconds: Record<string, number> = {
  w: 604_800,
  d: 86_400,
  h: 3_600,
  min: 60,
  m: 60,
  sec: 1,
  s: 1,
}

/** "2d 6h" → 194400, "7m 30s" → 450, "Instant" → 0, "?" → null */
export function parseDuration(text: string): number | null {
  const value = text.trim().toLowerCase()
  if (/^(instant|sofort|free|none|0)$/.test(value)) return 0
  if (!value) return null

  let total = 0
  const rest = value.replace(
    /(\d+(?:\.\d+)?)\s*(min|sec|w|d|h|m|s)/g,
    (_, amount: string, unit: string) => {
      total += Number(amount) * seconds[unit]
      return ""
    }
  )

  // Unbekannter Rest (z. B. "?" oder "MORE COMING SOON") → kein gültiger Wert
  if (rest.trim()) return null
  return Math.round(total)
}

/** Erkennt die Währung an der Vorlage in der Zelle, z. B. {{Gold}} */
export function detectCurrency(raw: string): Currency | null {
  // {{Gold}} oder {{Icon_gold}} – beide Schreibweisen kommen im Wiki vor
  const template = raw.match(
    /\{\{\s*(?:icon[_ ]?)?(gold|pearls?|gems?)\s*[|}]/i
  )?.[1]
  if (!template) return null
  const name = template.toLowerCase()
  if (name.startsWith("pearl")) return "pearls"
  if (name.startsWith("gem")) return "gems"
  return "gold"
}

/* ------------------------------------------------------------------ */
/* Upgrade-Tabelle                                                     */
/* ------------------------------------------------------------------ */

export type UpgradeTable = {
  levels: UpgradeLevel[]
  /** Hinweise für das Import-Protokoll, z. B. fehlende Werte */
  warnings: string[]
}

/**
 * Sucht die erste Tabelle mit einer Spalte „Upgrade Cost“ und liest
 * Level, Kosten und Bauzeit aus. Gibt null zurück, wenn es keine gibt.
 */
export function extractUpgradeTable(wikitext: string): UpgradeTable | null {
  for (const table of parseTables(wikitext)) {
    const grid = toGrid(table)
    const headerIndex = grid.findIndex((row) =>
      row.some((cell) => /upgrade\s*cost/i.test(cleanText(cell.raw)))
    )
    if (headerIndex < 0) continue

    const header = grid[headerIndex].map((cell) => cleanText(cell.raw))
    const find = (pattern: RegExp) => header.findIndex((h) => pattern.test(h))

    const costColumn = find(/upgrade\s*cost/i)
    const timeColumn = find(/upgrade\s*time/i)
    const levelColumn = Math.max(0, find(/^levels?$/i))

    const levels: UpgradeLevel[] = []
    const warnings: string[] = []

    for (const row of grid.slice(headerIndex + 1)) {
      const levelText = cleanText(row[levelColumn]?.raw ?? "")
      if (!/^\d+$/.test(levelText)) continue // z. B. "MORE COMING SOON"

      const level = Number(levelText)
      // Zeilen mit zusammengefasster Level-Zelle nur einmal zählen
      if (levels.some((l) => l.level === level)) continue

      const costCell = row[costColumn]
      const cost = costCell ? parseAmount(cleanText(costCell.raw)) : null
      const time =
        timeColumn >= 0 && row[timeColumn]
          ? parseDuration(cleanText(row[timeColumn].raw))
          : null

      let currency = costCell ? detectCurrency(costCell.raw) : null
      if (cost !== null && cost > 0 && currency === null) {
        currency = "unknown"
        warnings.push(`Level ${level}: Währung nicht erkennbar`)
      }
      if (cost === null) warnings.push(`Level ${level}: Kosten fehlen`)
      if (time === null) warnings.push(`Level ${level}: Bauzeit fehlt`)

      levels.push({ level, cost, currency, seconds: time })
    }

    return { levels, warnings }
  }

  return null
}

/* ------------------------------------------------------------------ */
/* Türme: Steckbrief und volle Stufentabelle                           */
/* ------------------------------------------------------------------ */

/**
 * Symbol-Vorlagen und was sie bedeuten, z. B. {{PiercingDamage}} → "piercing".
 * Unbekannte Vorlagen bekommen ihren Namen in Kleinbuchstaben.
 */
const iconTypes: Record<string, string> = {
  health: "health",
  piercingdamage: "piercing",
  bluntdamage: "blunt",
  firedamage: "fire",
  icedamage: "ice",
  poisondamage: "poison",
  normaldamage: "normal",
  lightningdamage: "lightning",
  corrosiondamage: "corrosion",
  range: "range",
  iconattackrate: "attackRate",
  iconhealrate: "healRate",
  healing: "healing",
  bluntresistance: "bluntResistance",
  normalresistance: "normalResistance",
}

/** Art eines Werts anhand des ersten Symbols in der Zelle */
export function iconType(raw: string): string | null {
  const name =
    raw.match(/\{\{\s*([^|}]+?)\s*[|}]/)?.[1] ??
    raw.match(/\[\[(?:File|Image):\s*([A-Za-z]+)\.\w+/i)?.[1]
  if (!name) return null
  const key = name.replace(/[\s_]/g, "").toLowerCase()
  return iconTypes[key] ?? key
}

/** Entfernt ein vorangestelltes Wort wie "Poison" aus "Poison 90%" */
function stripLeadingWord(value: string, word: string): string {
  const pattern = new RegExp(`^${word}\\s+`, "i")
  return value.replace(pattern, "").trim()
}

export type Infobox = {
  stats: TowerStat[]
  resistances: TypedValue[]
  weaknesses: TypedValue[]
  perks: TypedValue[]
}

/** Felder, die nur Verwaltungsangaben sind und nicht angezeigt werden */
const ignoredFields = new Set(["name", "image", "caption"])

/** Liest die Infobox ({{Construction Infobox …}}) einer Turmseite */
export function parseInfobox(wikitext: string): Infobox | null {
  const start = wikitext.search(/\{\{\s*Construction Infobox/i)
  if (start < 0) return null

  const box: Infobox = { stats: [], resistances: [], weaknesses: [], perks: [] }

  for (const line of wikitext.slice(start).split("\n").slice(1)) {
    if (line.trim().startsWith("}}")) break
    const field = line.match(/^\|\s*([a-z]+?)(\d*)\s*=\s*(.*)$/i)
    if (!field) continue

    const [, key, , raw] = field
    const value = cleanText(raw)
    if (ignoredFields.has(key.toLowerCase()) || !value) continue

    const list =
      key === "resistance"
        ? box.resistances
        : key === "weakness"
          ? box.weaknesses
          : key === "perk"
            ? box.perks
            : null

    if (list) {
      const type = iconType(raw) ?? "unknown"
      list.push({ type, value: stripLeadingWord(value, type) })
    } else {
      box.stats.push({ key, value })
    }
  }

  return box
}

export type LevelTable = {
  /** Spaltenüberschriften wie im Wiki, z. B. "Health" */
  columns: string[]
  /** Eine Zeile je Stufe, Werte als Text wie im Wiki */
  rows: string[][]
}

/**
 * Symbole, die in Tabellenzellen als Platzhalter erhalten bleiben, damit die
 * Seite sie übersetzen kann: {{IconSilo}} Level 18 → "{silo} Level 18".
 * Schlüssel = Vorlagenname in Kleinbuchstaben ohne "_".
 */
const cellTokens: Record<string, string> = {
  iconthroneroom: "throne-room",
  iconsilo: "silo",
  icontreasurechamber: "treasure-chamber",
  iconcastlegate: "castle-gate",
  iconcastleguard: "castle-guard",
  iconfarm: "farms",
  icontavern: "taverns",
  icontroopacademy: "troop-academy",
  iconwizardstower: "wizards-tower",
  iconinventorsworkshop: "inventors-workshop",
  iconblacksmith: "blacksmith",
  iconalliancetower: "alliance-tower",
  gems: "gems",
  pearls: "pearls",
}

/** Trenner für mehrere Werte in einer Zelle, z. B. mehrere Voraussetzungen */
export const CELL_SEPARATOR = " · "

/** Wie cleanText, behält aber Platzhalter und trennt Zeilen mit " · " */
export function cleanCell(raw: string): string {
  return raw
    .split(/<br\s*\/?>/i)
    .map((part) =>
      cleanText(
        part.replace(
          /\{\{\s*([A-Za-z_]+)\s*\}\}/g,
          (template, name: string) => {
            const token = cellTokens[name.replace(/_/g, "").toLowerCase()]
            return token ? `{${token}} ` : template
          }
        )
      )
    )
    .filter(Boolean)
    .join(CELL_SEPARATOR)
}

/** Die ganze Stufentabelle (mit „Upgrade Cost“), alle Spalten als Text */
export function extractLevelTable(wikitext: string): LevelTable | null {
  for (const table of parseTables(wikitext)) {
    const grid = toGrid(table)
    const headerIndex = grid.findIndex((row) =>
      row.some((cell) => /upgrade\s*cost/i.test(cleanText(cell.raw)))
    )
    if (headerIndex < 0) continue

    const columns = grid[headerIndex].map((cell) => cleanText(cell.raw))
    const rows: string[][] = []
    const levelCells = new Map<string, Cell>()

    for (const row of grid.slice(headerIndex + 1)) {
      const cells = columns.map((_, i) => cleanCell(row[i]?.raw ?? ""))
      // Nur echte Stufen, keine Saison-Zeilen ("+1") oder "MORE COMING SOON"
      if (!/^\d+$/.test(cells[0])) continue

      const existing = rows.find((r) => r[0] === cells[0])
      if (existing) {
        // Doppelte Zeile im Wiki (eigene Level-Zelle): wie im Rechner zählt die erste
        if (levelCells.get(cells[0]) !== row[0]) continue

        // Eine Stufe über mehrere Zeilen (rowspan): abweichende Werte zusammenführen
        cells.forEach((value, i) => {
          const parts = existing[i] ? existing[i].split(CELL_SEPARATOR) : []
          if (value && !parts.includes(value)) {
            existing[i] = [...parts, value].join(CELL_SEPARATOR)
          }
        })
        continue
      }

      levelCells.set(cells[0], row[0])
      rows.push(cells)
    }

    return { columns, rows }
  }

  return null
}
