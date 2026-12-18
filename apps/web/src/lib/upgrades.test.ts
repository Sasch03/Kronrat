import { describe, expect, it } from "vitest"

import {
  calculateUpgrade,
  formatDuration,
  formatNumber,
  isComplete,
  maxLevel,
  type UpgradeItem,
} from "./upgrades.ts"

// Testdaten mit runden Zahlen, keine echten Spielwerte
const item: UpgradeItem = {
  id: "test-tower",
  name: "Test Tower",
  category: "tower",
  url: "https://example.test/Test_Tower",
  lastEdited: null,
  levels: [
    { level: 1, cost: 0, currency: "gold", seconds: 0 },
    { level: 2, cost: 1_000, currency: "gold", seconds: 60 },
    { level: 3, cost: 2_000, currency: "gold", seconds: 3_600 },
    { level: 4, cost: 500, currency: "pearls", seconds: 86_400 },
    { level: 5, cost: null, currency: null, seconds: null },
  ],
}

describe("calculateUpgrade", () => {
  it("summiert die Zeilen über „von“ bis einschließlich „bis“", () => {
    const result = calculateUpgrade(item, 1, 3)

    expect(result.steps.map((s) => s.level)).toEqual([2, 3])
    expect(result.costs).toEqual({ gold: 3_000 })
    expect(result.seconds).toBe(3_660)
    expect(isComplete(result)).toBe(true)
  })

  it("trennt Währungen", () => {
    expect(calculateUpgrade(item, 2, 4).costs).toEqual({
      gold: 2_000,
      pearls: 500,
    })
  })

  it("beginnt bei 0 mit dem Bau (Stufe 1)", () => {
    expect(calculateUpgrade(item, 0, 2).steps.map((s) => s.level)).toEqual([
      1, 2,
    ])
  })

  it("meldet fehlende Werte und Stufen", () => {
    const result = calculateUpgrade(item, 3, 6)

    expect(result.costs).toEqual({ pearls: 500 })
    expect(result.missingCost).toEqual([5])
    expect(result.missingTime).toEqual([5])
    expect(result.missingLevels).toEqual([6])
    expect(isComplete(result)).toBe(false)
  })

  it("ist leer, wenn „bis“ nicht über „von“ liegt", () => {
    const result = calculateUpgrade(item, 3, 3)
    expect(result.steps).toEqual([])
    expect(result.costs).toEqual({})
  })
})

describe("maxLevel", () => {
  it("liefert die höchste Stufe", () => {
    expect(maxLevel(item)).toBe(5)
    expect(maxLevel({ ...item, levels: [] })).toBe(0)
  })
})

describe("formatDuration", () => {
  const de = { d: "T", h: "Std", m: "Min", s: "Sek" }
  const en = { d: "d", h: "h", m: "m", s: "s" }

  it("zeigt höchstens drei Einheiten", () => {
    expect(formatDuration(194_400, de)).toBe("2 T 6 Std")
    expect(formatDuration(194_400, en, "")).toBe("2d 6h")
    expect(formatDuration(90_061, en, "")).toBe("1d 1h 1m")
    expect(formatDuration(450, de)).toBe("7 Min 30 Sek")
    expect(formatDuration(0, en, "")).toBe("0s")
  })
})

describe("formatNumber", () => {
  it("nutzt die Tausendertrenner der Sprache", () => {
    expect(formatNumber(12_500_000, "de-DE")).toBe("12.500.000")
    expect(formatNumber(12_500_000, "en-US")).toBe("12,500,000")
  })
})
