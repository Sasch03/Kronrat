/**
 * Wachtürme und Sonderfelder des Eroberungsevents.
 *
 * Quelle: Royal Revolt 2 Wiki, Seiten „Watchtower“ und „Conquest Event“
 * (CC BY-SA). Bauen kann man auf allen Feldern außer Sonderfeldern, Bergen,
 * Wasser und felsigem Untergrund – also nur auf bebaubarem Gelände.
 */

import { getTerrain } from "./terrain.ts"

export const watchtowerLevels = [1, 2, 3, 4] as const
export type WatchtowerLevel = (typeof watchtowerLevels)[number]

export type WatchtowerStats = {
  level: WatchtowerLevel
  /** Verteidigungsfaktor des Turms */
  defense: number
  /** Sichtweite in Feldern */
  vision: number
  /** Gebietsgröße: Felder Abstand um den Turm */
  territory: number
  /** Felder, die das Gebiet abdeckt (Turmfeld mitgezählt) */
  tilesCovered: number
  maxTroops: number
}

const stats: Record<WatchtowerLevel, WatchtowerStats> = {
  1: {
    level: 1,
    defense: 1.2,
    vision: 4,
    territory: 1,
    tilesCovered: 7,
    maxTroops: 125,
  },
  2: {
    level: 2,
    defense: 1.5,
    vision: 4,
    territory: 2,
    tilesCovered: 19,
    maxTroops: 250,
  },
  3: {
    level: 3,
    defense: 2.0,
    vision: 5,
    territory: 3,
    tilesCovered: 37,
    maxTroops: 750,
  },
  4: {
    level: 4,
    defense: 2.5,
    vision: 6,
    territory: 4,
    tilesCovered: 61,
    maxTroops: 1000,
  },
}

export function getWatchtowerStats(level: WatchtowerLevel): WatchtowerStats {
  return stats[level]
}

export function isWatchtowerLevel(value: unknown): value is WatchtowerLevel {
  return watchtowerLevels.includes(value as WatchtowerLevel)
}

/**
 * Sonderfelder, die Rohstoffe bringen. Laut Wiki sind sie nicht bebaubar;
 * Punkte und Bewegungskosten nennt das Wiki für sie nicht.
 */
export const featureIds = [
  "abandoned-mine",
  "ancient-library",
  "remote-village",
  "pearl-mine",
  "magic-potion",
] as const

export type FeatureId = (typeof featureIds)[number]

export function isFeatureId(value: unknown): value is FeatureId {
  return featureIds.includes(value as FeatureId)
}

/** Warum auf einem Feld laut Wiki kein Wachturm stehen kann */
export type BuildConflict = "terrain" | "feature"

/**
 * Prüft, ob ein Wachturm auf dem Feld stehen darf. Ohne bekanntes Gelände
 * gibt es keinen Einwand – die Karte ist dann einfach noch nicht abgemalt.
 */
export function buildConflict(tile: {
  terrain?: Parameters<typeof getTerrain>[0]
  feature?: FeatureId
}): BuildConflict | null {
  if (tile.feature) return "feature"
  if (tile.terrain && !getTerrain(tile.terrain).buildable) return "terrain"
  return null
}
