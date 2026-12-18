/**
 * Gemeinsame Auswahl des Upgrade-Rechners für die Rechner-Seite und das Wiki.
 *
 * Gespeichert wird je Objekt ein Bereich „von/bis“ und welches Objekt zuletzt
 * gewählt war. Stellt man im Wiki beim Frostturm 18 → 22 ein, zeigt die
 * Rechner-Seite danach genau das – und umgekehrt.
 */

import { useSyncExternalStore } from "react"

import { maxLevel, type UpgradeItem } from "./upgrades.ts"

export type LevelRange = { from: number; to: number }

export type SelectionState = {
  /** Zuletzt gewähltes Objekt */
  current: string | null
  /** Bereich je Objekt-ID */
  ranges: Record<string, LevelRange>
}

const STORAGE_KEY = "upgrade-calculator"

const empty: SelectionState = { current: null, ranges: {} }

/** Liest den gespeicherten Stand, auch im alten Format { itemId, from, to } */
export function parseSelection(json: string | null): SelectionState {
  try {
    const saved = JSON.parse(json ?? "null")
    if (!saved || typeof saved !== "object") return empty

    if (typeof saved.itemId === "string") {
      return {
        current: saved.itemId,
        ranges: { [saved.itemId]: { from: saved.from, to: saved.to } },
      }
    }

    if (saved.ranges && typeof saved.ranges === "object") {
      return {
        current: typeof saved.current === "string" ? saved.current : null,
        ranges: saved.ranges,
      }
    }
  } catch {
    // Ungültige Daten: mit leerer Auswahl beginnen
  }
  return empty
}

/** Bringt einen Bereich in gültige Grenzen; Standard: 0 bis höchste Stufe */
export function clampRange(
  item: UpgradeItem,
  range?: Partial<LevelRange>
): LevelRange {
  const max = maxLevel(item)
  const clamp = (value: unknown, min: number, high: number, fallback: number) =>
    Math.min(Math.max(typeof value === "number" ? value : fallback, min), high)

  const from = clamp(range?.from, 0, max - 1, 0)
  const to = clamp(range?.to, from + 1, max, max)
  return { from, to }
}

/* ------------------------------------------------------------------ */
/* Speicher im Browser, für alle Komponenten gemeinsam                 */
/* ------------------------------------------------------------------ */

function read(): SelectionState {
  if (typeof window === "undefined") return empty // z. B. in Tests
  try {
    return parseSelection(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return empty // z. B. wenn der Browser den Zugriff sperrt
  }
}

let state = read()
const listeners = new Set<() => void>()

function write(next: SelectionState) {
  state = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Speichern ist optional, z. B. im privaten Modus nicht möglich
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useUpgradeSelection() {
  const snapshot = useSyncExternalStore(subscribe, () => state)

  const rangeOf = (item: UpgradeItem) =>
    clampRange(item, snapshot.ranges[item.id])

  return {
    current: snapshot.current,
    rangeOf,
    selectItem: (itemId: string) => write({ ...state, current: itemId }),
    setRange: (item: UpgradeItem, change: Partial<LevelRange>) =>
      write({
        current: item.id,
        ranges: {
          ...state.ranges,
          [item.id]: clampRange(item, {
            ...clampRange(item, state.ranges[item.id]),
            ...change,
          }),
        },
      }),
  }
}
