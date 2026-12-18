/**
 * Datenmodell des Nachschlagewerks („Wiki“-Reiter) für Türme, Gebäude,
 * Truppen, Zauber und Schriftrollen und Hilfen zur Anzeige.
 */

import {
  formatDuration,
  type DurationUnits,
  type UpgradeCategory,
} from "./upgrades.ts"
import { parseAmount, parseDuration } from "./wiki.ts"

/** Ein Wert aus der Infobox, z. B. { key: "range", value: "6.375" } */
export type TowerStat = { key: string; value: string }

/** Wert mit Art, z. B. Resistenz { type: "poison", value: "90%" } */
export type TypedValue = { type: string; value: string }

/** Eine von mehreren Stufentabellen, z. B. Angriff oder Verteidigung */
export type LevelVariant = {
  /** Name des Reiters im Wiki, z. B. "Defensive Knight" */
  label: string
  columns: string[]
  rows: string[][]
}

export type WikiEntry = {
  id: string
  category: UpgradeCategory
  /** Name wie im Wiki (englisch) */
  name: string
  url: string
  lastEdited: string | null
  stats: TowerStat[]
  resistances: TypedValue[]
  weaknesses: TypedValue[]
  perks: TypedValue[]
  /** Spaltenüberschriften der Stufentabelle wie im Wiki */
  columns: string[]
  /** Eine Zeile je Stufe, Werte als Text wie im Wiki */
  rows: string[][]
  /**
   * Mehrere Stufentabellen in Reitern, z. B. bei Truppen für Angriff und
   * Verteidigung. columns/rows enthalten dann die erste davon.
   */
  variants?: LevelVariant[]
}

export type WikiData = {
  importedAt: string | null
  entries: WikiEntry[]
}

/** Spaltenname vereinheitlicht: "Upgrade cost" → "upgradecost" */
export function columnKey(column: string): string {
  return column.replace(/[^a-z]/gi, "").toLowerCase()
}

/**
 * Zeigt einen Tabellenwert im Format der Sprache:
 * "2,000" → "2.000" (de), "2.5K" → "2.500" bzw. "2,5 Mio.", "2d 6h" → "2 T 6 Std".
 * Unbekannte Formate bleiben, wie sie im Wiki stehen.
 */
export function localizeValue(
  value: string,
  column: string,
  locale: string,
  duration: { units: DurationUnits; separator: string }
): string {
  const key = columnKey(column)
  // Ein Stern am Ende verweist im Wiki auf eine Fußnote, z. B. "16h*";
  // die Fußnote selbst übernimmt der Import nicht
  const text = value.trim().replace(/\*+$/, "").trim()
  if (!text) return "–"

  // Beträge mit Kürzel ("2.5K", "18M") und alle Upgrade-Kosten
  // Großbuchstaben: Beträge; kleine Buchstaben wie "2m" sind Zeiten
  if (key === "upgradecost" || /^[\d,.]+\s*[KMB]$/.test(text)) {
    const amount = parseAmount(text)
    if (amount === null) return text
    return new Intl.NumberFormat(
      locale,
      amount >= 100_000
        ? { notation: "compact", maximumFractionDigits: 2 }
        : undefined
    ).format(amount)
  }

  // Dauer wie "2d 6h" – nicht bei Kommazahlen wie "1.2s", die würden gerundet
  if (/^(\d+\s*[wdhms]\s*)+$/i.test(text)) {
    const seconds = parseDuration(text)
    if (seconds !== null) {
      return formatDuration(seconds, duration.units, duration.separator)
    }
  }

  // Sekunden mit Nachkommastelle, z. B. "1.2s" → "1,2 Sek"
  const decimalSeconds = text.match(/^(\d+\.\d+)\s*s$/i)
  if (decimalSeconds) {
    const formatted = new Intl.NumberFormat(locale).format(
      Number(decimalSeconds[1])
    )
    return `${formatted}${duration.separator}${duration.units.s}`
  }

  // Reine Zahl mit englischen Trennern, ggf. mit % dahinter
  const number = text.match(/^([+-]?)([\d,]+(?:\.(\d+))?)(%?)$/)
  if (number) {
    const [, sign, digits, decimals, percent] = number
    const value = Number(digits.replace(/,/g, ""))
    const fraction = decimals?.length ?? 0
    const formatted = new Intl.NumberFormat(locale, {
      style: percent ? "percent" : "decimal",
      minimumFractionDigits: fraction,
      maximumFractionDigits: fraction,
    }).format(percent ? value / 100 : value)
    return sign + formatted
  }

  return text
}
