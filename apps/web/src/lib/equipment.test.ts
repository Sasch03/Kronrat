import { describe, expect, it } from "vitest"

import {
  itemListTitle,
  listedTemplates,
  parseItem,
  parsePerkDetails,
  perkIcon,
  templateId,
} from "./equipment.ts"

const wikiUrl = "https://royal-revolt-2.fandom.com/wiki/"

// Datenvorlagen wie im Wiki (z. B. „Template:DataItem SerpentsFangs“)
const serpentsFangs = `{{ {{{1|ItemIcon}}}
|search              = Serpent's Fangs
|name                = Serpent's Fangs
|image               = Serpent'sFangs.png
|dataitem            = SerpentsFangs
|slot                = helmet
|rarity              = Uber
|rarityid            = 0
|itemset1            = Spell Power II
|itemset2            =
|tag1                = Festival
|tag2                =
|tag3                =
|colorset            =
|currency            =
|price               =
|top_perk_type       = general
|top_perk_subtype    =
|top_perk_name       = Leadership
|left_perk_type      = unit
|left_perk_subtype   = damage
|left_perk_name      = Knight
|right_perk_type     = spell
|right_perk_subtype  =
|right_perk_name     = Toxic Cloud
}}`

const anvilKicks = `{{ {{{1|ItemIcon}}}
|name                = Anvil Kicks (Pro)
|link                = Anvil Kicks
|slot                = helmet
|rarity              = Pro
|top_perk_type       =
|top_perk_name       =
|left_perk_type      = aura
|left_perk_name      = Fire
|right_perk_type     = resistance
|right_perk_name     = Ice
}}`

const heroHealth = `{{ {{{1|PerkDetails}}}
|page_link            = Health
|page_name            = Hero Health
|icon                 = Health
|item_level_required  = None
|description          = Increases the Hero's health.
|chance_symbol        = %
|chance_helmet        =
|chance_cape          =
|chance_armor         =28
|chance_pauldrons     =30
|chance_weapon        =
|chance_gauntlets     =
|chance_ring          =
|chance_belt          =
|chance_boots         =
}}`

const skullBoost = `{{ {{{1|PerkDetails}}}
|page_name            = Skull Boost
|icon                 = PerkSkullBonus
|item_level_required  = 80
|description          = Adds a bonus to Skulls gained in war battles.<br/><div style="font-size:11px;">This does not affect skulls found in the Chamber of Fortune.</div>
|chance_symbol        =
|chance_cape          =Yes
|chance_ring          =Yes
}}`

describe("Listen", () => {
  it("findet die Vorlagen einer Liste", () => {
    const list = `{{DataItem SerpentsFangs|{{{1|ItemIcon}}} }}
{{DataItem AnvilKicks Pro|{{{1|ItemIcon}}} }}
{{DataItem SerpentsFangs|{{{1|ItemIcon}}} }}`
    expect(listedTemplates(list, "DataItem")).toEqual([
      "Template:DataItem SerpentsFangs",
      "Template:DataItem AnvilKicks Pro",
    ])
  })

  it("baut Titel und ids aus den Namen", () => {
    expect(itemListTitle("pauldrons")).toBe("Template:List DataItemPauldrons")
    expect(templateId("Template:DataItem AnvilKicks Pro")).toBe(
      "anvil-kicks-pro"
    )
    expect(templateId("Template:PerkDetails ScreamAttackRate(Hero)")).toBe(
      "scream-attack-rate-hero"
    )
  })
})

describe("parseItem", () => {
  it("liest Name, Seltenheit, Set und Perks", () => {
    const item = parseItem(
      "Template:DataItem SerpentsFangs",
      serpentsFangs,
      "helmet",
      wikiUrl
    )
    expect(item).toEqual({
      id: "serpents-fangs",
      name: "Serpent's Fangs",
      slot: "helmet",
      rarity: "Uber",
      sets: ["Spell Power II"],
      tags: ["Festival"],
      url: wikiUrl + "Serpent's_Fangs",
      topPerk: { type: "general", subtype: "", name: "Leadership" },
      perks: [
        { type: "unit", subtype: "damage", name: "Knight" },
        { type: "spell", subtype: "", name: "Toxic Cloud" },
      ],
    })
  })

  it("nimmt den Platz aus der Liste und verlinkt die eigene Seite", () => {
    const item = parseItem(
      "Template:DataItem AnvilKicks Pro",
      anvilKicks,
      "boots",
      wikiUrl
    )
    expect(item?.slot).toBe("boots")
    expect(item?.url).toBe(wikiUrl + "Anvil_Kicks")
    expect(item?.topPerk).toBeNull()
    expect(item?.perks.map(perkIcon)).toEqual(["fire", "iceResistance"])
  })

  it("nimmt den Seitennamen, wenn der Name nur aus Symbolen besteht", () => {
    const mask = parseItem(
      "Template:DataItem HannibalMask Pro",
      "{{ {{{1|ItemIcon}}}\n|name = 🍴 (Pro)\n|link = Hannibal Mask (Pro)\n|rarity = Pro\n}}",
      "helmet",
      wikiUrl
    )
    expect(mask?.name).toBe("Hannibal Mask (Pro)")
    expect(mask?.alias).toBe("🍴 (Pro)")
    expect(mask?.url).toBe(wikiUrl + "Hannibal_Mask_(Pro)")
  })

  it("liefert null ohne Datenvorlage", () => {
    expect(parseItem("Template:Foo", "{{Foo}}", "ring", wikiUrl)).toBeNull()
  })
})

describe("parsePerkDetails", () => {
  it("liest Beschreibung und Chancen je Platz", () => {
    expect(
      parsePerkDetails("Template:PerkDetails HeroHealth", heroHealth)
    ).toEqual({
      id: "hero-health",
      name: "Hero Health",
      description: "Increases the Hero's health.",
      icon: "health",
      itemLevel: null,
      chances: [null, null, "28%", "30%", null, null, null, null, null],
    })
  })

  it("übernimmt Mindeststufe, „Yes“ und Zusatztext", () => {
    const perk = parsePerkDetails("Template:PerkDetails SkullBoost", skullBoost)
    expect(perk?.itemLevel).toBe(80)
    expect(perk?.icon).toBe("skull")
    expect(perk?.chances[1]).toBe("yes")
    expect(perk?.chances[0]).toBeNull()
    expect(perk?.description).toBe(
      "Adds a bonus to Skulls gained in war battles. This does not affect skulls found in the Chamber of Fortune."
    )
  })
})

describe("perkIcon", () => {
  it("wählt das Symbol nach der Art des Perks", () => {
    expect(perkIcon({ type: "unit", subtype: "health", name: "Ogre" })).toBe(
      "health"
    )
    expect(perkIcon({ type: "damage", subtype: "", name: "Piercing" })).toBe(
      "piercing"
    )
    expect(perkIcon({ type: "aura", subtype: "", name: "SonicBlast" })).toBe(
      "waves"
    )
    expect(
      perkIcon({ type: "weaponstrike", subtype: "", name: "LifeonHit" })
    ).toBe("healing")
  })
})
