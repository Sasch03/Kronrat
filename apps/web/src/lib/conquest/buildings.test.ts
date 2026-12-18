import { describe, expect, it } from "vitest"

import {
  buildingSummary,
  editorReducer,
  initEditor,
  updateTile,
} from "./editor.ts"
import { formatHex, hexesInRange, parseHex, type Hex } from "./hex.ts"
import { createScenario, exportScenario, importScenario } from "./scenario.ts"
import {
  buildConflict,
  getWatchtowerStats,
  watchtowerLevels,
} from "./watchtower.ts"

const hex = (label: string) => parseHex(label) as Hex

describe("Wachtürme laut Wiki", () => {
  it("Gebietsgröße und abgedeckte Felder passen zum Sechseckraster", () => {
    for (const level of watchtowerLevels) {
      const stats = getWatchtowerStats(level)
      expect(hexesInRange(hex("M20"), stats.territory)).toHaveLength(
        stats.tilesCovered
      )
    }
  })

  it.each([
    [{ terrain: "grassland" as const }, null],
    [{ terrain: "forest" as const }, null],
    [{ terrain: "mountains" as const }, "terrain"],
    [{ terrain: "rocky-hills" as const }, "terrain"],
    [{ terrain: "mysterious-shrine" as const }, "terrain"],
    [{ feature: "ancient-library" as const }, "feature"],
    [
      { terrain: "grassland" as const, feature: "pearl-mine" as const },
      "feature",
    ],
    [{}, null],
  ])("Bauen auf %j → %s", (tile, expected) => {
    expect(buildConflict(tile)).toBe(expected)
  })
})

describe("Gebäude setzen", () => {
  it("setzt einen Turm und behält das Gelände", () => {
    let scenario = updateTile(createScenario(), hex("B2"), {
      terrain: "forest",
    })
    scenario = updateTile(scenario, hex("B2"), {
      watchtower: { alliance: 2, level: 3 },
    })
    expect(scenario.tiles.B2).toEqual({
      terrain: "forest",
      watchtower: { alliance: 2, level: 3 },
    })
  })

  it("gibt bei gleicher Angabe dasselbe Objekt zurück", () => {
    const scenario = updateTile(createScenario(), hex("B2"), {
      watchtower: { alliance: 1, level: 1 },
    })
    expect(
      updateTile(scenario, hex("B2"), { watchtower: { alliance: 1, level: 1 } })
    ).toBe(scenario)
    expect(updateTile(scenario, hex("ZZ99"), { feature: "pearl-mine" })).toBe(
      scenario
    )
  })

  it("entfernt Angaben mit undefined und leere Felder ganz", () => {
    let scenario = updateTile(createScenario(), hex("C3"), {
      feature: "remote-village",
    })
    scenario = updateTile(scenario, hex("C3"), { feature: undefined })
    expect(scenario.tiles).toEqual({})
  })

  it("Setzen ist ein Rückgängig-Schritt, Allianznamen nicht", () => {
    let state = initEditor(createScenario())
    state = editorReducer(state, {
      type: "update",
      hex: hex("D4"),
      change: { watchtower: { alliance: 4, level: 2 } },
    })
    state = editorReducer(state, {
      type: "meta",
      change: { ownAlliance: 4, allianceNames: ["", "", "", "Wir"] },
    })
    expect(state.past).toHaveLength(1)

    const undone = editorReducer(state, { type: "undo" })
    expect(undone.present.tiles).toEqual({})
    expect(undone.present.ownAlliance).toBe(4)
    expect(undone.present.allianceNames[3]).toBe("Wir")
  })

  it("zählt Türme, Sonderfelder und Türme an unmöglichen Stellen", () => {
    let scenario = createScenario()
    const set = (label: string, change: Parameters<typeof updateTile>[2]) => {
      scenario = updateTile(scenario, hex(label), change)
    }
    set("K10", { terrain: "grassland", watchtower: { alliance: 1, level: 1 } })
    set("C5", { terrain: "water", watchtower: { alliance: 3, level: 2 } })
    set("A2", {
      feature: "abandoned-mine",
      watchtower: { alliance: 1, level: 4 },
    })
    set("F1", { feature: "abandoned-mine" })
    set("G7", { feature: "magic-potion" })

    const summary = buildingSummary(scenario)
    expect(summary.towers).toEqual({ 1: 2, 2: 0, 3: 1, 4: 0 })
    expect(summary.features).toEqual({ "abandoned-mine": 2, "magic-potion": 1 })
    expect(summary.conflicts.map(formatHex)).toEqual(["A2", "C5"])
  })
})

describe("Gebäude in der Datei", () => {
  it("übersteht Export und Import samt Allianznamen", () => {
    let scenario = updateTile(createScenario(), hex("H8"), {
      terrain: "desert",
      feature: "ancient-library",
    })
    scenario = updateTile(scenario, hex("H9"), {
      watchtower: { alliance: 2, level: 4 },
    })
    scenario = {
      ...scenario,
      ownAlliance: 2,
      allianceNames: ["Nord", "Wir", "", "Süd"],
    }
    const result = importScenario(exportScenario(scenario))
    expect(result.ok && result.scenario).toEqual(scenario)
  })

  it("überspringt Türme mit unbekannter Stufe oder Allianz", () => {
    const base = JSON.parse(exportScenario(createScenario()))
    base.tiles = {
      A1: { watchtower: { alliance: 1, level: 5 } },
      A2: { watchtower: { alliance: 5, level: 1 } },
      A3: { watchtower: { alliance: 1, level: 2 } },
    }
    const result = importScenario(JSON.stringify(base))
    expect(result.ok && result.skipped).toEqual(["A1", "A2"])
    expect(result.ok && Object.keys(result.scenario.tiles)).toEqual(["A3"])
  })

  it("liest ältere Dateien ohne Allianznamen und kürzt zu lange Namen", () => {
    const base = JSON.parse(exportScenario(createScenario()))
    delete base.allianceNames
    const old = importScenario(JSON.stringify(base))
    expect(old.ok && old.scenario.allianceNames).toEqual(["", "", "", ""])

    base.allianceNames = ["x".repeat(200), 7, null]
    const odd = importScenario(JSON.stringify(base))
    expect(odd.ok && odd.scenario.allianceNames).toEqual([
      "x".repeat(80),
      "",
      "",
      "",
    ])
  })
})
