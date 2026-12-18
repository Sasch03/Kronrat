import { createHashRouter } from "react-router"

import App from "@/App"
import { Calculator } from "@/pages/calculator"
import { Home } from "@/pages/home"
import { NotFound } from "@/pages/not-found"
import { Simulator } from "@/pages/simulator"

/**
 * Hash-Routing (#/rechner), weil GitHub Pages nur statische Dateien ausliefert:
 * So funktionieren auch Neuladen und direkte Links auf Unterseiten.
 */
export const router = createHashRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "rechner", element: <Calculator /> },
      { path: "simulator", element: <Simulator /> },
      { path: "*", element: <NotFound /> },
    ],
  },
])
