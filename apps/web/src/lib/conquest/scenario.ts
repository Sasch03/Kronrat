/**
 * Eine eingerichtete Karte („Szenario“): Gelände, Sonderfelder und Wachtürme.
 * Wird als JSON-Datei exportiert und wieder importiert, damit eine einmal
 * abgezeichnete Karte nicht verloren geht und geteilt werden kann.
 */

import { formatHex, parseHex, type Hex } from "./hex.ts"
import { CONQUEST_MAP, isOnMap, mapTiles, type MapLayout } from "./map.ts"
import { isTerrainId, type TerrainId } from "./terrain.ts"
import {
  isFeatureId,
  isWatchtowerLevel,
  type FeatureId,
  type WatchtowerLevel,
} from "./watchtower.ts"

export { featureIds, type FeatureId } from "./watchtower.ts"

/**
 * Die vier Allianzen einer Eroberung. Jede beginnt mit ihrer Festung in
 * einer Ecke der Karte: 1 oben links, 2 oben rechts, 3 unten links,
 * 4 unten rechts.
 */
export const allianceSlots = [1, 2, 3, 4] as const
export type AllianceSlot = (typeof allianceSlots)[number]

export type Watchtower = { alliance: AllianceSlot; level: WatchtowerLevel }

export type TileSetup = {
  terrain?: TerrainId
  feature?: FeatureId
  watchtower?: Watchtower
}

export type Scenario = {
  format: typeof FORMAT
  version: typeof VERSION
  name: string
  layout: MapLayout
  /** Die eigene Allianz, für Wege und Turmplanung */
  ownAlliance: AllianceSlot | null
  /** Namen der Allianzen 1–4; leer = nur die Ecke anzeigen */
  allianceNames: [string, string, string, string]
  /** Nur Felder mit Angaben; Schlüssel wie im Spiel, z. B. "AB12" */
  tiles: Record<string, TileSetup>
}

const FORMAT = "rr2-conquest-map"
const VERSION = 1
/** Schutz vor unsinnig großen Karten aus fremden Dateien */
const MAX_SIDE = 100

export function createScenario(layout: MapLayout = CONQUEST_MAP): Scenario {
  return {
    format: FORMAT,
    version: VERSION,
    name: "",
    layout,
    ownAlliance: null,
    allianceNames: ["", "", "", ""],
    tiles: {},
  }
}

export function getTile(scenario: Scenario, hex: Hex): TileSetup {
  return scenario.tiles[formatHex(hex)] ?? {}
}

/** Ändert ein Feld; leere Angaben werden entfernt, die Karte bleibt schlank */
export function setTile(
  scenario: Scenario,
  hex: Hex,
  change: Partial<TileSetup>
): Scenario {
  const key = formatHex(hex)
  const next = { ...scenario.tiles[key], ...change }
  const cleaned = Object.fromEntries(
    Object.entries(next).filter(([, value]) => value !== undefined)
  ) as TileSetup

  const tiles = { ...scenario.tiles }
  if (Object.keys(cleaned).length > 0) tiles[key] = cleaned
  else delete tiles[key]
  return { ...scenario, tiles }
}

/* ------------------------------------------------------------------ */
/* Export und Import                                                   */
/* ------------------------------------------------------------------ */

/** JSON-Text, Felder in Kartenreihenfolge (A1, A2 … AS45) */
export function exportScenario(scenario: Scenario): string {
  const tiles = Object.fromEntries(
    mapTiles(scenario.layout)
      .map(formatHex)
      .filter((key) => key in scenario.tiles)
      .map((key) => [key, scenario.tiles[key]])
  )
  return JSON.stringify({ ...scenario, tiles }, null, 2)
}

/** Längster erlaubter Karten- oder Allianzname */
export const NAME_MAX_LENGTH = 80

/**
 * Dateiname für den Export, z. B. "rr2-eroberung-dezember-2026-12-18.json".
 * Ohne Kartennamen wird `fallback` verwendet.
 */
export function exportFileName(name: string, fallback: string, date: Date) {
  const slug = (text: string) =>
    text
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .normalize("NFKD")
      .replace(/\p{M}/gu, "") // Akzente: é → e
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/g, "")
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")
  return `rr2-${slug(name) || slug(fallback)}-${day}.json`
}

export type ImportError =
  "invalid-json" | "wrong-format" | "unsupported-version" | "invalid-layout"

export type ImportResult =
  | { ok: true; scenario: Scenario; skipped: string[] }
  | { ok: false; error: ImportError }

/**
 * Liest eine exportierte Datei. Einzelne fehlerhafte Felder werden
 * übersprungen und in `skipped` genannt, statt den Import abzubrechen.
 */
export function importScenario(text: string): ImportResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: "invalid-json" }
  }

  if (!isRecord(data) || data.format !== FORMAT) {
    return { ok: false, error: "wrong-format" }
  }
  if (data.version !== VERSION) {
    return { ok: false, error: "unsupported-version" }
  }

  const layout = data.layout
  if (
    !isRecord(layout) ||
    !isCount(layout.columns, 1, MAX_SIDE) ||
    !isCount(layout.rows, 2, MAX_SIDE)
  ) {
    return { ok: false, error: "invalid-layout" }
  }

  const scenario: Scenario = {
    ...createScenario({ columns: layout.columns, rows: layout.rows }),
    name:
      typeof data.name === "string" ? data.name.slice(0, NAME_MAX_LENGTH) : "",
    ownAlliance: isAlliance(data.ownAlliance) ? data.ownAlliance : null,
    allianceNames: readNames(data.allianceNames),
  }

  const skipped: string[] = []
  const tiles = isRecord(data.tiles) ? data.tiles : {}
  for (const [key, raw] of Object.entries(tiles)) {
    const hex = parseHex(key)
    const tile = readTile(raw)
    if (!hex || !isOnMap(scenario.layout, hex) || !tile) {
      skipped.push(key)
      continue
    }
    scenario.tiles[formatHex(hex)] = tile
  }

  return { ok: true, scenario, skipped }
}

function readTile(raw: unknown): TileSetup | null {
  if (!isRecord(raw)) return null
  const tile: TileSetup = {}

  if (raw.terrain !== undefined) {
    if (!isTerrainId(raw.terrain)) return null
    tile.terrain = raw.terrain
  }
  if (raw.feature !== undefined) {
    if (!isFeatureId(raw.feature)) return null
    tile.feature = raw.feature
  }
  if (raw.watchtower !== undefined) {
    const tower = raw.watchtower
    if (
      !isRecord(tower) ||
      !isAlliance(tower.alliance) ||
      !isWatchtowerLevel(tower.level)
    ) {
      return null
    }
    tile.watchtower = { alliance: tower.alliance, level: tower.level }
  }
  return tile
}

/** Ältere Dateien ohne Allianznamen bekommen leere Namen */
function readNames(raw: unknown): Scenario["allianceNames"] {
  const names = Array.isArray(raw) ? raw : []
  const name = (index: number) =>
    typeof names[index] === "string"
      ? (names[index] as string).slice(0, NAME_MAX_LENGTH)
      : ""
  return [name(0), name(1), name(2), name(3)]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isCount(value: unknown, min: number, max = Infinity): value is number {
  return (
    Number.isInteger(value) &&
    (value as number) >= min &&
    (value as number) <= max
  )
}

function isAlliance(value: unknown): value is AllianceSlot {
  return value === 1 || value === 2 || value === 3 || value === 4
}
