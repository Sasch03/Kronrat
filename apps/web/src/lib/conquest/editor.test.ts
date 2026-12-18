import { describe, expect, it } from "vitest"

import {
  brushArea,
  connectedArea,
  editorReducer,
  fillTerrain,
  HISTORY_LIMIT,
  initEditor,
  paintTerrain,
  terrainCounts,
  type EditorAction,
  type EditorState,
} from "./editor.ts"
import {
  distance,
  formatHex,
  hexAtPoint,
  hexCenter,
  hexesInRange,
  hexLine,
  neighbors,
  parseHex,
  type Hex,
} from "./hex.ts"
import { CONQUEST_MAP, mapTiles } from "./map.ts"
import { createScenario, setTile } from "./scenario.ts"

const hex = (label: string) => parseHex(label) as Hex
const hexes = (...labels: string[]) => labels.map(hex)
const labels = (list: Hex[]) => list.map(formatHex).sort()

describe("Geometrie für den Editor", () => {
  it("findet für jeden Punkt eines Felds das richtige Feld", () => {
    const size = 30
    for (const tile of mapTiles(CONQUEST_MAP)) {
      const { x, y } = hexCenter(tile, size)
      // Mitte und Punkte knapp innerhalb der Kanten
      for (const [dx, dy] of [
        [0, 0],
        [size * 0.8, 0],
        [-size * 0.8, 0],
        [0, size * 0.8],
        [0, -size * 0.8],
      ]) {
        expect(hexAtPoint(x + dx, y + dy, size)).toEqual(tile)
      }
    }
  })

  it("Bereich mit Radius 1 und 2", () => {
    expect(hexesInRange(hex("M9"), 0)).toEqual([hex("M9")])
    expect(labels(hexesInRange(hex("M9"), 1))).toEqual(
      labels([hex("M9"), ...neighbors(hex("M9"))])
    )
    const ring = hexesInRange(hex("M9"), 2)
    expect(ring).toHaveLength(19)
    expect(ring.every((h) => distance(h, hex("M9")) <= 2)).toBe(true)
  })

  it("Pinsel bleibt auf der Karte", () => {
    expect(labels(brushArea(CONQUEST_MAP, hex("A1"), 1))).toEqual(
      labels(hexes("A1", "A2", "B1", "B2"))
    )
  })

  it("Linie ohne Lücken", () => {
    const line = hexLine(hex("A1"), hex("K7"))
    expect(line[0]).toEqual(hex("A1"))
    expect(line.at(-1)).toEqual(hex("K7"))
    expect(line).toHaveLength(distance(hex("A1"), hex("K7")) + 1)
    for (let i = 1; i < line.length; i++) {
      expect(distance(line[i - 1], line[i])).toBe(1)
    }
  })
})

describe("Malen und Füllen", () => {
  it("setzt und entfernt Gelände", () => {
    let scenario = paintTerrain(createScenario(), hexes("A1", "B2"), "forest")
    expect(scenario.tiles).toEqual({
      A1: { terrain: "forest" },
      B2: { terrain: "forest" },
    })
    scenario = paintTerrain(scenario, hexes("A1"), null)
    expect(scenario.tiles).toEqual({ B2: { terrain: "forest" } })
  })

  it("behält andere Angaben eines Felds", () => {
    const start = setTile(createScenario(), hex("C3"), {
      terrain: "grassland",
      watchtower: { alliance: 1, level: 2 },
    })
    const scenario = paintTerrain(start, hexes("C3"), null)
    expect(scenario.tiles.C3).toEqual({ watchtower: { alliance: 1, level: 2 } })
  })

  it("gibt ohne Änderung dasselbe Objekt zurück", () => {
    const scenario = paintTerrain(createScenario(), hexes("A1"), "water")
    expect(paintTerrain(scenario, hexes("A1"), "water")).toBe(scenario)
    expect(paintTerrain(scenario, hexes("AS46"), "water")).toBe(scenario)
  })

  it("füllt nur die zusammenhängende Fläche", () => {
    // Eine Wasserlinie in Spalte C trennt A/B vom Rest der Karte
    let scenario = createScenario()
    const wall = Array.from({ length: 45 }, (_, row) => ({ col: 2, row }))
    scenario = paintTerrain(scenario, wall, "water")

    const area = connectedArea(scenario, hex("A1"))
    expect(area).toHaveLength(45 + 46) // Spalte A und B
    scenario = fillTerrain(scenario, hex("A1"), "grassland")
    expect(terrainCounts(scenario)).toEqual({ water: 45, grassland: 91 })
  })
})

describe("Rückgängig und Wiederholen", () => {
  const run = (actions: EditorAction[], start = initEditor(createScenario())) =>
    actions.reduce<EditorState>(editorReducer, start)

  it("ein ganzer Pinselstrich ist ein Schritt", () => {
    const state = run([
      { type: "stroke-start" },
      { type: "paint", hexes: hexes("A1"), terrain: "forest" },
      { type: "paint", hexes: hexes("A2"), terrain: "forest" },
      { type: "paint", hexes: hexes("A3"), terrain: "forest" },
      { type: "stroke-end" },
    ])
    expect(state.past).toHaveLength(1)
    expect(Object.keys(state.present.tiles)).toEqual(["A1", "A2", "A3"])

    const undone = editorReducer(state, { type: "undo" })
    expect(undone.present.tiles).toEqual({})
    const redone = editorReducer(undone, { type: "redo" })
    expect(redone.present).toBe(state.present)
  })

  it("Strich ohne Änderung legt keinen Schritt an", () => {
    const painted = run([
      { type: "paint", hexes: hexes("A1"), terrain: "forest" },
    ])
    const state = run(
      [
        { type: "stroke-start" },
        { type: "paint", hexes: hexes("A1"), terrain: "forest" },
        { type: "stroke-end" },
      ],
      painted
    )
    expect(state.past).toHaveLength(1)
  })

  it("Strich, der erst später etwas ändert, ist trotzdem ein Schritt", () => {
    const state = run([
      { type: "stroke-start" },
      { type: "paint", hexes: [], terrain: "forest" },
      { type: "paint", hexes: hexes("B1"), terrain: "forest" },
      { type: "paint", hexes: hexes("B2"), terrain: "forest" },
      { type: "stroke-end" },
    ])
    expect(state.past).toHaveLength(1)
  })

  it("neue Änderung verwirft die Wiederholen-Schritte", () => {
    const state = run([
      { type: "paint", hexes: hexes("A1"), terrain: "forest" },
      { type: "undo" },
      { type: "paint", hexes: hexes("A2"), terrain: "desert" },
    ])
    expect(state.future).toEqual([])
    expect(editorReducer(state, { type: "redo" })).toBe(state)
  })

  it("Karte leeren lässt sich zurücknehmen", () => {
    const state = run([
      { type: "fill", hex: hex("A1"), terrain: "grassland" },
      { type: "clear" },
    ])
    expect(state.present.tiles).toEqual({})
    expect(
      Object.keys(editorReducer(state, { type: "undo" }).present.tiles)
    ).toHaveLength(2047)
    // Leere Karte leeren: kein zusätzlicher Schritt
    expect(editorReducer(state, { type: "clear" })).toBe(state)
  })

  it("merkt sich höchstens das Verlaufslimit", () => {
    const actions: EditorAction[] = mapTiles(CONQUEST_MAP)
      .slice(0, HISTORY_LIMIT + 20)
      .map((tile) => ({ type: "paint", hexes: [tile], terrain: "swamp" }))
    expect(run(actions).past).toHaveLength(HISTORY_LIMIT)
  })
})

describe("Laden und Umbenennen", () => {
  it("Laden einer Datei lässt sich rückgängig machen", () => {
    const painted = editorReducer(initEditor(createScenario()), {
      type: "paint",
      hexes: hexes("A1"),
      terrain: "forest",
    })
    const loaded = paintTerrain(createScenario(), hexes("B2"), "water")
    const state = editorReducer(painted, { type: "load", scenario: loaded })
    expect(state.present).toBe(loaded)
    expect(editorReducer(state, { type: "undo" }).present).toBe(painted.present)
  })

  it("Umbenennen gilt für den ganzen Verlauf und ist kein eigener Schritt", () => {
    let state = initEditor(createScenario())
    state = editorReducer(state, {
      type: "paint",
      hexes: hexes("A1"),
      terrain: "forest",
    })
    state = editorReducer(state, {
      type: "meta",
      change: { name: "Dezember" },
    })
    expect(state.past).toHaveLength(1)
    expect(state.present.name).toBe("Dezember")

    const undone = editorReducer(state, { type: "undo" })
    expect(undone.present.tiles).toEqual({})
    expect(undone.present.name).toBe("Dezember")
    expect(editorReducer(undone, { type: "redo" }).present.name).toBe(
      "Dezember"
    )
  })
})
