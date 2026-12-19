/**
 * Welche Heldenset-Datei die Seite zeigt. Solange src/data/hero-sets.json
 * leer ist, zeigt die lokale Vorschau (`npm run dev`) das Beispiel aus
 * hero-sets.example.json; im fertigen Build fällt es ganz weg.
 */

import example from "@/data/hero-sets.example.json"
import saved from "@/data/hero-sets.json"
import type { HeroSetFile } from "@/lib/hero-sets"

export const usesExample = import.meta.env.DEV && saved.sets.length === 0

export const heroSetFile: HeroSetFile = usesExample
  ? (example as HeroSetFile)
  : (saved as HeroSetFile)
