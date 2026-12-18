import { describe, expect, it } from "vitest"

import { localizeValue } from "./towers.ts"
import {
  cleanCell,
  cleanText,
  extractLevelTable,
  iconType,
  parseInfobox,
} from "./wiki.ts"

// Aufbau wie auf den Turmseiten des Wikis, Werte gekürzt
const towerPage = `{{Quote|Ein Turm.}}
{{Construction Infobox
|name = Test Tower
|image = TestTower.png
|requirement = {{IconInventorsWorkshop}} Level 3
|damage = {{BluntDamage}} {{BonusForge|Blunt}}
|range = {{Range}} {{BonusForge|6.75}}
|attackrate = {{IconAttackRate}} Varies
|resistance1 = {{PoisonDamage}} Poison 90%
|resistance2 = {{NormalDamage}} {{BonusForge|Varies ▲}}
|weakness1 = {{BluntDamage}} {{BonusForge|Blunt 75% ▼}}
|perk1 = {{Health}} +486.00
|perk2 = [[File:CorrosionDamage.png|30px]] +5.00
|uniquerune= {{BonusRune|Not Available}}
}}
{| class="tablegeneral"
|-
! scope="row" |Level
! scope="col" |Health
! scope="col" |Upgrade Cost
! scope="col" |Upgrade Time
|-
! scope="row" |1
| {{Health}} 2,250
| {{Gold}} 15K
| {{Time}} 3m
|-
! scope="row" |2
| {{Health}} 2,600
| {{Gold}} 30K
| {{Time}} 1h
|-
! scope="row" |+1
| colspan="3" |Only During Seasons
|}`

describe("cleanText mit Wert-Vorlagen", () => {
  it("behält den Inhalt von BonusForge und BonusRune", () => {
    expect(cleanText("{{BluntDamage}} {{BonusForge|Blunt}}")).toBe("Blunt")
    expect(cleanText("{{BonusRune|Frost Tower: Yeti Den}}")).toBe(
      "Frost Tower: Yeti Den"
    )
  })
})

describe("iconType", () => {
  it("erkennt Vorlagen und Bilder", () => {
    expect(iconType("{{PoisonDamage}} Poison 90%")).toBe("poison")
    expect(iconType("{{IconAttackRate}} +1.30%")).toBe("attackRate")
    expect(iconType("[[File:CorrosionDamage.png|30px]] +5.00")).toBe(
      "corrosion"
    )
    expect(iconType("{{SomethingNew}} 5")).toBe("somethingnew")
    expect(iconType("5")).toBeNull()
  })
})

describe("parseInfobox", () => {
  const box = parseInfobox(towerPage)

  it("liest die einfachen Werte ohne Name und Bild", () => {
    expect(box?.stats).toEqual([
      { key: "requirement", value: "{inventors-workshop} Level 3" },
      { key: "damage", value: "Blunt" },
      { key: "range", value: "6.75" },
      { key: "attackrate", value: "Varies" },
      { key: "uniquerune", value: "Not Available" },
    ])
  })

  it("trennt Resistenzen, Schwächen und Boni mit ihrer Art", () => {
    expect(box?.resistances).toEqual([
      { type: "poison", value: "90%" },
      { type: "normal", value: "Varies ▲" },
    ])
    expect(box?.weaknesses).toEqual([{ type: "blunt", value: "75% ▼" }])
    expect(box?.perks).toEqual([
      { type: "health", value: "+486.00" },
      { type: "corrosion", value: "+5.00" },
    ])
  })

  it("gibt null zurück, wenn es keine Infobox gibt", () => {
    expect(parseInfobox("Kein Turm")).toBeNull()
  })
})

describe("extractLevelTable", () => {
  it("liefert alle Spalten und nur echte Stufen", () => {
    expect(extractLevelTable(towerPage)).toEqual({
      columns: ["Level", "Health", "Upgrade Cost", "Upgrade Time"],
      rows: [
        ["1", "2,250", "15K", "3m"],
        ["2", "2,600", "30K", "1h"],
      ],
    })
  })
})

describe("cleanCell", () => {
  it("behält Gebäude und Währungen als Platzhalter", () => {
    expect(
      cleanCell("{{IconThroneRoom}} Level 13<br/>{{IconSilo}} Level 18")
    ).toBe("{throne-room} Level 13 · {silo} Level 18")
    expect(cleanCell("{{Gems}} 10K")).toBe("{gems} 10K")
    expect(cleanCell("{{Gold}} 10K")).toBe("10K")
  })

  it("trennt mehrere Werte, Symbole ohne Bedeutung fallen weg", () => {
    expect(cleanCell("{{IconPath}} 37<br />{{IconTower}} 24")).toBe("37 · 24")
  })
})

describe("extractLevelTable bei Gebäuden", () => {
  it("führt Zeilen einer Stufe (rowspan) zusammen", () => {
    const text = `{|
! Level !! Upgrade Cost !! Unlocked Structure
|-
| rowspan="2" | 1 || rowspan="2" | {{Gold}} 1K || [[Arrow Tower]]
|-
| [[Barricade]]
|}`
    expect(extractLevelTable(text)?.rows).toEqual([
      ["1", "1K", "Arrow Tower · Barricade"],
    ])
  })

  it("behält bei doppelten Zeilen im Wiki die erste", () => {
    const text = `{|
! Level !! Upgrade Cost
|-
| 13 || {{Gold}} 10M
|-
| 13 || {{Gold}} 15M
|}`
    expect(extractLevelTable(text)?.rows).toEqual([["13", "10M"]])
  })
})

describe("localizeValue", () => {
  const de = { units: { d: "T", h: "Std", m: "Min", s: "Sek" }, separator: " " }
  const en = { units: { d: "d", h: "h", m: "m", s: "s" }, separator: "" }
  // Intl nutzt geschützte Leerzeichen (z. B. "24 Mio."); für den Vergleich normal
  const show = (value: string, column = "Health") =>
    localizeValue(value, column, "de-DE", de).replace(/\u00a0/g, " ")

  it("formatiert Zahlen, Prozente und Dauern auf Deutsch", () => {
    expect(show("81,720")).toBe("81.720")
    expect(show("1.90")).toBe("1,90")
    expect(show("+620.00")).toBe("+620,00")
    expect(show("90%")).toBe("90 %")
    expect(show("2d 6h")).toBe("2 T 6 Std")
    expect(show("1.2s")).toBe("1,2 Sek")
  })

  it("lässt Fußnoten-Sterne weg", () => {
    expect(show("16h*", "Upgrade Time")).toBe("16 Std")
    expect(show("*")).toBe("–")
  })

  it("kürzt große Kosten ab", () => {
    expect(show("15K", "Upgrade Cost")).toBe("15.000")
    expect(show("24M", "Upgrade cost")).toBe("24 Mio.")
    expect(show("1,750K", "Max Donation")).toBe("1,75 Mio.")
    expect(show("938K", "Capacity")).toBe("938.000")
    // Kleines "m" ist eine Zeit, kein Betrag
    expect(show("2m", "Upgrade Time")).toBe("2 Min")
  })

  it("lässt Unbekanntes und leere Werte erkennbar", () => {
    expect(show("75% ▼")).toBe("75% ▼")
    expect(show("")).toBe("–")
  })

  it("nutzt die englischen Formate", () => {
    expect(localizeValue("90%", "Health", "en-US", en)).toBe("90%")
    expect(localizeValue("2d 6h", "Upgrade Time", "en-US", en)).toBe("2d 6h")
    expect(localizeValue("24M", "Upgrade Cost", "en-US", en)).toBe("24M")
  })
})
