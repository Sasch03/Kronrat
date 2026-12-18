import { cn } from "@workspace/ui/lib/utils"

import { languages, useLanguage } from "@/i18n/language-provider"

/** Zweigeteilter Schalter DE | EN – die aktive Sprache ist golden hervorgehoben */
export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className="flex h-11 items-center gap-1 rounded-xl border-2 border-trim-700 bg-panel-raised p-1"
    >
      {languages.map((lang) => {
        const active = lang === language
        return (
          <button
            key={lang}
            type="button"
            lang={lang}
            aria-pressed={active}
            title={t.language[lang]}
            onClick={() => setLanguage(lang)}
            className={cn(
              "h-full min-w-10 rounded-lg px-2 text-xs font-bold tracking-wider transition-all duration-150 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none",
              active
                ? "border border-knob-edge bg-gradient-to-b from-knob-hi via-knob-mid to-knob-lo text-knob-ink shadow-rr-button"
                : "cursor-pointer text-ink-faint hover:bg-royal/10 hover:text-gold-400"
            )}
          >
            {lang.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}
