/**
 * Aufbau der Eroberungskarte: welche Felder es gibt und wie groß sie ist.
 */

import { formatHex, hexHeight, isLowered, neighbors, type Hex } from "./hex.ts"

export type MapLayout = {
  /** Anzahl der Spalten, A = 1 */
  columns: number
  /** Zeilen der höheren Spalten (B, D …); die tieferen haben eine weniger */
  rows: number
}

/**
 * Karte aus den Screenshots: Spalten A bis AS, Zeilen 1 bis 46.
 * Die tiefer liegenden Spalten A, C … AS enden bei Zeile 45, damit der
 * untere Rand wie der obere eine Zickzack-Linie bildet.
 */
export const CONQUEST_MAP: MapLayout = { columns: 45, rows: 46 }

export function rowsInColumn(layout: MapLayout, col: number): number {
  return isLowered(col) ? layout.rows - 1 : layout.rows
}

export function isOnMap(layout: MapLayout, { col, row }: Hex): boolean {
  return (
    Number.isInteger(col) &&
    Number.isInteger(row) &&
    col >= 0 &&
    col < layout.columns &&
    row >= 0 &&
    row < rowsInColumn(layout, col)
  )
}

/** Alle Felder, spaltenweise von A1 bis zum letzten Feld */
export function mapTiles(layout: MapLayout): Hex[] {
  return Array.from({ length: layout.columns }, (_, col) =>
    Array.from({ length: rowsInColumn(layout, col) }, (_, row) => ({
      col,
      row,
    }))
  ).flat()
}

/** Angrenzende Felder, die auf der Karte liegen */
export function mapNeighbors(layout: MapLayout, hex: Hex): Hex[] {
  return neighbors(hex).filter((n) => isOnMap(layout, n))
}

/** Breite und Höhe der ganzen Karte bei gegebener Kantenlänge */
export function mapSize(layout: MapLayout, size: number) {
  return {
    width: size * 2 + (layout.columns - 1) * 1.5 * size,
    height: layout.rows * hexHeight(size),
  }
}

/** Erstes und letztes Feld, z. B. für Hinweise wie „A1 bis AS45“ */
export function mapBounds(layout: MapLayout) {
  const last = layout.columns - 1
  return {
    first: formatHex({ col: 0, row: 0 }),
    last: formatHex({ col: last, row: rowsInColumn(layout, last) - 1 }),
  }
}
