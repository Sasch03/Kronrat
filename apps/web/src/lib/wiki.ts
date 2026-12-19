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
export function splitTopLevel(text: string, separator: string): string[] {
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
  // Ein Stern markiert im Wiki eine Fußnote, z. B. "16h*"
  const value = text.trim().replace(/\*+$/, "").trim().toLowerCase()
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

/** Zelle, die statt Kosten die Freischaltung über ein Gebäude nennt */
function isUnlockCell(raw: string): boolean {
  return unlockTemplate.test(raw) || /^unlock/i.test(cleanText(raw))
}

/**
 * Vorlagen für die Freischaltung: {{SpellUnlocks|4}} steht für den
 * Zaubererturm, {{UnitUnlocks|8}} für die Truppenakademie
 */
const unlockTemplate = /\{\{\s*(Spell|Unit)Unlocks\s*\|\s*(\d+)/i
const unlockBuildings: Record<string, string> = {
  spell: "wizards-tower",
  unit: "troop-academy",
}

/**
 * Freischalt-Zelle als Gebäude mit Stufe, als Platzhalter für die Seite:
 * "Unlock with Troop Academy lvl 1" → "{troop-academy} Level 1",
 * {{SpellUnlocks|4}} → "{wizards-tower} Level 4",
 * {{UnitUnlocks|8}} → "{troop-academy} Level 8"
 */
function cleanUnlock(raw: string): string {
  const template = raw.match(unlockTemplate)
  if (template) {
    return `{${unlockBuildings[template[1].toLowerCase()]}} Level ${template[2]}`
  }

  const match = cleanText(raw).match(
    /^unlock(?:ed)?\s+(?:with|at)\s+(.+?)\s+(?:lvl|level)\.?\s*(\d+)/i
  )
  if (!match) return "Unlock"
  const id = match[1]
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  const building = knownBuildings.has(id) ? `{${id}}` : match[1]
  return `${building} Level ${match[2]}`
}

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
      // Stufe 1 von Truppen und Zaubern: „Unlock with Troop Academy lvl 1“
      // bzw. {{SpellUnlocks|4}} – freigeschaltet über ein Gebäude, ohne
      // eigene Kosten und Bauzeit
      if (costCell && isUnlockCell(costCell.raw)) {
        levels.push({ level, cost: 0, currency: null, seconds: 0 })
        continue
      }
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
  iconspeedboost: "speed",
  // In Perks von Zaubern: kürzere Abklingzeit
  countdown: "cooldown",
  iconhealrate: "healRate",
  healing: "healing",
  bluntresistance: "bluntResistance",
  normalresistance: "normalResistance",
  piercingresistance: "piercingResistance",
  fireresistance: "fireResistance",
  // Perks von Truppen und Zaubern
  iconhowl: "howl",
  iconskeleton: "skeletons",
  iconevileye: "evilEye",
  iconpetrify: "petrify",
  icontransform: "transform",
  iconstunneutral: "stun",
  perkslowdown: "slowdown",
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
const ignoredFields = new Set(["name", "image", "caption", "video"])

/**
 * Liest die Infobox einer Seite: {{Construction Infobox}} bei Türmen,
 * {{Troops Infobox}} bei Truppen, {{Spells Infobox}} bei Zaubern und
 * Schriftrollen (im Wiki auch mit Unterstrich geschrieben)
 */
/** Inhalt der Vorlage, die bei start mit "{{" beginnt, bis zur passenden "}}" */
/**
 * Benannte Parameter der Vorlage, die bei `start` beginnt, z. B.
 * {{ {{{1|RuneTable}}} |name = Knight }} → name: "Knight". Schlüssel in
 * Kleinbuchstaben, Werte ohne Leerraum am Rand.
 */
export function templateFields(
  text: string,
  start: number
): Map<string, string> {
  const fields = new Map<string, string>()
  for (const part of splitTopLevel(templateBody(text, start), "|")) {
    const field = part.match(/^\s*([a-z0-9_]+)\s*=([\s\S]*)$/i)
    if (field) fields.set(field[1].toLowerCase(), field[2].trim())
  }
  return fields
}

export function templateBody(text: string, start: number): string {
  let depth = 0
  for (let i = start; i < text.length - 1; i++) {
    const pair = text.slice(i, i + 2)
    if (pair === "{{") {
      depth++
      i++
    } else if (pair === "}}") {
      depth--
      if (depth === 0) return text.slice(start + 2, i)
      i++
    }
  }
  return text.slice(start + 2)
}

export function parseInfobox(wikitext: string): Infobox | null {
  const start = wikitext.search(
    /\{\{\s*(?:Construction|Troops|Spells)[\s_]+Infobox/i
  )
  if (start < 0) return null

  const box: Infobox = { stats: [], resistances: [], weaknesses: [], perks: [] }

  // Felder an "|" trennen, nicht an Zeilen: Manche Infoboxen haben mehrere
  // Felder in einer Zeile und schließen mit "}}" direkt hinter dem letzten
  const fields = splitTopLevel(templateBody(wikitext, start), "|").slice(1)

  for (const part of fields) {
    const field = part.match(/^\s*([a-z]+?)(\d*)\s*=\s*([\s\S]*?)\s*$/i)
    if (!field) continue

    const [, key, , raw] = field
    // Die Voraussetzung behält ihr Gebäude als Platzhalter, z. B.
    // "{troop-academy} Level 1" – die Seite übersetzt es
    const value = key === "requirement" ? cleanCell(raw) : cleanText(raw)
    // Felder ohne lesbaren Wert überspringen, z. B. nur Symbole und "= +"
    if (ignoredFields.has(key.toLowerCase()) || !/[\p{L}\d]/u.test(value)) {
      continue
    }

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
  icondungeon: "dungeon",
  iconhero: "hero",
  gems: "gems",
  pearls: "pearls",
}

/** Gebäude, deren Namen die Seite übersetzen kann */
const knownBuildings = new Set(Object.values(cellTokens))

/** Trenner für mehrere Werte in einer Zelle, z. B. mehrere Voraussetzungen */
export const CELL_SEPARATOR = " · "

/** Wie cleanText, behält aber Platzhalter und trennt Zeilen mit " · " */
export function cleanCell(raw: string): string {
  // Freischaltung über ein Gebäude statt Kosten (siehe isUnlockCell)
  if (isUnlockCell(raw)) return cleanUnlock(raw)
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

export type LabeledLevelTable = LevelTable & {
  /** Name des Reiters im Wiki, z. B. "Offensive Knight"; null ohne Reiter */
  label: string | null
}

/**
 * Die Stufentabelle einer Seite, alle Spalten als Text. Bevorzugt die erste
 * Tabelle mit „Upgrade Cost“ (Türme, Gebäude, Truppen, Zauber); sonst die
 * erste Tabelle, deren Kopf mit „Level“ beginnt (z. B. Schriftrollen).
 */
export function extractLevelTable(wikitext: string): LevelTable | null {
  const tables = extractLevelTables(wikitext)
  const found =
    tables.find((table) =>
      table.columns.some((column) => /upgrade\s*cost/i.test(column))
    ) ?? tables[0]
  if (!found) return null
  return { columns: found.columns, rows: found.rows }
}

/**
 * Alle Stufentabellen einer Seite. Tabellen in einem <tabber> bekommen den
 * Namen ihres Reiters – bei Truppen z. B. Angriff und Verteidigung.
 */
export function extractLevelTables(wikitext: string): LabeledLevelTable[] {
  return tabSections(wikitext).flatMap(({ label, text }) =>
    parseTables(text)
      .map((table) => readLevelTable(toGrid(table)))
      .filter((table): table is LevelTable => table !== null)
      .map((table) => ({ ...table, label }))
  )
}

/** Teilt den Wikitext in Abschnitte; Reiter eines <tabber> tragen ihren Namen */
export function tabSections(
  wikitext: string
): { label: string | null; text: string }[] {
  const sections: { label: string | null; text: string }[] = []
  let last = 0
  for (const match of wikitext.matchAll(/<tabber>([\s\S]*?)<\/tabber>/gi)) {
    sections.push({ label: null, text: wikitext.slice(last, match.index) })
    // "|-|Offensive Knight=" leitet einen Reiter ein
    const parts = match[1].split(/^\s*\|-\|([^=\n]+)=/m)
    sections.push({ label: null, text: parts[0] })
    for (let i = 1; i < parts.length; i += 2) {
      sections.push({ label: parts[i].trim(), text: parts[i + 1] ?? "" })
    }
    last = match.index + match[0].length
  }
  sections.push({ label: null, text: wikitext.slice(last) })
  return sections
}

/** Liest eine Stufentabelle; null, wenn die Tabelle keine ist */
function readLevelTable(grid: Cell[][]): LevelTable | null {
  const headerIndex = grid.findIndex(
    (row) =>
      row.some((cell) => /upgrade\s*cost/i.test(cleanText(cell.raw))) ||
      (row[0]?.header === true && /^levels?$/i.test(cleanText(row[0].raw)))
  )
  if (headerIndex < 0) return null

  const columns = grid[headerIndex].map((cell) => cleanText(cell.raw))
  const rows: string[][] = []
  const levelCells = new Map<string, Cell>()

  for (const row of grid.slice(headerIndex + 1)) {
    const cells = columns.map((_, i) =>
      // Eine Freischaltung über mehrere Spalten (Kosten und Bauzeit) nur
      // einmal – zusammengefasst (colspan) oder im Wiki doppelt eingetragen
      i > 0 &&
      row[i] &&
      isUnlockCell(row[i].raw) &&
      row[i - 1]?.raw.trim() === row[i].raw.trim()
        ? ""
        : cleanCell(row[i]?.raw ?? "")
    )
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

  return rows.length > 0 ? { columns, rows } : null
}
