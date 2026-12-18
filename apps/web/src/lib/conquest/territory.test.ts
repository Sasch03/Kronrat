import { describe, expect, it } from "vitest"

import { distance, formatHex, hexesInRange, parseHex, type Hex } from "./hex.ts"
import { isOnMap } from "./map.ts"
import {
  createScenario,
  setTile,
  type AllianceSlot,
  type Scenario,
  type TileSetup,
} from "./scenario.ts"
import { claimOwner, computeTerritory, tilePoints } from "./territory.ts"
import type { WatchtowerLevel } from "./watchtower.ts"

const hex = (label: string) => parseHex(label) as Hex

function withTower(
  scenario: Scenario,
  label: string,
  alliance: AllianceSlot,
  level: WatchtowerLevel
): Scenario {
  return setTile(scenario, hex(label), { watchtower: { alliance, level } })
}

/** Ein Feld mit genau `steps` Schritten Abstand */
function stepsAway(from: string, steps: number): Hex {
  const found = hexesInRange(hex(from), steps).find(
    (h) => distance(h, hex(from)) === steps
  )
  if (!found) throw new Error("kein Feld gefunden")
  return found
}

describe("Gebiet eines Turms", () => {
  it("deckt so viele Felder ab, wie das Wiki für die Stufe nennt", () => {
    for (const [level, tiles] of [
      [1, 7],
      [2, 19],
      [3, 37],
      [4, 61],
    ] as const) {
      const territory = computeTerritory(
        withTower(createScenario(), "M20", 2, level)
      )
      expect(territory.alliances[2].tiles).toBe(tiles)
      expect(territory.alliances[1].tiles).toBe(0)
      expect(territory.contested).toEqual([])
    }
  })

  it("gilt unabhängig vom Gelände und merkt sich den Turm", () => {
    let scenario = withTower(createScenario(), "M20", 1, 1)
    scenario = setTile(scenario, stepsAway("M20", 1), { terrain: "water" })
    const territory = computeTerritory(scenario)
    expect(territory.alliances[1].tiles).toBe(7)
    expect(territory.claims[formatHex(stepsAway("M20", 1))]).toEqual({
      status: "claimed",
      alliance: 1,
      level: 1,
      towers: [hex("M20")],
    })
  })

  it("endet am Kartenrand", () => {
    const territory = computeTerritory(withTower(createScenario(), "A1", 3, 4))
    const scenario = createScenario()
    const expected = hexesInRange(hex("A1"), 4).filter((h) =>
      isOnMap(scenario.layout, h)
    ).length
    expect(expected).toBeLessThan(61)
    expect(territory.alliances[3].tiles).toBe(expected)
  })
})

describe("Überschneidungen", () => {
  it("die höhere Stufe bekommt die Felder", () => {
    const weak = stepsAway("M20", 2)
    let scenario = withTower(createScenario(), "M20", 1, 3)
    scenario = withTower(scenario, formatHex(weak), 2, 1)
    const territory = computeTerritory(scenario)

    // Felder des schwachen Turms in Reichweite des starken gehen an Allianz 1
    const lost = hexesInRange(weak, 1).filter(
      (h) => distance(h, hex("M20")) <= 3
    )
    for (const h of lost) {
      expect(claimOwner(territory.claims[formatHex(h)])).toBe(1)
    }
    expect(territory.alliances[1].tiles).toBe(37)
    expect(territory.alliances[2].tiles).toBe(7 - lost.length)
    // Auch das Turmfeld selbst liegt im stärkeren Gebiet
    expect(claimOwner(territory.claims[formatHex(weak)])).toBe(1)
  })

  it("gleiche Stufe gegnerischer Allianzen ist umkämpft", () => {
    const other = stepsAway("M20", 2)
    let scenario = withTower(createScenario(), "M20", 4, 2)
    scenario = withTower(scenario, formatHex(other), 1, 2)
    const territory = computeTerritory(scenario)

    const shared = hexesInRange(hex("M20"), 2).filter(
      (h) => distance(h, other) <= 2
    )
    expect(territory.contested).toHaveLength(shared.length)
    expect(territory.alliances[1].tiles).toBe(19 - shared.length)
    expect(territory.alliances[4].tiles).toBe(19 - shared.length)

    const claim = territory.claims[formatHex(shared[0])]
    expect(claim).toMatchObject({
      status: "contested",
      alliances: [1, 4],
      level: 2,
    })
    expect(claim.towers).toHaveLength(2)
    expect(claimOwner(claim)).toBe("contested")
  })

  it("Türme derselben Allianz teilen sich die Felder", () => {
    const other = stepsAway("M20", 2)
    let scenario = withTower(createScenario(), "M20", 3, 2)
    scenario = withTower(scenario, formatHex(other), 3, 2)
    const territory = computeTerritory(scenario)
    const union = new Set(
      [...hexesInRange(hex("M20"), 2), ...hexesInRange(other, 2)].map(formatHex)
    )
    expect(territory.contested).toEqual([])
    expect(territory.alliances[3].tiles).toBe(union.size)
  })

  it("eine höhere Stufe löst den Gleichstand auf", () => {
    const left = stepsAway("M20", 2)
    let scenario = withTower(createScenario(), formatHex(left), 1, 1)
    scenario = withTower(scenario, "M20", 2, 1)
    expect(computeTerritory(scenario).contested.length).toBeGreaterThan(0)

    scenario = withTower(scenario, "M20", 2, 2)
    expect(computeTerritory(scenario).contested).toEqual([])
  })
})

describe("Punkte", () => {
  it.each<[TileSetup | undefined, number | null]>([
    [{ terrain: "grassland" }, 1],
    [{ terrain: "mysterious-shrine" }, 35],
    [{ terrain: "rocky-hills" }, 0],
    [{ terrain: "water" }, 0],
    [{ terrain: "grassland", feature: "pearl-mine" }, null],
    [{}, null],
    [undefined, null],
  ])("Feld %j bringt %s Punkte", (tile, points) => {
    expect(tilePoints(tile)).toBe(points)
  })

  it("zählt bekannte und unbekannte Punkte getrennt", () => {
    let scenario = withTower(createScenario(), "M20", 1, 1)
    const [first, second, third] = hexesInRange(hex("M20"), 1).filter(
      (h) => distance(h, hex("M20")) === 1
    )
    scenario = setTile(scenario, hex("M20"), { terrain: "forest" })
    scenario = setTile(scenario, first, { terrain: "mysterious-shrine" })
    scenario = setTile(scenario, second, { terrain: "boneyard" })
    scenario = setTile(scenario, third, {
      terrain: "grassland",
      feature: "abandoned-mine",
    })

    expect(computeTerritory(scenario).alliances[1]).toEqual({
      tiles: 7,
      points: 1 + 35 + 5,
      unknownPoints: 4,
    })
  })

  it("umkämpfte Felder zählen für niemanden", () => {
    let scenario = withTower(createScenario(), "M20", 1, 1)
    const neighbor = stepsAway("M20", 1)
    scenario = withTower(scenario, formatHex(neighbor), 2, 1)
    for (const h of hexesInRange(hex("M20"), 2)) {
      scenario = setTile(scenario, h, { terrain: "grassland" })
    }
    const territory = computeTerritory(scenario)
    const sum = (slot: AllianceSlot) => territory.alliances[slot].points
    expect(sum(1) + sum(2) + territory.contested.length).toBe(
      new Set(
        [...hexesInRange(hex("M20"), 1), ...hexesInRange(neighbor, 1)].map(
          formatHex
        )
      ).size
    )
  })
})

describe("Leere Karte", () => {
  it("hat kein Gebiet", () => {
    const territory = computeTerritory(createScenario())
    expect(territory.claims).toEqual({})
    expect(territory.contested).toEqual([])
    expect(claimOwner(undefined)).toBeNull()
  })
})
