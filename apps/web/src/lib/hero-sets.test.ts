import { describe, expect, it } from "vitest"

import rawEquipment from "../data/equipment.json"
import example from "../data/hero-sets.example.json"
import saved from "../data/hero-sets.json"
import schema from "../data/hero-sets.schema.json"
import {
  equipmentSlots,
  type EquipmentData,
  type EquipmentItem,
} from "./equipment.ts"
import {
  findItem,
  heroSetId,
  heroSetPurposes,
  readHeroSets,
  type HeroSetFile,
} from "./hero-sets.ts"

const item = (
  id: string,
  name: string,
  slot: EquipmentItem["slot"],
  extra: Partial<EquipmentItem> = {}
): EquipmentItem => ({
  id,
  name,
  slot,
  rarity: "Uber",
  sets: [],
  tags: [],
  url: "",
  topPerk: null,
  perks: [],
  ...extra,
})

const items = [
  item("odins-sacrifice", "Odin's Sacrifice", "helmet"),
  item("hannibal-mask", "Hannibal Mask", "helmet", { alias: "🍴" }),
  item("lucky-pouch", "Lucky Pouch", "belt"),
  item("corpse-shackles-pro", "Corpse Shackles (Pro)", "gauntlets", {
    sets: ["Birthday Pro"],
  }),
  item("corpse-shackles-pro2", "Corpse Shackles (Pro)", "gauntlets", {
    sets: ["Necromancer Pro"],
  }),
]

describe("heroSetId", () => {
  it("macht aus dem Namen eine Adresse", () => {
    expect(heroSetId("XP-Farm Midgame")).toBe("xp-farm-midgame")
    expect(heroSetId("Gold & Perlen für Große")).toBe("gold-perlen-fur-grosse")
  })
})

describe("findItem", () => {
  it("findet Gegenstände über Namen, Symbolnamen oder id", () => {
    expect(findItem(items, "helmet", "odin’s sacrifice")).toMatchObject({
      id: "odins-sacrifice",
    })
    expect(findItem(items, "helmet", "🍴")).toMatchObject({
      id: "hannibal-mask",
    })
    expect(findItem(items, "gauntlets", "corpse-shackles-pro2")).toMatchObject({
      sets: ["Necromancer Pro"],
    })
  })

  it("erklärt, was nicht passt", () => {
    expect(findItem(items, "gauntlets", "Corpse Shackles (Pro)")).toMatch(
      /mehrfach.*"corpse-shackles-pro" \(Birthday Pro\)/
    )
    expect(findItem(items, "helmet", "Lucky Pouch")).toMatch(
      /nicht auf „helmet“, sondern auf „belt“/
    )
    expect(findItem(items, "helmet", "Gibt es nicht")).toMatch(/gibt es nicht/)
  })
})

describe("readHeroSets", () => {
  it("übernimmt gültige Sets mit ihren Gegenständen", () => {
    const { sets, errors } = readHeroSets(
      {
        sets: [
          {
            name: " Gold-Farm ",
            purposes: ["gold", "treasure"],
            description: "Für die Kammer des Glücks",
            items: {
              helmet: "Odin's Sacrifice",
              belt: "Lucky Pouch",
              cape: "",
            },
          },
        ],
      },
      items
    )
    expect(errors).toEqual([])
    expect(sets).toHaveLength(1)
    expect(sets[0]).toMatchObject({
      id: "gold-farm",
      name: "Gold-Farm",
      purposes: ["gold", "treasure"],
      description: "Für die Kammer des Glücks",
    })
    expect(Object.keys(sets[0].items)).toEqual(["helmet", "belt"])
  })

  it("meldet Fehler mit dem Namen des Sets", () => {
    const { sets, errors } = readHeroSets(
      {
        sets: [
          { name: "", purposes: ["xp"], items: {} },
          {
            name: "Kaputt",
            purposes: ["xp", "ruhm"],
            items: { hut: "Odin's Sacrifice", belt: "Odin's Sacrifice" },
          },
          { name: "kaputt", purposes: [], items: {} },
        ],
      },
      items
    )
    expect(sets.map((set) => set.name)).toEqual(["Kaputt", "kaputt"])
    expect(errors).toEqual([
      "Heldenset Nr. 1: Name fehlt",
      expect.stringMatching(/^Heldenset „Kaputt“: unbekannter Zweck „ruhm“/),
      expect.stringMatching(/^Heldenset „Kaputt“: unbekannter Platz „hut“/),
      expect.stringMatching(/^Heldenset „Kaputt“, belt: .*nicht auf „belt“/),
      "Heldenset „kaputt“: Name kommt doppelt vor",
      "Heldenset „kaputt“: kein Zweck angegeben",
    ])
  })
})

describe("Heldenset-Dateien", () => {
  const equipment = (rawEquipment as EquipmentData).items

  // Schlägt fehl, wenn in hero-sets.json ein Gegenstand nicht passt –
  // die Meldung sagt, welcher
  it.each([
    ["hero-sets.json", saved],
    ["hero-sets.example.json", example],
  ])("%s ist gültig", (_, file) => {
    expect(readHeroSets(file as HeroSetFile, equipment).errors).toEqual([])
  })

  it("das Schema kennt dieselben Zwecke und Plätze", () => {
    const set = schema.properties.sets.items.properties
    expect(set.purposes.items.enum).toEqual([...heroSetPurposes])
    expect(Object.keys(set.items.properties)).toEqual([...equipmentSlots])
  })
})
