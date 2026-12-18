/**
 * Geländearten der Eroberungskarte – Grundlage für Wegberechnung und
 * Turmplanung. Werte aus dem Royal Revolt 2 Wiki, Seite „Conquest Tiles“,
 * Reiter „Normal“ (Lizenz CC BY-SA):
 * https://royal-revolt-2.fandom.com/wiki/Conquest_Tiles
 *
 * Die Einheit der Bewegungskosten nennt das Wiki nicht.
 */

export type TerrainId =
  | "forest"
  | "green-hills"
  | "swamp"
  | "grassland"
  | "desert"
  | "mysterious-shrine"
  | "boneyard"
  | "rocky-hills"
  | "dragon-skull"
  | "mountains"
  | "water"

export type Terrain = {
  id: TerrainId
  /** Name im englischen Wiki */
  name: string
  /** Helden können das Feld betreten */
  passable: boolean
  /** Wachtürme dürfen hier gebaut werden */
  buildable: boolean
  attack: number | null
  defense: number | null
  movementCost: number | null
  points: number
}

export const terrains: readonly Terrain[] = [
  // Bebaubar
  terrain("forest", "Forest", 0.7, 1.3, 45, 1),
  terrain("green-hills", "Green Hills", 0.9, 1.1, 33, 1),
  terrain("swamp", "Swamp", 1.0, 1.0, 50, 1),
  terrain("grassland", "Grassland", 1.0, 0.8, 25, 1),
  terrain("desert", "Desert", 0.8, 0.5, 26, 1),
  // Begehbar, aber nicht bebaubar
  terrain("mysterious-shrine", "Mysterious Shrine", 0.7, 1.3, 45, 35, false),
  terrain("boneyard", "Boneyard", 1.0, 0.8, 20, 5, false),
  terrain("rocky-hills", "Rocky Hills", 0.7, 1.5, 38, 0, false),
  terrain("dragon-skull", "Dragon Skull", 0.8, 0.5, 26, 5, false),
  // Unpassierbar
  blocked("mountains", "Mountains"),
  blocked("water", "Water"),
]

export function getTerrain(id: TerrainId): Terrain {
  const found = terrains.find((t) => t.id === id)
  if (!found) throw new Error(`Unbekannte Geländeart: ${id}`)
  return found
}

export function isTerrainId(value: unknown): value is TerrainId {
  return terrains.some((t) => t.id === value)
}

function terrain(
  id: TerrainId,
  name: string,
  attack: number,
  defense: number,
  movementCost: number,
  points: number,
  buildable = true
): Terrain {
  return {
    id,
    name,
    passable: true,
    buildable,
    attack,
    defense,
    movementCost,
    points,
  }
}

function blocked(id: TerrainId, name: string): Terrain {
  return {
    id,
    name,
    passable: false,
    buildable: false,
    attack: null,
    defense: null,
    movementCost: null,
    points: 0,
  }
}
