import { Calculator, Swords, type LucideIcon } from "lucide-react"

export type ToolStatus = "planned" | "available"

export type Tool = {
  /** Pfad der Seite, z. B. "/rechner" */
  path: string
  title: string
  description: string
  icon: LucideIcon
  status: ToolStatus
}

/**
 * Alle Werkzeuge der Seite. Startseite und Navigation werden daraus erzeugt –
 * ein neues Werkzeug braucht hier nur einen Eintrag (plus Route in router.tsx).
 */
export const tools: Tool[] = [
  {
    path: "/rechner",
    title: "Rechner",
    description:
      "Berechne Ressourcen, Kosten und weitere Werte für deine Planung.",
    icon: Calculator,
    status: "planned",
  },
  {
    path: "/simulator",
    title: "Simulator",
    description:
      "Simuliere Spielsituationen und vergleiche verschiedene Konfigurationen.",
    icon: Swords,
    status: "planned",
  },
]

export const statusLabel: Record<ToolStatus, string> = {
  planned: "Demnächst verfügbar",
  available: "Öffnen",
}

export function getTool(path: string): Tool {
  const tool = tools.find((t) => t.path === path)
  if (!tool) {
    throw new Error(`Unbekanntes Werkzeug: ${path}`)
  }
  return tool
}
