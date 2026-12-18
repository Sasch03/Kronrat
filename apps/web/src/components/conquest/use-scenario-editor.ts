/**
 * Zustand des Gelände-Editors: Verlauf (Rückgängig/Wiederholen),
 * automatisches Speichern im Browser und Tastenkürzel.
 */

import { useEffect, useReducer } from "react"

import { editorReducer, initEditor } from "@/lib/conquest/editor"
import { createScenario, importScenario } from "@/lib/conquest/scenario"

const STORAGE_KEY = "conquest-scenario"
/** Wartezeit nach der letzten Änderung, bevor gespeichert wird */
const SAVE_DELAY = 400

function loadScenario() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const result = importScenario(saved)
      if (result.ok) return result.scenario
    }
  } catch {
    // Kein Zugriff auf den Speicher: mit leerer Karte beginnen
  }
  return createScenario()
}

export function useScenarioEditor() {
  const [state, dispatch] = useReducer(editorReducer, undefined, () =>
    initEditor(loadScenario())
  )
  const scenario = state.present

  // Speichern erst, wenn eine Weile nichts mehr geändert wurde (z. B. Malen)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scenario))
      } catch {
        // Speichern ist optional, z. B. im privaten Modus nicht möglich
      }
    }, SAVE_DELAY)
    return () => window.clearTimeout(timer)
  }, [scenario])

  // Strg+Z / Strg+Y / Strg+Umschalt+Z – nicht in Eingabefeldern
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable]")) return

      const key = event.key.toLowerCase()
      if (key === "z" && !event.shiftKey) {
        event.preventDefault()
        dispatch({ type: "undo" })
      } else if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault()
        dispatch({ type: "redo" })
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return {
    scenario,
    dispatch,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  }
}
