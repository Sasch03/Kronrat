import { ArrowLeft, MapPinOff } from "lucide-react"
import { Link } from "react-router"

import { Divider } from "@/components/ornament"

export function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 text-center">
      <div>
        <MapPinOff
          aria-hidden="true"
          className="mx-auto mb-6 size-10 text-bronze-500"
        />
        <h1 className="font-serif text-3xl font-bold text-ink">
          Hier ist kein Königreich
        </h1>
        <Divider className="my-5 text-bronze-800" />
        <p className="text-ink-muted">Diese Seite gibt es nicht.</p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-gold-400"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Zurück zur Startseite
        </Link>
      </div>
    </main>
  )
}

export default NotFound
