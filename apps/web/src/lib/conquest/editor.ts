/**
 * Karten-Editor: Gelände malen und füllen, Gebäude setzen,
 * Rückgängig/Wiederholen.
 * Alles hier ist reine Logik ohne Oberfläche und deshalb gut testbar.
 */

import { formatHex, hexesInRange, type Hex } from "./hex.ts"
import { isOnMap, mapNeighbors, mapTiles, type MapLayout } from "./map.ts"
import {
  createScenario,
  setTile,
  type AllianceSlot,
  type FeatureId,
  type Scenario,
  type TileSetup,
} from "./scenario.ts"
import type { TerrainId } from "./terrain.ts"
import { buildConflict } from "./watchtower.ts"

/* ------------------------------------------------------------------ */
/* Bearbeiten                                                          */
/* ------------------------------------------------------------------ */

/** Pinselgrößen: Radius 0 = 1 Feld, 1 = 7 Felder, 2 = 19 Felder */
export const brushRadii = [0, 1, 2] as const
export type BrushRadius = (typeof brushRadii)[number]

export function brushArea(
  layout: MapLayout,
  center: Hex,
  /** Pinselgröße oder Turmgebiet */
  radius: number
): Hex[] {
  return hexesInRange(center, radius).filter((hex) => isOnMap(layout, hex))
}

/**
 * Setzt das Gelände mehrerer Felder; `null` entfernt es. Ändert sich nichts,
 * kommt dasselbe Objekt zurück – so entstehen keine leeren Rückgängig-Schritte.
 */
export function paintTerrain(
  scenario: Scenario,
  hexes: Hex[],
  terrain: TerrainId | null
): Scenario {
  let tiles: Scenario["tiles"] | null = null

  for (const hex of hexes) {
    if (!isOnMap(scenario.layout, hex)) continue
    const key = formatHex(hex)
    const current = (tiles ?? scenario.tiles)[key]
    if ((current?.terrain ?? null) === terrain) continue

    tiles ??= { ...scenario.tiles }
    const next = { ...current }
    if (terrain) next.terrain = terrain
    else delete next.terrain
    if (Object.keys(next).length > 0) tiles[key] = next
    else delete tiles[key]
  }

  return tiles ? { ...scenario, tiles } : scenario
}

/** Zusammenhängende Felder mit gleichem Gelände wie `start` (auch leere) */
export function connectedArea(scenario: Scenario, start: Hex): Hex[] {
  if (!isOnMap(scenario.layout, start)) return []
  const terrainOf = (hex: Hex) =>
    scenario.tiles[formatHex(hex)]?.terrain ?? null
  const target = terrainOf(start)

  const seen = new Set([formatHex(start)])
  const area: Hex[] = []
  const queue = [start]
  while (queue.length > 0) {
    const hex = queue.shift() as Hex
    area.push(hex)
    for (const next of mapNeighbors(scenario.layout, hex)) {
      const key = formatHex(next)
      if (seen.has(key) || terrainOf(next) !== target) continue
      seen.add(key)
      queue.push(next)
    }
  }
  return area
}

export function fillTerrain(
  scenario: Scenario,
  start: Hex,
  terrain: TerrainId | null
): Scenario {
  return paintTerrain(scenario, connectedArea(scenario, start), terrain)
}

/** Wie viele Felder jede Geländeart hat */
export function terrainCounts(
  scenario: Scenario
): Partial<Record<TerrainId, number>> {
  const counts: Partial<Record<TerrainId, number>> = {}
  for (const tile of Object.values(scenario.tiles)) {
    if (tile.terrain) counts[tile.terrain] = (counts[tile.terrain] ?? 0) + 1
  }
  return counts
}

/* ------------------------------------------------------------------ */
/* Gebäude: Wachtürme und Sonderfelder                                 */
/* ------------------------------------------------------------------ */

/**
 * Ändert einzelne Angaben eines Felds; `undefined` entfernt sie.
 * Ändert sich nichts, kommt dasselbe Objekt zurück.
 */
export function updateTile(
  scenario: Scenario,
  hex: Hex,
  change: Partial<TileSetup>
): Scenario {
  if (!isOnMap(scenario.layout, hex)) return scenario
  const key = formatHex(hex)
  const next = setTile(scenario, hex, change)
  return sameTile(scenario.tiles[key], next.tiles[key]) ? scenario : next
}

function sameTile(a: TileSetup | undefined, b: TileSetup | undefined) {
  return (
    a?.terrain === b?.terrain &&
    a?.feature === b?.feature &&
    a?.watchtower?.alliance === b?.watchtower?.alliance &&
    a?.watchtower?.level === b?.watchtower?.level
  )
}

export type BuildingSummary = {
  towers: Record<AllianceSlot, number>
  features: Partial<Record<FeatureId, number>>
  /** Wachtürme, die laut Wiki dort nicht stehen können – in Kartenreihenfolge */
  conflicts: Hex[]
}

export function buildingSummary(scenario: Scenario): BuildingSummary {
  const summary: BuildingSummary = {
    towers: { 1: 0, 2: 0, 3: 0, 4: 0 },
    features: {},
    conflicts: [],
  }
  for (const tile of Object.values(scenario.tiles)) {
    if (tile.watchtower) summary.towers[tile.watchtower.alliance] += 1
    if (tile.feature) {
      summary.features[tile.feature] = (summary.features[tile.feature] ?? 0) + 1
    }
  }
  for (const hex of mapTiles(scenario.layout)) {
    const tile = scenario.tiles[formatHex(hex)]
    if (tile?.watchtower && buildConflict(tile)) summary.conflicts.push(hex)
  }
  return summary
}

/* ------------------------------------------------------------------ */
/* Verlauf: Rückgängig und Wiederholen                                 */
/* ------------------------------------------------------------------ */

/** So viele Schritte lassen sich zurücknehmen */
export const HISTORY_LIMIT = 100

export type EditorState = {
  past: Scenario[]
  present: Scenario
  future: Scenario[]
  /**
   * Ein Pinselstrich (Drücken, Ziehen, Loslassen) soll ein einziger
   * Rückgängig-Schritt sein: „pending“ = Strich läuft, noch nichts geändert;
   * „committed“ = Strich hat schon einen Schritt angelegt.
   */
  stroke: "idle" | "pending" | "committed"
}

export type EditorAction =
  | { type: "stroke-start" }
  | { type: "stroke-end" }
  | { type: "paint"; hexes: Hex[]; terrain: TerrainId | null }
  | { type: "fill"; hex: Hex; terrain: TerrainId | null }
  | { type: "clear" }
  | { type: "update"; hex: Hex; change: Partial<TileSetup> }
  | { type: "load"; scenario: Scenario }
  | { type: "meta"; change: Partial<ScenarioMeta> }
  | { type: "undo" }
  | { type: "redo" }

/** Angaben zur Karte, die keine Bearbeitung der Felder sind */
export type ScenarioMeta = Pick<
  Scenario,
  "name" | "ownAlliance" | "allianceNames"
>

export function initEditor(scenario: Scenario): EditorState {
  return { past: [], present: scenario, future: [], stroke: "idle" }
}

export function editorReducer(
  state: EditorState,
  action: EditorAction
): EditorState {
  switch (action.type) {
    case "stroke-start":
      return { ...state, stroke: "pending" }
    case "stroke-end":
      return state.stroke === "idle" ? state : { ...state, stroke: "idle" }
    case "paint":
      return apply(
        state,
        paintTerrain(state.present, action.hexes, action.terrain)
      )
    case "fill":
      return apply(
        state,
        fillTerrain(state.present, action.hex, action.terrain)
      )
    case "clear":
      if (Object.keys(state.present.tiles).length === 0) return state
      return apply(state, {
        ...state.present,
        tiles: createScenario(state.present.layout).tiles,
      })
    case "update":
      return apply(state, updateTile(state.present, action.hex, action.change))
    case "meta": {
      // Namen und eigene Allianz sind keine Bearbeitung der Karte: gelten für
      // alle Verlaufsschritte, damit Rückgängig sie nicht zurücksetzt
      const changed = (
        Object.keys(action.change) as (keyof ScenarioMeta)[]
      ).some((key) => action.change[key] !== state.present[key])
      if (!changed) return state
      const withMeta = (s: Scenario) => ({ ...s, ...action.change })
      return {
        ...state,
        past: state.past.map(withMeta),
        present: withMeta(state.present),
        future: state.future.map(withMeta),
      }
    }
    case "load":
      return apply(state, action.scenario)
    case "undo": {
      const previous = state.past.at(-1)
      if (!previous) return state
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        stroke: "idle",
      }
    }
    case "redo": {
      const [next, ...rest] = state.future
      if (!next) return state
      return {
        past: [...state.past, state.present],
        present: next,
        future: rest,
        stroke: "idle",
      }
    }
  }
}

/** Übernimmt eine Änderung: neuer Verlaufsschritt oder – im Strich – ersetzen */
function apply(state: EditorState, next: Scenario): EditorState {
  if (next === state.present) return state
  if (state.stroke === "committed") return { ...state, present: next }
  return {
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
    stroke: state.stroke === "pending" ? "committed" : "idle",
  }
}
