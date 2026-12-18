import { BookOpen, Calculator, Swords, type LucideIcon } from "lucide-react"

import type { Messages } from "@/i18n/de"

export type ToolStatus = "planned" | "available"

/** Schlüssel des Werkzeugs – verweist auf die Texte unter t.tools.<id> */
export type ToolId = keyof Messages["tools"]

export type Tool = {
  id: ToolId
  /** Pfad der Seite, z. B. "/calculator" */
  path: string
  icon: LucideIcon
  status: ToolStatus
}

/**
 * Alle Werkzeuge der Seite. Startseite und Navigation werden daraus erzeugt.
 * Ein neues Werkzeug braucht hier einen Eintrag, Texte in i18n/de.ts und
 * i18n/en.ts sowie eine Route in router.tsx.
 */
export const tools: Tool[] = [
  {
    id: "calculator",
    path: "/calculator",
    icon: Calculator,
    status: "available",
  },
  {
    id: "wiki",
    path: "/wiki",
    icon: BookOpen,
    status: "available",
  },
  {
    id: "simulator",
    path: "/simulator",
    icon: Swords,
    status: "available",
  },
]

export function getTool(id: ToolId): Tool {
  const tool = tools.find((t) => t.id === id)
  if (!tool) {
    throw new Error(`Unbekanntes Werkzeug: ${id}`)
  }
  return tool
}
