import { ArrowLeft, MapPinOff } from "lucide-react"
import { Link } from "react-router"

import { Divider } from "@/components/ornament"
import { useLanguage } from "@/i18n/language-provider"

export function NotFound() {
  const { t } = useLanguage()

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16 text-center">
      <div>
        <MapPinOff
          aria-hidden="true"
          className="mx-auto mb-6 size-10 text-trim-500"
        />
        <h1 className="font-display text-3xl font-bold text-ink">
          {t.notFound.title}
        </h1>
        <Divider className="my-5 text-trim-800" />
        <p className="text-ink-muted clean:mt-3">{t.notFound.text}</p>
        <Link to="/" className="mt-8 button-action">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t.common.backHome}
        </Link>
      </div>
    </main>
  )
}

export default NotFound
