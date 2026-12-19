/**
 * Importiert Upgrade-Tabellen aus einer Export-Datei des Royal Revolt 2 Wikis.
 *
 *   npm run wiki:pages   – zeigt die Seitenliste für Special:Export
 *   npm run wiki:import  – liest data/wiki-export.xml und schreibt
 *                          src/data/upgrades.json, src/data/wiki.json,
 *                          src/data/runes.json und src/data/equipment.json
 *
 * Anleitung: README.md, Abschnitt „Spieldaten aktualisieren“.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import {
  equipmentSlots,
  itemListTitle,
  listedTemplates,
  parseItem,
  parsePerkDetails,
  perkListTitle,
  type EquipmentData,
  type EquipmentItem,
  type PerkDetails,
} from "../src/lib/equipment.ts"
import {
  extractRuneCosts,
  parseRune,
  type Rune,
  type RuneData,
} from "../src/lib/runes.ts"
import type { WikiData, WikiEntry } from "../src/lib/towers.ts"
import type {
  UpgradeCategory,
  UpgradeData,
  UpgradeItem,
} from "../src/lib/upgrades.ts"
import {
  extractLevelTable,
  extractLevelTables,
  extractUpgradeTable,
  parseExport,
  parseInfobox,
} from "../src/lib/wiki.ts"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const exportFile = join(root, "data", "wiki-export.xml")
const outputFile = join(root, "src", "data", "upgrades.json")
const wikiFile = join(root, "src", "data", "wiki.json")
const runesFile = join(root, "src", "data", "runes.json")
const equipmentFile = join(root, "src", "data", "equipment.json")

const wikiUrl = "https://royal-revolt-2.fandom.com/wiki/"

/** Seiten, die importiert werden – Titel genau wie im Wiki */
const pages: { title: string; category: UpgradeCategory }[] = [
  ...[
    "Arrow Tower",
    "Basilisk Tower",
    "Bomb Tower",
    "Corrosion Tower",
    "Firebolt Tower",
    "Frost Tower",
    "Gargoyle Tower",
    "Heal Tower",
    "Lightning Tower",
    "Skull Tower",
    "Snake Tower",
  ].map((title) => ({ title, category: "tower" as const })),
  ...[
    "Throne Room",
    "Treasure Chamber",
    "Farms",
    "Taverns",
    "Silo",
    "Troop Academy",
    "Wizard's Tower",
    "Inventor's Workshop",
    "Blacksmith",
    "Castle Gate",
    "Alliance Tower",
    "Castle Guard",
  ].map((title) => ({ title, category: "building" as const })),
  // Truppen laut „List of Units“ (ohne Ninja- und Event-Truppen)
  ...[
    "Knight",
    "Archer",
    "Paladin",
    "Ogre",
    "Froster",
    "Gargoyle",
    "Cannon",
    "Pyromancer",
    "Mummy",
    "Arblaster",
    "Werewolf",
    "Mortar",
    "Monk",
    "Necromancer",
    "Viking",
    "Cultist",
  ].map((title) => ({ title, category: "troop" as const })),
  // Zauber laut „Category:Spells“
  ...[
    "Ball Lightning",
    "Black Magic",
    "Bladestorm",
    "Blizzard",
    "Earthquake",
    "Firestorm",
    "Hammerstrike",
    "Heal",
    "Pal Flute",
    "Shield",
    "Sonic Blast",
    "Stun",
    "Swordrain",
    "Toxic Cloud",
  ].map((title) => ({ title, category: "spell" as const })),
  // Schriftrollen laut „Category:Scrolls“
  ...[
    "Apocalypse",
    "Armageddon",
    "Battlecry",
    "Blessing",
    "Portal",
    "Summoning",
    "Time Warp",
  ].map((title) => ({ title, category: "scroll" as const })),
]

/** Seite mit den Kosten der Runen */
const runesPage = "Runes"

/**
 * Datenvorlagen der Runen, je Gruppe in der Reihenfolge der Listen
 * „Template:List DataRuneUnits“ usw. auf der Seite „Runes“
 */
const runeTemplates = [
  ...["Damage", "Speed", "AttackRate", "Range", "Health"].map(
    (n) => `Unit${n}`
  ),
  ...[
    "Knight",
    "Werewolf",
    "Mortar",
    "Pyromancer",
    "Ogre",
    "Archer",
    "Cultist",
    "Viking",
    "Mummy",
  ].map((n) => `Unit${n}`),
  ...[
    "Cooldown",
    "Power",
    "Hammerstrike",
    "BlackMagic",
    "SonicBlast",
    "Earthquake",
  ].map((n) => `Spell${n}`),
  ...[
    "Power",
    "Health",
    "ArrowTower",
    "BombTower",
    "FireboltTower",
    "SkullTower",
    "Barricade",
    "Blockade",
    "FrostTower",
  ].map((n) => `Obstacle${n}`),
  ...[
    "Health",
    "IncreasedHealth",
    "Leadership",
    "IncreasedLeadership",
    "NormalDamage",
    "IncreasedNormalDamage",
    "FireResistance",
    "PoisonResistance",
    "IceResistance",
    "BluntResistance",
    "Helmet",
    "Armor",
    "Gloves",
  ].map((n) => `Item${n}`),
].map((name) => `Template:DataRune ${name}`)

/**
 * Ohne Upgrade-Kosten erscheinen diese nur im Wiki: Schriftrollen steigen
 * mit der Heldenstufe auf, Dungeon-Monster wie der Oger über den Dungeon.
 */
const wikiOnlyAllowed = new Set<UpgradeCategory>(["troop", "spell", "scroll"])

function slug(title: string): string {
  return title
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Seiten der Ausrüstung: Übersicht, Perks und die Listen je Platz */
const itemsPage = "List of Items"
const perksPage = "List of Items Perks"
const equipmentLists = [...equipmentSlots.map(itemListTitle), perkListTitle]

const exported = new Map(
  existsSync(exportFile)
    ? parseExport(readFileSync(exportFile, "utf8")).map((p) => [p.title, p])
    : []
)

/**
 * Vorlagen der Gegenstände und Perks laut den Listen in der Export-Datei.
 * Neue Gegenstände erscheinen in der Seitenliste daher erst, nachdem die
 * Listen einmal exportiert wurden (siehe README.md).
 */
const listedItems = equipmentSlots.flatMap((slot) =>
  listedTemplates(
    exported.get(itemListTitle(slot))?.wikitext ?? "",
    "DataItem"
  ).map((title) => ({ title, slot }))
)
const listedPerks = listedTemplates(
  exported.get(perkListTitle)?.wikitext ?? "",
  "PerkDetails"
)

if (process.argv.includes("--pages")) {
  console.log(
    [
      ...pages.map((p) => p.title),
      runesPage,
      ...runeTemplates,
      itemsPage,
      perksPage,
      ...equipmentLists,
      ...new Set(listedItems.map((item) => item.title)),
      ...listedPerks,
    ].join("\n")
  )
  process.exit(0)
}

if (exported.size === 0) {
  console.error(
    `Keine Export-Datei gefunden: ${exportFile}\n` +
      "Lade sie zuerst über Special:Export herunter (siehe README.md)."
  )
  process.exit(1)
}

const items: UpgradeItem[] = []
const entries: WikiEntry[] = []
let problems = 0

for (const { title, category } of pages) {
  const page = exported.get(title)
  if (!page) {
    console.warn(`✗ ${title}: fehlt in der Export-Datei`)
    problems++
    continue
  }

  const url = wikiUrl + encodeURIComponent(title.replace(/ /g, "_"))
  const edited = page.timestamp?.slice(0, 10) ?? "unbekannt"
  const table = extractUpgradeTable(page.wikitext)
  const hasCosts = table !== null && table.levels.length > 0

  // Für den Wiki-Reiter: Steckbrief (falls vorhanden) und volle Tabelle
  const box = parseInfobox(page.wikitext)
  const levelTable = extractLevelTable(page.wikitext)
  // Tabellen in Reitern, z. B. Angriff und Verteidigung bei Truppen
  const tabs = extractLevelTables(page.wikitext).filter(
    (t): t is typeof t & { label: string } => t.label !== null
  )
  const main = tabs.length > 1 ? tabs[0] : levelTable

  if (!hasCosts && !(wikiOnlyAllowed.has(category) && (main || box))) {
    console.warn(`✗ ${title}: keine Upgrade-Tabelle gefunden`)
    problems++
    continue
  }

  if (hasCosts) {
    items.push({
      id: slug(title),
      name: title,
      category,
      url,
      lastEdited: page.timestamp,
      levels: table.levels,
    })
  }

  entries.push({
    id: slug(title),
    category,
    name: title,
    url,
    lastEdited: page.timestamp,
    stats: box?.stats ?? [],
    resistances: box?.resistances ?? [],
    weaknesses: box?.weaknesses ?? [],
    perks: box?.perks ?? [],
    columns: main?.columns ?? [],
    rows: main?.rows ?? [],
    ...(tabs.length > 1 && {
      variants: tabs.map(({ label, columns, rows }) => ({
        label,
        columns,
        rows,
      })),
    }),
  })

  if (!hasCosts) {
    console.log(
      `✓ ${title}: nur Wiki (keine Upgrade-Kosten), ` +
        `${main?.rows.length ?? 0} Stufen, Stand ${edited}`
    )
    continue
  }

  console.log(
    `✓ ${title}: ${table.levels.length} Stufen, Stand ${edited}` +
      (tabs.length > 1 ? `, ${tabs.length} Reiter` : "") +
      (table.warnings.length ? `, ${table.warnings.length} Hinweise` : "")
  )
  for (const warning of table.warnings) console.log(`    · ${warning}`)
}

const data: UpgradeData = {
  source: {
    name: "Royal Revolt 2 Wiki (Fandom)",
    url: wikiUrl + "Royal_Revolt_2_Wiki",
    license: "CC BY-SA",
    licenseUrl: "https://www.fandom.com/licensing",
  },
  importedAt: new Date().toISOString(),
  items,
}

writeFileSync(outputFile, JSON.stringify(data, null, 2) + "\n")

const wikiData: WikiData = { importedAt: data.importedAt, entries }
writeFileSync(wikiFile, JSON.stringify(wikiData, null, 2) + "\n")
console.log(`${entries.length} Einträge für den Wiki-Reiter → ${wikiFile}`)

// Runen: eine Datenvorlage je Rune, Kosten auf der Seite „Runes“
const runes: Rune[] = []
let missingRunes = 0
for (const title of runeTemplates) {
  const page = exported.get(title)
  const rune = page ? parseRune(title, page.wikitext) : null
  if (rune) runes.push(rune)
  else if (page) console.warn(`✗ ${title}: keine Runen-Vorlage gefunden`)
  else missingRunes++
  if (page && !rune) problems++
}
if (missingRunes > 0) {
  console.warn(
    `✗ ${missingRunes} Runen fehlen in der Export-Datei` +
      " (Seitenliste mit npm run wiki:pages neu kopieren)"
  )
  problems++
}

const costsPage = exported.get(runesPage)
if (!costsPage) {
  console.warn(`✗ ${runesPage}: fehlt in der Export-Datei`)
  problems++
}
const runeData: RuneData = {
  importedAt: data.importedAt,
  url: wikiUrl + runesPage,
  lastEdited: costsPage?.timestamp ?? null,
  runes,
  costs: costsPage
    ? extractRuneCosts(costsPage.wikitext)
    : { required: [], upgrade: [], apply: [] },
}
writeFileSync(runesFile, JSON.stringify(runeData, null, 2) + "\n")
const costTables = Object.values(runeData.costs).flat().length
console.log(
  `${runes.length} Runen und ${costTables} Kostentabellen → ${runesFile}`
)

// Ausrüstung: eine Datenvorlage je Gegenstand und je Perk
const missingLists = equipmentLists.filter((title) => !exported.has(title))
for (const title of missingLists) {
  console.warn(`✗ ${title}: fehlt in der Export-Datei`)
  problems++
}

const equipmentItems: EquipmentItem[] = []
let missingItems = 0
for (const { title, slot } of listedItems) {
  const page = exported.get(title)
  if (!page) {
    missingItems++
    continue
  }
  const item = parseItem(title, page.wikitext, slot, wikiUrl)
  if (item) equipmentItems.push(item)
  else {
    console.warn(`✗ ${title}: keine Gegenstands-Vorlage gefunden`)
    problems++
  }
}

const perkDetails: PerkDetails[] = []
for (const title of listedPerks) {
  const page = exported.get(title)
  const perk = page ? parsePerkDetails(title, page.wikitext) : null
  if (perk) perkDetails.push(perk)
  else if (page) {
    console.warn(`✗ ${title}: keine Perk-Vorlage gefunden`)
    problems++
  } else missingItems++
}

if (missingItems > 0) {
  console.warn(
    `✗ ${missingItems} Gegenstände und Perks fehlen in der Export-Datei` +
      " (Seitenliste mit npm run wiki:pages neu kopieren und erneut exportieren)"
  )
  problems++
}

const equipmentData: EquipmentData = {
  importedAt: data.importedAt,
  itemsUrl: wikiUrl + itemsPage.replace(/ /g, "_"),
  itemsLastEdited: exported.get(itemsPage)?.timestamp ?? null,
  perksUrl: wikiUrl + perksPage.replace(/ /g, "_"),
  perksLastEdited: exported.get(perksPage)?.timestamp ?? null,
  items: equipmentItems,
  perks: perkDetails,
}
writeFileSync(equipmentFile, JSON.stringify(equipmentData, null, 2) + "\n")
console.log(
  `${equipmentItems.length} Gegenstände und ${perkDetails.length} Perks → ${equipmentFile}`
)
console.log(
  `\n${items.length} von ${pages.length} Seiten mit Upgrade-Kosten → ${outputFile}` +
    (problems ? `\n${problems} Seiten mit Problemen, siehe oben.` : "")
)
