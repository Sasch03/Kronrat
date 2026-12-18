/**
 * Eine eingerichtete Karte („Szenario“): Gelände, Sonderfelder und Wachtürme.
 * Wird als JSON-Datei exportiert und wieder importiert, damit eine einmal
 * abgezeichnete Karte nicht verloren geht und geteilt werden kann.
 */

import { formatHex, parseHex, type Hex } from "./hex.ts"
import { CONQUEST_MAP, isOnMap, mapTiles, type MapLayout } from "./map.ts"
import { isTerrainId, type TerrainId } from "./terrain.ts"

/** Die vier Allianzen einer Eroberung, eine startet in jeder Ecke */
export type AllianceSlot = 1 | 2 | 3 | 4

/** Rohstoff-Felder laut Wiki-Seite „Conquest Event“ */
export const featureIds = [
  "abandoned-mine",
  "ancient-library",
  "remote-village",
  "pearl-mine",
  "magic-potion",
] as const

export type FeatureId = (typeof featureIds)[number]

export type Watchtower = { alliance: AllianceSlot; level: number }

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
  /** Nur Felder mit Angaben; Schlüssel wie im Spiel, z. B. "AB12" */
  tiles: Record<string, TileSetup>
}

const FORMAT = "rr2-conquest-map"
const VERSION = 1
/** Schutz vor unsinnig großen Karten aus fremden Dateien */
const MAX_SIDE = 200

export function createScenario(layout: MapLayout = CONQUEST_MAP): Scenario {
  return {
    format: FORMAT,
    version: VERSION,
    name: "",
    layout,
    ownAlliance: null,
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
    name: typeof data.name === "string" ? data.name : "",
    ownAlliance: isAlliance(data.ownAlliance) ? data.ownAlliance : null,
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
    if (!featureIds.includes(raw.feature as FeatureId)) return null
    tile.feature = raw.feature as FeatureId
  }
  if (raw.watchtower !== undefined) {
    const tower = raw.watchtower
    if (
      !isRecord(tower) ||
      !isAlliance(tower.alliance) ||
      !isCount(tower.level, 1)
    ) {
      return null
    }
    tile.watchtower = { alliance: tower.alliance, level: tower.level }
  }
  return tile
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
