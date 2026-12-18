import { describe, expect, it } from "vitest"

import data from "../data/upgrades.json"
import { de } from "./de.ts"
import { en } from "./en.ts"

describe("Namen der Türme und Gebäude", () => {
  const ids = data.items.map((item) => item.id)

  it.each([
    ["de", de],
    ["en", en],
  ])("%s hat einen Namen für jedes importierte Objekt", (_, messages) => {
    const missing = ids.filter((id) => !messages.upgradeItems[id])
    expect(missing).toEqual([])
  })
})
