/**
 * Datenmodell und Rechenlogik des Upgrade-Rechners – ohne Oberfläche,
 * damit sie sich einfach testen lässt.
 */

export type Currency = "gold" | "pearls" | "gems" | "unknown"

export type UpgradeCategory =
  "tower" | "building" | "troop" | "spell" | "scroll"

export type UpgradeLevel = {
  level: number
  /** Kosten, um diese Stufe zu erreichen; null = im Wiki unbekannt */
  cost: number | null
  currency: Currency | null
  /** Bauzeit in Sekunden; null = im Wiki unbekannt */
  seconds: number | null
}

export type UpgradeItem = {
  id: string
  /** Name wie im Wiki (englisch) */
  name: string
  category: UpgradeCategory
  /** Adresse der Wiki-Seite */
  url: string
  /** Letzte Bearbeitung der Wiki-Seite, ISO-Format */
  lastEdited: string | null
  levels: UpgradeLevel[]
}

export type UpgradeData = {
  source: {
    name: string
    url: string
    license: string
    licenseUrl: string
  }
  /** Zeitpunkt des Imports, ISO-Format; null = noch nie importiert */
  importedAt: string | null
  items: UpgradeItem[]
}

export type UpgradeResult = {
  /** Die Stufen, die zwischen „von“ und „bis“ gebaut werden */
  steps: UpgradeLevel[]
  /** Summe je Währung, nur bekannte Werte */
  costs: Partial<Record<Currency, number>>
  /** Gesamte Bauzeit in Sekunden, nur bekannte Werte */
  seconds: number
  /** Stufen ohne Kostenangabe */
  missingCost: number[]
  /** Stufen ohne Zeitangabe */
  missingTime: number[]
  /** Stufen, die in der Tabelle ganz fehlen */
  missingLevels: number[]
}

export function maxLevel(item: UpgradeItem): number {
  return Math.max(0, ...item.levels.map((l) => l.level))
}

/**
 * Kosten und Zeit von Stufe `from` bis `to`.
 * Wie im Wiki gilt: Die Zeile „Level N“ nennt den Preis, um Stufe N zu
 * erreichen. Von 3 auf 5 kosten also die Zeilen 4 und 5.
 */
export function calculateUpgrade(
  item: UpgradeItem,
  from: number,
  to: number
): UpgradeResult {
  const result: UpgradeResult = {
    steps: [],
    costs: {},
    seconds: 0,
    missingCost: [],
    missingTime: [],
    missingLevels: [],
  }

  for (let level = from + 1; level <= to; level++) {
    const step = item.levels.find((l) => l.level === level)
    if (!step) {
      result.missingLevels.push(level)
      continue
    }

    result.steps.push(step)

    if (step.cost === null) {
      result.missingCost.push(level)
    } else if (step.cost > 0) {
      const currency = step.currency ?? "unknown"
      result.costs[currency] = (result.costs[currency] ?? 0) + step.cost
    }

    if (step.seconds === null) {
      result.missingTime.push(level)
    } else {
      result.seconds += step.seconds
    }
  }

  return result
}

/** Ist das Ergebnis vollständig, also ohne fehlende Werte? */
export function isComplete(result: UpgradeResult): boolean {
  return (
    result.missingCost.length === 0 &&
    result.missingTime.length === 0 &&
    result.missingLevels.length === 0
  )
}

/* ------------------------------------------------------------------ */
/* Formatierung                                                       */
/* ------------------------------------------------------------------ */

export type DurationUnits = Record<"d" | "h" | "m" | "s", string>

/**
 * Sekunden als kurze Dauer, höchstens drei Einheiten:
 * 194400 → "2 T 6 Std" (de) bzw. "2d 6h" (en).
 */
export function formatDuration(
  totalSeconds: number,
  units: DurationUnits,
  separator = " "
): string {
  const parts: [number, string][] = [
    [Math.floor(totalSeconds / 86_400), units.d],
    [Math.floor((totalSeconds % 86_400) / 3_600), units.h],
    [Math.floor((totalSeconds % 3_600) / 60), units.m],
    [Math.round(totalSeconds % 60), units.s],
  ]

  const shown = parts.filter(([value]) => value > 0).slice(0, 3)
  if (shown.length === 0) return `0${separator}${units.s}`.trim()

  return shown.map(([value, unit]) => `${value}${separator}${unit}`).join(" ")
}

/** Zahl mit Tausendertrennern der Sprache: 12500000 → "12.500.000" */
export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value)
}

/** Kurzform großer Zahlen: 12500000 → "12,5 Mio." bzw. "12.5M" */
export function formatCompact(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}
