import { describe, expect, it } from "vitest"

import {
  cleanCell,
  extractLevelTable,
  extractLevelTables,
  extractUpgradeTable,
  parseDuration,
  parseInfobox,
} from "./wiki.ts"

// Aufbau wie auf den Truppenseiten des Wikis (z. B. „Knight“), Werte gekürzt
const troopPage = `{{Quote|Eine Truppe.}}
{{Troops_Infobox
|name = Test Knight
|image = Knight.png
|requirement = {{IconTroopAcademy}} Level 1
|damage = {{NormalDamage}} {{BonusForge|Normal}}
|morale = {{IconStartMorale}} 1
|speed = {{IconSpeedBoost}} {{BonusForge|2.25}}
|resistance1 = {{PoisonDamage}} Poison 50%
|perk1 = {{Health}} +44.00
|perk2 = {{IconSpeedBoost}} +1.75%
|uniquerune= {{RuneUnits}} {{BonusRune|Knight: Fearless}}
|uniquerune= {{RuneUnits}}
|video1 = [[File:Royal Revolt 2 - The Knight]]
}}
==Levels==
<tabber>
|-|Offensive Knight=
{| class="tablegeneral knight"
|-
! scope="row"|Level
! scope="col"|Health
! scope="col"|Upgrade Cost
! scope="col"|Upgrade Time
|-
! scope="row"|1
| {{Health}} 280
| colspan="2" |Unlock with Troop Academy lvl 1
|-
! scope="row"|2
| {{Health}} 330
| {{Gold}} 1K
| {{Time}} 16h*
|-
! scope="row"|+1
| colspan="3"|Only During Seasons
|}
|-|Defensive Knight=
{| class="tablegeneral knight"
|-
! scope="row"|Level
! scope="col"|Health
! scope="col"|XP
|-
! scope="row"|1
| {{Health}} 280
| {{IconXP}} 5
|}
</tabber>
{| class="tablegeneral"
|-
! colspan="2"|KNIGHT FORGINGS
|-
! Forgings
! Health Bonus
|-
! +1
| +10
|}`

// Schriftrollen: Stufen nach Heldenstufe, Edelsteinkosten statt Upgrade-Kosten
const scrollPage = `{{Spells_Infobox
|name = Test Scroll
|requirement = {{IconWizardsTower}} Level 3
}}
{| class="tablegeneral"
|-
! scope="row"|Level
! scope="col"|Duration
! scope="col"|Gem Cost
! scope="col"|Requirement
|-
! scope="row"|1
| {{Countdown}} 15.00s
| {{Gems}} 1
| {{SpellUnlocks|3}}
|-
! scope="row"|2
| {{Countdown}} 15.25s
| {{Gems}} 2
| {{IconHero}} Level 9
|}`

describe("Infobox von Truppen und Zaubern", () => {
  const box = parseInfobox(troopPage)

  it("erkennt die Truppen-Infobox, auch mit Unterstrich", () => {
    expect(box?.stats).toEqual([
      { key: "requirement", value: "{troop-academy} Level 1" },
      { key: "damage", value: "Normal" },
      { key: "morale", value: "1" },
      { key: "speed", value: "2.25" },
      { key: "uniquerune", value: "Knight: Fearless" },
    ])
  })

  it("liest Resistenzen und Perks mit ihrer Art", () => {
    expect(box?.resistances).toEqual([{ type: "poison", value: "50%" }])
    expect(box?.perks).toEqual([
      { type: "health", value: "+44.00" },
      { type: "speed", value: "+1.75%" },
    ])
  })

  it("liest Felder in einer Zeile und hört an der passenden }} auf", () => {
    const page = `{{Spells Infobox
|name = Test Spell
|cooldown = {{Countdown}} {{BonusForge|Varies}}
|ability={{LightningDamage}} {{BonusForge|Lightning}}|abilityrange={{Range}} 4.50}}
{| class="tablegeneral"
|-
| class="NoWrap" | 17.0s
|}`
    expect(parseInfobox(page)?.stats).toEqual([
      { key: "cooldown", value: "Varies" },
      { key: "ability", value: "Lightning" },
      { key: "abilityrange", value: "4.50" },
    ])
  })

  it("erkennt die Zauber-Infobox", () => {
    expect(parseInfobox(scrollPage)?.stats).toEqual([
      { key: "requirement", value: "{wizards-tower} Level 3" },
    ])
  })
})

describe("Stufentabellen in Reitern", () => {
  it("liefert jede Tabelle mit dem Namen ihres Reiters", () => {
    const tables = extractLevelTables(troopPage)
    expect(tables.map((t) => t.label)).toEqual([
      "Offensive Knight",
      "Defensive Knight",
    ])
    expect(tables[1]).toMatchObject({
      columns: ["Level", "Health", "XP"],
      rows: [["1", "280", "5"]],
    })
  })

  it("nennt eine Freischaltung über zwei Spalten nur einmal", () => {
    expect(extractLevelTables(troopPage)[0].rows[0]).toEqual([
      "1",
      "280",
      "{troop-academy} Level 1",
      "",
    ])
  })

  it("nennt eine doppelt eingetragene Freischaltung nur einmal", () => {
    const page = `{| class="tablegeneral"
|-
! Level
! Health
! Upgrade Cost
! Upgrade Time
|-
! 1
| {{Health}} 1,860
| {{UnitUnlocks|8}}
| {{UnitUnlocks|8}}
|}`
    expect(extractLevelTable(page)?.rows).toEqual([
      ["1", "1,860", "{troop-academy} Level 8", ""],
    ])
    expect(extractUpgradeTable(page)?.levels).toEqual([
      { level: 1, cost: 0, currency: null, seconds: 0 },
    ])
  })

  it("überspringt Schmiede-Tabellen und Saison-Zeilen", () => {
    const tables = extractLevelTables(troopPage)
    expect(tables).toHaveLength(2)
    expect(tables[0].rows.map((row) => row[0])).toEqual(["1", "2"])
  })

  it("nimmt als Haupttabelle die mit Upgrade-Kosten", () => {
    expect(extractLevelTable(troopPage)?.columns).toEqual([
      "Level",
      "Health",
      "Upgrade Cost",
      "Upgrade Time",
    ])
  })

  it("liest Tabellen ohne Upgrade-Kosten, z. B. Schriftrollen", () => {
    expect(extractLevelTable(scrollPage)).toEqual({
      columns: ["Level", "Duration", "Gem Cost", "Requirement"],
      rows: [
        ["1", "15.00s", "{gems} 1", "{wizards-tower} Level 3"],
        ["2", "15.25s", "{gems} 2", "{hero} Level 9"],
      ],
    })
    expect(extractUpgradeTable(scrollPage)).toBeNull()
  })
})

describe("Freischaltung und Fußnoten", () => {
  it("Stufe 1 wird über ein Gebäude freigeschaltet und kostet nichts", () => {
    expect(extractUpgradeTable(troopPage)).toEqual({
      levels: [
        { level: 1, cost: 0, currency: null, seconds: 0 },
        { level: 2, cost: 1000, currency: "gold", seconds: 57_600 },
      ],
      warnings: [],
    })
  })

  it.each([
    ["Unlock with Troop Academy lvl 1", "{troop-academy} Level 1"],
    ["{{SpellUnlocks|4}}", "{wizards-tower} Level 4"],
    ["{{UnitUnlocks|8}}", "{troop-academy} Level 8"],
    ["Unlock with Dragon Lair lvl 2", "Dragon Lair Level 2"],
    ["Unlocked", "Unlock"],
    ["{{IconHero}} Level 9", "{hero} Level 9"],
  ])("Zelle %s → %s", (raw, expected) => {
    expect(cleanCell(raw)).toBe(expected)
  })

  it("ein Stern hinter der Zeit ist eine Fußnote", () => {
    expect(parseDuration("16h*")).toBe(57_600)
    expect(parseDuration("1d 12h*")).toBe(129_600)
  })
})
