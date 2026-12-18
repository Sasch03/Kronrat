import { ExternalLink, Info } from "lucide-react"
import type { ReactNode } from "react"

import upgradeData from "@/data/upgrades.json"
import { useLanguage } from "@/i18n/language-provider"

const ONE_YEAR = 365 * 24 * 60 * 60 * 1000

type WikiSourceProps = {
  /** Titel der Wiki-Seite */
  name: string
  url: string
  lastEdited: string | null
  importedAt: string | null
  /** Weitere Hinweise über der Quellenzeile */
  children?: ReactNode
}

/** Quellenangabe – Pflicht nach der Lizenz CC BY-SA des Wikis */
export function WikiSource({
  name,
  url,
  lastEdited,
  importedAt,
  children,
}: WikiSourceProps) {
  const { t, locale } = useLanguage()
  const { license, licenseUrl } = upgradeData.source

  const date = (iso: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
      new Date(iso)
    )

  // Seit über einem Jahr vor dem Import nicht bearbeitet → Hinweis
  const stale =
    lastEdited !== null &&
    importedAt !== null &&
    Date.parse(importedAt) - Date.parse(lastEdited) > ONE_YEAR

  return (
    <footer className="flex flex-col gap-2 border-t border-line pt-4 text-xs leading-5 text-ink-faint">
      {stale && (
        <p className="flex gap-2 text-ink-muted">
          <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {t.upgrades.stale}
        </p>
      )}
      {children}
      <p>
        {t.upgrades.source}:{" "}
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 underline decoration-trim-800 underline-offset-2 hover:text-gold-400"
        >
          {t.upgrades.wikiPage(name)}
          <ExternalLink aria-hidden="true" className="size-3" />
        </a>
        {lastEdited && (
          <>
            {" "}
            · {t.upgrades.edited} {date(lastEdited)}
          </>
        )}{" "}
        · {t.upgrades.license}{" "}
        <a
          href={licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-trim-800 underline-offset-2 hover:text-gold-400"
        >
          {license}
        </a>
      </p>
    </footer>
  )
}
