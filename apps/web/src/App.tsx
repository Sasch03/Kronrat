import { useEffect } from "react"
import { Outlet, useLocation } from "react-router"

import { Header } from "./components/header"

/** Grundlayout aller Seiten: Kopfzeile + aktuelle Seite */
export function App() {
  const { pathname } = useLocation()

  // Beim Seitenwechsel nach oben scrollen
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="bg-night text-parchment flex min-h-screen flex-col">
      <Header />
      <Outlet />
    </div>
  )
}

export default App
