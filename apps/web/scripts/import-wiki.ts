/**
 * Importiert Upgrade-Tabellen aus einer Export-Datei des Royal Revolt 2 Wikis.
 *
 *   npm run wiki:pages   – zeigt die Seitenliste für Special:Export
 *   npm run wiki:import  – liest data/wiki-export.xml und schreibt
 *                          src/data/upgrades.json und src/data/wiki.json
 *
 * Anleitung: README.md, Abschnitt „Spieldaten aktualisieren“.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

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

if (process.argv.includes("--pages")) {
  console.log(pages.map((p) => p.title).join("\n"))
  process.exit(0)
}

if (!existsSync(exportFile)) {
  console.error(
    `Keine Export-Datei gefunden: ${exportFile}\n` +
      "Lade sie zuerst über Special:Export herunter (siehe README.md)."
  )
  process.exit(1)
}

const exported = new Map(
  parseExport(readFileSync(exportFile, "utf8")).map((p) => [p.title, p])
)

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
console.log(
  `\n${items.length} von ${pages.length} Seiten mit Upgrade-Kosten → ${outputFile}` +
    (problems ? `\n${problems} Seiten mit Problemen, siehe oben.` : "")
)
