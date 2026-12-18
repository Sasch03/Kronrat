import { useEffect } from "react"
import { Outlet, useLocation } from "react-router"

import { Footer } from "./components/footer"
import { Header } from "./components/header"

/** Grundlayout aller Seiten: Kopfzeile + aktuelle Seite + Fußzeile */
export function App() {
  const { pathname } = useLocation()

  // Beim Seitenwechsel nach oben scrollen
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-ground text-ink">
      <Header />
      <Outlet />
      <Footer />
    </div>
  )
}

export default App
