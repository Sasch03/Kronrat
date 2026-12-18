import { ArrowLeft, MapPinOff } from "lucide-react"
import { Link } from "react-router"

import { Divider } from "@/components/ornament"

export function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 text-center">
      <div>
        <MapPinOff
          aria-hidden="true"
          className="mx-auto mb-6 size-10 text-trim-500"
        />
        <h1 className="font-serif text-3xl font-bold text-ink">
          Hier ist kein Königreich
        </h1>
        <Divider className="my-5 text-trim-800" />
        <p className="text-ink-muted">Diese Seite gibt es nicht.</p>
        <Link to="/" className="mt-8 button-royal">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Zurück zur Startseite
        </Link>
      </div>
    </main>
  )
}

export default NotFound
