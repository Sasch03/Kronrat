import { useLanguage } from "@/i18n/language-provider"

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="border-t border-trim-800 bg-panel/80 px-6 py-8 text-center">
      <p className="eyebrow text-trim-500">{t.footer.fanProject}</p>
      <p className="mx-auto mt-2 max-w-xl text-xs leading-5 text-ink-faint">
        {t.footer.disclaimer}
      </p>
    </footer>
  )
}
