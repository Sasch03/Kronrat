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
]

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

  const table = extractUpgradeTable(page.wikitext)
  if (!table || table.levels.length === 0) {
    console.warn(`✗ ${title}: keine Upgrade-Tabelle gefunden`)
    problems++
    continue
  }

  items.push({
    id: slug(title),
    name: title,
    category,
    url: wikiUrl + encodeURIComponent(title.replace(/ /g, "_")),
    lastEdited: page.timestamp,
    levels: table.levels,
  })

  // Für den Wiki-Reiter: Steckbrief (falls vorhanden) und volle Tabelle
  const box = parseInfobox(page.wikitext)
  const levelTable = extractLevelTable(page.wikitext)
  entries.push({
    id: slug(title),
    category,
    name: title,
    url: items[items.length - 1].url,
    lastEdited: page.timestamp,
    stats: box?.stats ?? [],
    resistances: box?.resistances ?? [],
    weaknesses: box?.weaknesses ?? [],
    perks: box?.perks ?? [],
    columns: levelTable?.columns ?? [],
    rows: levelTable?.rows ?? [],
  })

  const edited = page.timestamp?.slice(0, 10) ?? "unbekannt"
  console.log(
    `✓ ${title}: ${table.levels.length} Stufen, Stand ${edited}` +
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
  `\n${items.length} von ${pages.length} Seiten importiert → ${outputFile}` +
    (problems ? `\n${problems} Seiten mit Problemen, siehe oben.` : "")
)
