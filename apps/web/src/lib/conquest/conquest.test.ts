import { describe, expect, it } from "vitest"

import {
  columnIndex,
  columnLabel,
  distance,
  formatHex,
  hexCenter,
  neighbors,
  parseHex,
  type Hex,
} from "./hex.ts"
import {
  CONQUEST_MAP,
  isOnMap,
  mapBounds,
  mapNeighbors,
  mapSize,
  mapTiles,
} from "./map.ts"
import {
  createScenario,
  exportFileName,
  exportScenario,
  getTile,
  importScenario,
  setTile,
} from "./scenario.ts"
import { getTerrain, terrains } from "./terrain.ts"

const hex = (label: string) => parseHex(label) as Hex
const labels = (list: Hex[]) => list.map(formatHex).sort()

describe("Koordinaten", () => {
  it.each([
    [0, "A"],
    [25, "Z"],
    [26, "AA"],
    [27, "AB"],
    [44, "AS"],
    [701, "ZZ"],
    [702, "AAA"],
  ])("Spalte %i heißt %s und zurück", (index, label) => {
    expect(columnLabel(index)).toBe(label)
    expect(columnIndex(label)).toBe(index)
  })

  it("liest Feldnamen wie im Spiel", () => {
    expect(parseHex("A1")).toEqual({ col: 0, row: 0 })
    expect(parseHex(" ab12 ")).toEqual({ col: 27, row: 11 })
    expect(parseHex("AS 45")).toEqual({ col: 44, row: 44 })
    expect(formatHex({ col: 27, row: 11 })).toBe("AB12")
  })

  it.each(["", "12", "A", "A0", "Ä3", "A-1", "1A"])("lehnt %j ab", (text) => {
    expect(parseHex(text)).toBeNull()
  })
})

describe("Nachbarn und Abstand", () => {
  // Lage der Felder wie auf den Screenshots abgelesen
  it("A1 grenzt an A2, B1 und B2", () => {
    expect(labels(mapNeighbors(CONQUEST_MAP, hex("A1")))).toEqual([
      "A2",
      "B1",
      "B2",
    ])
  })

  it("tiefere Spalte (A, C …): Nachbarspalten gleiche und nächste Zeile", () => {
    expect(labels(neighbors(hex("C5")))).toEqual(
      ["B5", "B6", "C4", "C6", "D5", "D6"].sort()
    )
  })

  it("höhere Spalte (B, D …): Nachbarspalten vorige und gleiche Zeile", () => {
    // X29 liegt zwischen W28 (oben links) und W29 (unten links)
    expect(labels(neighbors(hex("X29")))).toEqual(
      ["W28", "W29", "X28", "X30", "Y28", "Y29"].sort()
    )
  })

  it("jeder Nachbar ist genau einen Schritt entfernt", () => {
    for (const label of ["A1", "B2", "X29", "AS45", "AR46"]) {
      for (const n of neighbors(hex(label))) {
        expect(distance(hex(label), n)).toBe(1)
      }
    }
  })

  it("zählt Schritte über die Karte", () => {
    expect(distance(hex("A1"), hex("A1"))).toBe(0)
    expect(distance(hex("A1"), hex("A10"))).toBe(9)
    expect(distance(hex("A1"), hex("C2"))).toBe(2)
    expect(distance(hex("A1"), hex("AS1"))).toBe(44)
  })

  it("Nachbarn liegen geometrisch nebeneinander", () => {
    const size = 10
    const center = hexCenter(hex("X29"), size)
    for (const n of neighbors(hex("X29"))) {
      const other = hexCenter(n, size)
      const gap = Math.hypot(other.x - center.x, other.y - center.y)
      expect(gap).toBeCloseTo(Math.sqrt(3) * size)
    }
  })
})

describe("Kartenaufbau", () => {
  it("hat 45 Spalten von A bis AS und Zickzack-Ränder", () => {
    expect(mapBounds(CONQUEST_MAP)).toEqual({ first: "A1", last: "AS45" })
    expect(isOnMap(CONQUEST_MAP, hex("AR46"))).toBe(true)
    expect(isOnMap(CONQUEST_MAP, hex("V46"))).toBe(true)
    expect(isOnMap(CONQUEST_MAP, hex("W46"))).toBe(false)
    expect(isOnMap(CONQUEST_MAP, hex("AS46"))).toBe(false)
    expect(isOnMap(CONQUEST_MAP, hex("AT1"))).toBe(false)
  })

  it("zählt 2.047 Felder", () => {
    // 23 Spalten mit 45 Zeilen und 22 Spalten mit 46 Zeilen
    expect(mapTiles(CONQUEST_MAP)).toHaveLength(23 * 45 + 22 * 46)
  })

  it("alle Felder passen in die berechnete Kartengröße", () => {
    const size = 10
    const { width, height } = mapSize(CONQUEST_MAP, size)
    for (const tile of mapTiles(CONQUEST_MAP)) {
      const { x, y } = hexCenter(tile, size)
      expect(x - size).toBeGreaterThanOrEqual(-1e-9)
      expect(x + size).toBeLessThanOrEqual(width + 1e-9)
      expect(y - (Math.sqrt(3) * size) / 2).toBeGreaterThanOrEqual(-1e-9)
      expect(y + (Math.sqrt(3) * size) / 2).toBeLessThanOrEqual(height + 1e-9)
    }
  })
})

describe("Geländearten", () => {
  it("unpassierbares Gelände ist auch nicht bebaubar", () => {
    for (const terrain of terrains) {
      if (!terrain.passable) {
        expect(terrain.buildable).toBe(false)
        expect(terrain.movementCost).toBeNull()
      }
    }
  })

  it("enthält die Werte aus dem Wiki", () => {
    expect(getTerrain("grassland")).toMatchObject({
      movementCost: 25,
      defense: 0.8,
      points: 1,
      buildable: true,
    })
    expect(getTerrain("mysterious-shrine").points).toBe(35)
  })
})

describe("Export und Import", () => {
  it("übersteht den Weg hin und zurück", () => {
    let scenario = createScenario()
    scenario = setTile(scenario, hex("AB12"), { terrain: "forest" })
    scenario = setTile(scenario, hex("A1"), {
      terrain: "grassland",
      watchtower: { alliance: 2, level: 3 },
    })
    scenario = { ...scenario, name: "Testkarte", ownAlliance: 1 }

    const result = importScenario(exportScenario(scenario))
    expect(result).toEqual({ ok: true, scenario, skipped: [] })
  })

  it("schreibt die Felder in Kartenreihenfolge", () => {
    let scenario = createScenario()
    scenario = setTile(scenario, hex("C1"), { terrain: "water" })
    scenario = setTile(scenario, hex("A2"), { terrain: "swamp" })
    const tiles = JSON.parse(exportScenario(scenario)).tiles
    expect(Object.keys(tiles)).toEqual(["A2", "C1"])
  })

  it("entfernt Felder ohne Angaben", () => {
    let scenario = setTile(createScenario(), hex("B3"), { terrain: "desert" })
    scenario = setTile(scenario, hex("B3"), { terrain: undefined })
    expect(scenario.tiles).toEqual({})
    expect(getTile(scenario, hex("B3"))).toEqual({})
  })

  it.each([
    ["kein JSON", "{", "invalid-json"],
    ["fremdes Format", '{"format":"etwas"}', "wrong-format"],
    [
      "neuere Version",
      '{"format":"rr2-conquest-map","version":99}',
      "unsupported-version",
    ],
    [
      "kaputte Kartengröße",
      '{"format":"rr2-conquest-map","version":1,"layout":{"columns":0,"rows":46}}',
      "invalid-layout",
    ],
    [
      "riesige Karte",
      '{"format":"rr2-conquest-map","version":1,"layout":{"columns":99999,"rows":46}}',
      "invalid-layout",
    ],
  ])("meldet %s", (_, text, error) => {
    expect(importScenario(text)).toEqual({ ok: false, error })
  })

  it("überspringt einzelne fehlerhafte Felder", () => {
    const text = JSON.stringify({
      format: "rr2-conquest-map",
      version: 1,
      layout: { columns: 45, rows: 46 },
      tiles: {
        A1: { terrain: "forest" },
        AS46: { terrain: "forest" }, // gibt es nicht
        B2: { terrain: "lava" }, // unbekanntes Gelände
        C3: { watchtower: { alliance: 5, level: 1 } }, // keine Allianz 5
        xyz: {},
      },
    })
    const result = importScenario(text)
    expect(result.ok && result.scenario.tiles).toEqual({
      A1: { terrain: "forest" },
    })
    expect(result.ok && result.skipped).toEqual(["AS46", "B2", "C3", "xyz"])
  })
})

describe("Dateiname für den Export", () => {
  const date = new Date(2026, 11, 8)

  it.each([
    ["Eroberung Dezember", "rr2-eroberung-dezember-2026-12-08.json"],
    ["Grüne Ecke – Süd/Ost", "rr2-gruene-ecke-sued-ost-2026-12-08.json"],
    ["Café Élan", "rr2-cafe-elan-2026-12-08.json"],
    ["", "rr2-eroberungskarte-2026-12-08.json"],
    ["!!!", "rr2-eroberungskarte-2026-12-08.json"],
  ])("%j → %s", (name, expected) => {
    expect(exportFileName(name, "Eroberungskarte", date)).toBe(expected)
  })

  it("kürzt lange Namen", () => {
    const name = exportFileName("a".repeat(100), "x", date)
    expect(name).toBe(`rr2-${"a".repeat(40)}-2026-12-08.json`)
  })
})
