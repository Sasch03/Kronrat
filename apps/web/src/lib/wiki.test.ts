import { describe, expect, it } from "vitest"

import {
  cleanText,
  detectCurrency,
  extractUpgradeTable,
  parseAmount,
  parseDuration,
  parseExport,
} from "./wiki.ts"

describe("parseAmount", () => {
  it.each([
    ["250", 250],
    ["1,000", 1000],
    ["2.5K", 2500],
    ["12.5k", 12500],
    ["18M", 18_000_000],
    ["1.2B", 1_200_000_000],
    ["FREE", 0],
    ["2,5K", 2500],
    ["1,750K", 1_750_000],
  ])("%s → %d", (text, expected) => {
    expect(parseAmount(text)).toBe(expected)
  })

  it.each(["?", "", "MORE COMING SOON", "2.5X"])("%s → null", (text) => {
    expect(parseAmount(text)).toBeNull()
  })
})

describe("parseDuration", () => {
  it.each([
    ["30s", 30],
    ["7m 30s", 450],
    ["1h 30m", 5400],
    ["1h30m", 5400],
    ["2d 6h", 194_400],
    ["7d", 604_800],
    ["Instant", 0],
  ])("%s → %d", (text, expected) => {
    expect(parseDuration(text)).toBe(expected)
  })

  it.each(["?", "", "soon", "2d ?"])("%s → null", (text) => {
    expect(parseDuration(text)).toBeNull()
  })
})

describe("cleanText", () => {
  it("entfernt Vorlagen, Bilder, Links und HTML", () => {
    expect(cleanText("{{Gold}} 2.5K")).toBe("2.5K")
    expect(cleanText("Upgrade<br />Cost")).toBe("Upgrade Cost")
    expect(cleanText("{{IconThroneRoom}} [[Throne Room|Level]] 4")).toBe(
      "Level 4"
    )
    expect(cleanText("[[File:Tavern.png|right|200px]]Tavern")).toBe("Tavern")
    expect(cleanText("{{Outer|{{Inner}}}} x")).toBe("x")
  })
})

describe("detectCurrency", () => {
  it("erkennt die Währung an der Vorlage", () => {
    expect(detectCurrency("{{Gold}} 2.5K")).toBe("gold")
    expect(detectCurrency("{{Pearls}} 400")).toBe("pearls")
    expect(detectCurrency("{{Gems|x}} 50")).toBe("gems")
    expect(detectCurrency("{{Icon_gold}} 1K")).toBe("gold")
    expect(detectCurrency("{{AllianceGold}} 1K")).toBeNull()
    expect(detectCurrency("2.5K")).toBeNull()
  })
})

// Aufbau wie auf der Wiki-Seite „Arrow Tower“
const towerTable = `
Intro text.
{| class="tablegeneral arrowtower"
|-
! scope="row" class="NoWrap" |Level
! scope="col" class="NoWrap" |Health
! scope="col" class="NoWrap" |Upgrade Cost
! scope="col" class="NoWrap" |Upgrade Time
|-
! scope="row" class="NoWrap" |1
| class="NoWrap" |{{Health}} 2,000
| class="NoWrap" |{{Gold}} 2.5K
| class="NoWrap" |{{Time}} 30s
|-
! scope="row" class="NoWrap" |2
| class="NoWrap" |{{Health}} 2,350
| class="NoWrap" |{{Gold}} 7.5K
| class="NoWrap" |{{Time}} 7m 30s
|-
! scope="row" |3
| {{Health}} ?
| {{Gold}} ?
| {{Time}} ?
|-
| colspan="4" |MORE COMING SOON
|}
`

// Aufbau wie auf der Wiki-Seite „Taverns“: zusammengefasste Zellen (rowspan)
const tavernTable = `
{| class="tablegeneral"
|-
! scope="row" class="NoWrap"|Level
! scope="col" class="NoWrap"|Requirement
! scope="col" class="NoWrap"|Capacity
! scope="col" class="NoWrap"|Upgrade<br />Cost
! scope="col" class="NoWrap"|Upgrade<br />Time
|-
! scope="row"|1
| rowspan="2" class="NoWrap"|{{IconThroneRoom}} Level 1
| class="NoWrap"| {{Treasure}} 6,000
| class="NoWrap"|{{Gold}} 250
| class="NoWrap"|{{Time}} 2m
|-
! scope="row"|2
| class="NoWrap"|{{Treasure}} 8,400
| class="NoWrap"|{{Gold}} 750
| class="NoWrap"|{{Time}} 2m
|-
! scope="row"|3
| colspan="1" rowspan="2" class="NoWrap"|{{IconThroneRoom}} Level 2
| class="NoWrap"|{{Treasure}} 11,200
| class="NoWrap"|{{Gold}} 2.5K
| class="NoWrap"|{{Time}} 30m
|}
`

describe("extractUpgradeTable", () => {
  it("liest Level, Kosten, Währung und Bauzeit", () => {
    const table = extractUpgradeTable(towerTable)

    expect(table?.levels).toEqual([
      { level: 1, cost: 2500, currency: "gold", seconds: 30 },
      { level: 2, cost: 7500, currency: "gold", seconds: 450 },
      { level: 3, cost: null, currency: "gold", seconds: null },
    ])
    expect(table?.warnings).toEqual([
      "Level 3: Kosten fehlen",
      "Level 3: Bauzeit fehlt",
    ])
  })

  it("verschiebt keine Spalten bei zusammengefassten Zellen", () => {
    const table = extractUpgradeTable(tavernTable)

    expect(table?.levels).toEqual([
      { level: 1, cost: 250, currency: "gold", seconds: 120 },
      { level: 2, cost: 750, currency: "gold", seconds: 120 },
      { level: 3, cost: 2500, currency: "gold", seconds: 1800 },
    ])
    expect(table?.warnings).toEqual([])
  })

  it("überspringt Tabellen ohne Upgrade-Kosten", () => {
    const text = `{|\n! Level !! Health\n|-\n| 1 || 100\n|}\n${towerTable}`
    expect(extractUpgradeTable(text)?.levels).toHaveLength(3)
  })

  it("zählt eine Stufe über mehrere Zeilen nur einmal", () => {
    const text = `{|
! Level !! Upgrade Cost !! Upgrade Time !! Requirement
|-
| rowspan="2" | 2 || rowspan="2" | {{Gold}} 50K || rowspan="2" | {{Time}} 1h || Silo 2
|-
| Farm 3
|}`
    expect(extractUpgradeTable(text)?.levels).toEqual([
      { level: 2, cost: 50_000, currency: "gold", seconds: 3600 },
    ])
  })

  it("gibt null zurück, wenn es keine Upgrade-Tabelle gibt", () => {
    expect(extractUpgradeTable("Nur Text, keine Tabelle.")).toBeNull()
  })
})

describe("parseExport", () => {
  it("liest Titel, Zeitstempel und Wikitext der letzten Version", () => {
    const xml = `<mediawiki>
  <page>
    <title>Wizard&#039;s Tower</title>
    <revision>
      <timestamp>2022-11-02T10:00:00Z</timestamp>
      <text bytes="20" xml:space="preserve">{{Gold}} 2.5K &amp; mehr</text>
    </revision>
  </page>
</mediawiki>`

    expect(parseExport(xml)).toEqual([
      {
        title: "Wizard's Tower",
        timestamp: "2022-11-02T10:00:00Z",
        wikitext: "{{Gold}} 2.5K & mehr",
      },
    ])
  })
})
