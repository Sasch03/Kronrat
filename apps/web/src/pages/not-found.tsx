import { ArrowLeft, MapPinOff } from "lucide-react"
import { Link } from "react-router"

import { Divider } from "@/components/ornament"

export function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 text-center">
      <div>
        <MapPinOff
          aria-hidden="true"
          className="text-bronze-500 mx-auto mb-6 size-10"
        />
        <h1 className="text-parchment font-serif text-3xl font-bold">
          Hier ist kein Königreich
        </h1>
        <Divider className="text-bronze-800 my-5" />
        <p className="text-sand">Diese Seite gibt es nicht.</p>
        <Link
          to="/"
          className="text-sand-light hover:text-gold-400 mt-8 inline-flex items-center gap-2 text-sm transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Zurück zur Startseite
        </Link>
      </div>
    </main>
  )
}

export default NotFound
