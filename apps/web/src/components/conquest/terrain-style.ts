/**
 * Farben der Geländearten auf der Karte. Bewusst eigene, kartenähnliche
 * Farben (nicht die Spielgrafik) – in allen Stilen und Modi gleich, damit
 * eine Karte überall gleich aussieht.
 */

import type { TerrainId } from "@/lib/conquest/terrain"

export type TerrainStyle = {
  fill: string
  /** Schriftfarbe der Koordinate auf diesem Feld */
  text: string
}

const dark = "#1f2328"
const light = "#f8fafc"

export const terrainStyles: Record<TerrainId, TerrainStyle> = {
  grassland: { fill: "#9ccc5a", text: dark },
  "green-hills": { fill: "#c3cf7d", text: dark },
  forest: { fill: "#2e6b3f", text: light },
  swamp: { fill: "#5f8574", text: light },
  desert: { fill: "#e6c785", text: dark },
  "mysterious-shrine": { fill: "#8a68c8", text: light },
  boneyard: { fill: "#d8d0bd", text: dark },
  "rocky-hills": { fill: "#a39079", text: dark },
  "dragon-skull": { fill: "#c4774f", text: light },
  mountains: { fill: "#5d5f68", text: light },
  water: { fill: "#3d7cc2", text: light },
}

/** Rand zwischen gefärbten Feldern – in jeder Farbe gut sichtbar */
export const TERRAIN_STROKE = "rgba(0, 0, 0, 0.28)"
