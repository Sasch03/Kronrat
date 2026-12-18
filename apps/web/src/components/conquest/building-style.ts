/**
 * Darstellung von Allianzen und Sonderfeldern auf der Karte. Die Farben sind
 * eigene, gut unterscheidbare Farben – nicht die Allianzfarben aus dem Spiel.
 */

import {
  BookOpen,
  FlaskConical,
  Gem,
  House,
  Pickaxe,
  type LucideIcon,
} from "lucide-react"

import type { AllianceSlot, FeatureId } from "@/lib/conquest/scenario"

export type AllianceStyle = { fill: string; text: string }

export const allianceStyles: Record<AllianceSlot, AllianceStyle> = {
  1: { fill: "#e5484d", text: "#ffffff" },
  2: { fill: "#2f6fe0", text: "#ffffff" },
  3: { fill: "#f2b705", text: "#1f2328" },
  4: { fill: "#c026d3", text: "#ffffff" },
}

export const featureIcons: Record<FeatureId, LucideIcon> = {
  "abandoned-mine": Pickaxe,
  "ancient-library": BookOpen,
  "remote-village": House,
  "pearl-mine": Gem,
  "magic-potion": FlaskConical,
}

/** Hintergrund der Sonderfeld-Symbole, auf jedem Gelände lesbar */
export const FEATURE_BADGE = "#1f2328"
/** Markierung für Türme, die laut Wiki dort nicht stehen können */
export const CONFLICT_COLOR = "#dc2626"
