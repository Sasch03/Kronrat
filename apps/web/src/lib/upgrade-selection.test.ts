import { describe, expect, it } from "vitest"

import { clampRange, parseSelection } from "./upgrade-selection.ts"
import type { UpgradeItem } from "./upgrades.ts"

const item: UpgradeItem = {
  id: "frost-tower",
  name: "Frost Tower",
  category: "tower",
  url: "",
  lastEdited: "",
  levels: Array.from({ length: 10 }, (_, i) => ({
    level: i + 1,
    cost: 100,
    currency: "gold",
    seconds: 60,
  })),
}

describe("parseSelection", () => {
  it("liest das neue Format", () => {
    const json = JSON.stringify({
      current: "frost-tower",
      ranges: { "frost-tower": { from: 3, to: 7 } },
    })
    expect(parseSelection(json)).toEqual({
      current: "frost-tower",
      ranges: { "frost-tower": { from: 3, to: 7 } },
    })
  })

  it("übernimmt das alte Format { itemId, from, to }", () => {
    const json = JSON.stringify({ itemId: "silo", from: 2, to: 5 })
    expect(parseSelection(json)).toEqual({
      current: "silo",
      ranges: { silo: { from: 2, to: 5 } },
    })
  })

  it.each([null, "", "kaputt", "42", "null"])(
    "beginnt bei %j mit leerer Auswahl",
    (json) => {
      expect(parseSelection(json)).toEqual({ current: null, ranges: {} })
    }
  )
})

describe("clampRange", () => {
  it("nimmt ohne Angabe den ganzen Bereich", () => {
    expect(clampRange(item)).toEqual({ from: 0, to: 10 })
  })

  it("hält „von“ unter der höchsten Stufe und „bis“ darüber", () => {
    expect(clampRange(item, { from: 12, to: 3 })).toEqual({ from: 9, to: 10 })
    expect(clampRange(item, { from: 5, to: 2 })).toEqual({ from: 5, to: 6 })
    expect(clampRange(item, { from: -3, to: 99 })).toEqual({ from: 0, to: 10 })
  })
})
