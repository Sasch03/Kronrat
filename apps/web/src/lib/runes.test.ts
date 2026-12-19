import { describe, expect, it } from "vitest"

import { extractRuneCosts, parseRune, runeId } from "./runes.ts"

// Datenvorlagen wie im Wiki (z. B. „Template:DataRune UnitKnight“)
const knight = `{{ {{{1|RuneTable}}}
|type         = Units
|name         = Knight: Fearless
|value_label  = Resistance
|description  = Knights have increased fire resistance.
|value_icon   = FireDamage
|value_sign   = +
|value_symbol = %
|value_level1 = 5.00
|value_level2 = 10.00
|value_level3 = 15.00
|value_level4 = 20.00
|value_level5 = 25.00
|value_level6 = 32.50
|value_max    = 40.00*
|unique       = 1
|unique_description = Knights have a chance to cause fear on hit.\t
|unique_icon   = IconFear
|unique_symbol = %
|unique_value1 = 15.00
|unique_value2 = 35.00
}}`

const pyromancer = `{{ {{{1|RuneTable}}}
|type         = Units
|name         = Pyromancer: Inferno
|value_label  = Reduced damage per bounce
|description  = The Pyromancer's fireball now bounces <span class="TextGreen">n</span> times. Each additional bounce deals ''-<amount>%'' reduced damage.
|value_icon   = FireDamage
|value_sign   = -
|value_symbol = %
|value_level1 = 80.00
|value_level2 = 50.00
|value_level3 = 33.00
|value_level4 = 25.00
|value_level5 = 20.00
|value_level6 = 16.00
|value_max    = 14.00
|extra_level1 = 1 Bounce
|extra_level2 = 2 Bounces
|extra_level3 = 3 Bounces
|extra_level4 = 4 Bounces
|extra_level5 = 5 Bounces
|extra_level6 = 6 Bounces
}}`

const cultist = `{{ {{{1|RuneTable}}}
|type         = Units
|name         = Cultist: Dragon Queen
|value_label  = Area of Effect
|description  = The Cultist's attacks haven increased area of effect.
|value_icon   = IconEvilEye
|value_sign   = +
|value_symbol = %
|value_level1 = 5.00
|value_level2 = 15.00
|value_level3 = 25.00
|value_level4 = 35.00
|value_level5 = 45.00
|value_level6 = 60.00
|value_max    = 80.00
|unique       = 1
|unique_description = A Dragon is summoned, whenever a target marked with Evil Eyes dies.
|unique_icon   = IconDragonPowerCultist
|unique_symbol =
|unique_value1 = 1
|unique_value2 = 2<br/>Dragon Dash:<br/>{{PiercingDamage}} <b>1,100</b>
}}`

const fireResistance = `{{ {{{1|RuneTable}}}
|type         = Items
|name         = Fire Resistance
|value_label  = Fire Resistance
|description  = Fire Resistance reduces the amount of fire damage you receive.
|value_icon   = FireResistance
|value_sign   = +
|value_symbol =
|value_level1 = 500
|value_level2 = 1,000
|value_level3 = 2,000
|value_level4 = 3,000
|value_level5 = 4,000
|value_level6 = 5,000
|value_max    = 6,500
}}`

describe("runeId", () => {
  it("macht aus dem Vorlagennamen eine id", () => {
    expect(runeId("Template:DataRune UnitAttackRate")).toBe("unit-attack-rate")
    expect(runeId("Template:DataRune ObstacleArrowTower")).toBe(
      "obstacle-arrow-tower"
    )
  })
})

describe("parseRune", () => {
  it("liest Name, Wert und Stufen einer einzigartigen Rune", () => {
    const rune = parseRune("Template:DataRune UnitKnight", knight)
    expect(rune).toMatchObject({
      id: "unit-knight",
      type: "units",
      name: "Knight: Fearless",
      description: "Knights have increased fire resistance.",
      label: "Resistance",
      icon: "fire",
      // Nullen hinter dem Komma fallen weg, Fußnoten-Sterne auch
      values: ["+5%", "+10%", "+15%", "+20%", "+25%", "+32.5%", "+40%"],
      unique: {
        description: "Knights have a chance to cause fear on hit.",
        icon: "fear",
        from: "15%",
        to: "35%",
      },
    })
    expect(rune?.extras).toBeUndefined()
  })

  it("übernimmt Zusätze je Stufe und entfernt HTML und Platzhalter", () => {
    const rune = parseRune("Template:DataRune UnitPyromancer", pyromancer)
    expect(rune?.values[0]).toBe("-80%")
    expect(rune?.extras).toEqual([
      "1 Bounce",
      "2 Bounces",
      "3 Bounces",
      "4 Bounces",
      "5 Bounces",
      "6 Bounces",
    ])
    expect(rune?.description).toBe(
      "The Pyromancer's fireball now bounces n times. Each additional bounce deals -x% reduced damage."
    )
    expect(rune?.unique).toBeUndefined()
  })

  it("trennt eine weitere Angabe vom zweiten Wert des Effekts", () => {
    const rune = parseRune("Template:DataRune UnitCultist", cultist)
    expect(rune?.icon).toBe("evilEye")
    expect(rune?.unique).toEqual({
      description:
        "A Dragon is summoned, whenever a target marked with Evil Eyes dies.",
      icon: "summon",
      from: "1",
      to: "2",
      note: { label: "Dragon Dash", value: "1,100" },
    })
  })

  it("behält Tausendertrenner ohne Einheit", () => {
    const rune = parseRune(
      "Template:DataRune ItemFireResistance",
      fireResistance
    )
    expect(rune?.type).toBe("items")
    expect(rune?.icon).toBe("fireResistance")
    expect(rune?.values).toEqual([
      "+500",
      "+1,000",
      "+2,000",
      "+3,000",
      "+4,000",
      "+5,000",
      "+6,500",
    ])
  })

  it("liefert null für Seiten ohne Runen-Vorlage", () => {
    expect(parseRune("Template:Foo", "{{Infobox|name=x}}")).toBeNull()
  })
})

// Aufbau wie auf der Wiki-Seite „Runes“, Tabellen gekürzt
const runesPage = `==Rune Slot==
{| class="tablegeneral"
! scope="col"|Related to
! scope="col"|Gems
|-
|Items
|{{Gems}} 200
|}

==Runes Level 1 Required per rune level==
{| class="tablegeneral"
|-
! scope="col"|Rune Level
! scope="col"|Runes Level 1 Required
|-
|Level 1
|{{Rune}} 1
|-
|Level 2
|{{Rune}} 5
|-
|Level 6
|{{Rune}} 3,125
|}

==Pearls Required from one level to the next==
<tabber>
|-|Item / Obstacle=
{| class="tablegeneral"
|-
! scope="col" |Level
! scope="col" |Runes Required
! scope="col" |Pearls Required for 1 Rune
! scope="col" |For 5 Runes
|-
!2
|{{Rune}} 5
|{{Pearls}} 75
|{{Pearls}} 375
|-
!6
|{{Rune}} 1
|{{Pearls}} 20,000
| class="BGEmpty" |
|}
|-|Spell / Unit=
{| class="tablegeneral"
|-
! scope="col" |Level
! scope="col" |Runes Required
! scope="col" |Pearls Required for 1 Rune
! scope="col" |For 5 Runes
|-
!2
|{{Rune}} 5
|{{Pearls}} 125
|{{Pearls}} 625
|}
</tabber>
== Total Pearls Required cumulatively ==
{| class="tablegeneral"
! scope="col"|Level
! scope="col"|Total Pearl cost
|-
!1
|{{Pearls}} 46,875
|}
==Pearls Cost to apply Runes==
<tabber>
|-|Items=
{| class="tablegeneral"
|-
! scope="col" |Level
! scope="col" |Pearls Cost
! scope="col" class="Gold"|Unique Rune<br />Pearls Cost
|-
!1
|{{Pearls}} 50
| class="Gold"|{{Pearls}} 50
|}
</tabber>
==Runes List==
{{List DataRuneUnits}}`

describe("extractRuneCosts", () => {
  const costs = extractRuneCosts(runesPage)

  it("liest die nötigen Runen je Stufe", () => {
    expect(costs.required).toEqual([
      {
        label: null,
        columns: ["Rune Level", "Runes Level 1 Required"],
        rows: [
          ["1", "1"],
          ["2", "5"],
          ["6", "3,125"],
        ],
      },
    ])
  })

  it("liest die Perlen fürs Aufwerten je Reiter", () => {
    expect(costs.upgrade.map((table) => table.label)).toEqual([
      "Item / Obstacle",
      "Spell / Unit",
    ])
    expect(costs.upgrade[0].rows).toEqual([
      ["2", "5", "{pearls} 75", "{pearls} 375"],
      ["6", "1", "{pearls} 20,000", ""],
    ])
  })

  it("liest nur den eigenen Abschnitt", () => {
    expect(costs.apply).toEqual([
      {
        label: "Items",
        columns: ["Level", "Pearls Cost", "Unique Rune Pearls Cost"],
        rows: [["1", "{pearls} 50", "{pearls} 50"]],
      },
    ])
  })
})
