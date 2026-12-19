import { createHashRouter, Navigate } from "react-router"

import App from "@/App"
import { Calculator } from "@/pages/calculator"
import { Home } from "@/pages/home"
import { NotFound } from "@/pages/not-found"
import { Simulator } from "@/pages/simulator"
import { Wiki } from "@/pages/wiki"

/**
 * Hash-Routing (#/calculator), weil GitHub Pages nur statische Dateien ausliefert:
 * So funktionieren auch Neuladen und direkte Links auf Unterseiten.
 */
export const router = createHashRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "calculator", element: <Calculator /> },
      // Alte deutsche Adresse leitet auf die neue weiter
      { path: "rechner", element: <Navigate to="/calculator" replace /> },
      { path: "wiki", element: <Wiki /> },
      { path: "wiki/:entryId", element: <Wiki /> },
      // Runen: eine Unterseite je Gruppe, z. B. /wiki/runes/units
      {
        path: "wiki/runes",
        element: <Navigate to="/wiki/runes/units" replace />,
      },
      { path: "wiki/runes/:runeSection", element: <Wiki /> },
      // Ausrüstung: eine Unterseite je Platz, z. B. /wiki/equipment/helmet
      {
        path: "wiki/equipment",
        element: <Navigate to="/wiki/equipment/helmet" replace />,
      },
      { path: "wiki/equipment/:equipmentSection", element: <Wiki /> },
      // Heldensets: alle oder je Zweck, z. B. /wiki/hero-sets/xp
      {
        path: "wiki/hero-sets",
        element: <Navigate to="/wiki/hero-sets/all" replace />,
      },
      { path: "wiki/hero-sets/:heroSetSection", element: <Wiki /> },
      { path: "simulator", element: <Simulator /> },
      { path: "*", element: <NotFound /> },
    ],
  },
])
