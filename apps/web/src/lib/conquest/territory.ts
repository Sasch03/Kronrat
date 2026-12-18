/**
 * Allianzgebiete auf der Eroberungskarte.
 *
 * Regeln laut Royal Revolt 2 Wiki, Seite „Conquest Event“ (CC BY-SA):
 * - Das Gebiet einer Allianz sind alle Felder im Gebietsradius ihrer
 *   Wachtürme – unabhängig vom Gelände.
 * - Jedes beanspruchte Feld bringt die Punkte, die auf dem Feld stehen.
 * - Überschneiden sich gegnerische Gebiete, bekommt der Turm mit der höheren
 *   Stufe die Felder. Bei gleicher Stufe gewinnt im Spiel der Turm mit dem
 *   kürzesten Countdown. Den kennt der Simulator nicht, deshalb gelten
 *   solche Felder als umkämpft und zählen für keine Allianz.
 *
 * Türme an Stellen, an denen laut Wiki keiner stehen kann, zählen trotzdem
 * mit: Die Karte zeigt dafür schon eine Warnung, meist ist dann das Gelände
 * falsch abgemalt.
 */

import { formatHex, hexesInRange, parseHex, type Hex } from "./hex.ts"
import { isOnMap, mapTiles } from "./map.ts"
import {
  allianceSlots,
  type AllianceSlot,
  type Scenario,
  type TileSetup,
} from "./scenario.ts"
import { getTerrain } from "./terrain.ts"
import { getWatchtowerStats, type WatchtowerLevel } from "./watchtower.ts"

/** Wem ein Feld gehört; Felder ohne Eintrag gehören niemandem */
export type TileClaim =
  | {
      status: "claimed"
      alliance: AllianceSlot
      /** Stufe der Türme, die das Feld halten */
      level: WatchtowerLevel
      /** Diese Türme halten das Feld, in Kartenreihenfolge */
      towers: Hex[]
    }
  | {
      status: "contested"
      /** Gegnerische Allianzen mit gleich hohen Türmen, aufsteigend */
      alliances: AllianceSlot[]
      level: WatchtowerLevel
      towers: Hex[]
    }

export type AllianceTerritory = {
  /** Felder, die die Allianz sicher hält */
  tiles: number
  /** Summe der Feldpunkte laut Wiki */
  points: number
  /** Felder ohne bekannte Punkte: nicht abgemalt oder Sonderfeld */
  unknownPoints: number
}

export type Territory = {
  /** Schlüssel wie im Spiel, z. B. "AB12" */
  claims: Record<string, TileClaim>
  alliances: Record<AllianceSlot, AllianceTerritory>
  /** Umkämpfte Felder in Kartenreihenfolge */
  contested: Hex[]
}

/**
 * Punkte eines Felds laut Wiki. null, wenn sie unbekannt sind: Das Gelände
 * ist noch nicht abgemalt, oder es ist ein Sonderfeld – für die nennt das
 * Wiki keine Punkte.
 */
export function tilePoints(tile: TileSetup | undefined): number | null {
  if (!tile?.terrain || tile.feature) return null
  return getTerrain(tile.terrain).points
}

type Reach = {
  level: WatchtowerLevel
  towers: { alliance: AllianceSlot; hex: Hex }[]
}

export function computeTerritory(scenario: Scenario): Territory {
  const { layout, tiles } = scenario

  // Für jedes Feld nur die Türme der höchsten Stufe merken, die es erreichen
  const reach = new Map<string, Reach>()
  for (const [key, tile] of Object.entries(tiles)) {
    const tower = tile.watchtower
    const center = parseHex(key)
    if (!tower || !center || !isOnMap(layout, center)) continue
    const radius = getWatchtowerStats(tower.level).territory
    for (const hex of hexesInRange(center, radius)) {
      if (!isOnMap(layout, hex)) continue
      const tileKey = formatHex(hex)
      const entry = { alliance: tower.alliance, hex: center }
      const current = reach.get(tileKey)
      if (!current || tower.level > current.level) {
        reach.set(tileKey, { level: tower.level, towers: [entry] })
      } else if (tower.level === current.level) {
        current.towers.push(entry)
      }
    }
  }

  const territory: Territory = {
    claims: {},
    alliances: Object.fromEntries(
      allianceSlots.map((slot) => [
        slot,
        { tiles: 0, points: 0, unknownPoints: 0 },
      ])
    ) as Record<AllianceSlot, AllianceTerritory>,
    contested: [],
  }

  // In Kartenreihenfolge, damit Listen und Ergebnisse stabil bleiben
  for (const hex of mapTiles(layout)) {
    const key = formatHex(hex)
    const entry = reach.get(key)
    if (!entry) continue
    const towers = entry.towers.map((tower) => tower.hex).sort(byMapOrder)
    const alliances = [
      ...new Set(entry.towers.map((tower) => tower.alliance)),
    ].sort((a, b) => a - b)

    if (alliances.length > 1) {
      territory.claims[key] = {
        status: "contested",
        alliances,
        level: entry.level,
        towers,
      }
      territory.contested.push(hex)
      continue
    }

    const alliance = alliances[0]
    territory.claims[key] = {
      status: "claimed",
      alliance,
      level: entry.level,
      towers,
    }
    const sum = territory.alliances[alliance]
    const points = tilePoints(tiles[key])
    sum.tiles += 1
    if (points === null) sum.unknownPoints += 1
    else sum.points += points
  }

  return territory
}

/** Kurzform für Karte und Rahmen: Allianz, "contested" oder null */
export function claimOwner(
  claim: TileClaim | undefined
): AllianceSlot | "contested" | null {
  if (!claim) return null
  return claim.status === "claimed" ? claim.alliance : "contested"
}

function byMapOrder(a: Hex, b: Hex): number {
  return a.col - b.col || a.row - b.row
}
