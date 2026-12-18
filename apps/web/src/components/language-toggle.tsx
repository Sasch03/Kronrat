import { languages, useLanguage } from "@/i18n/language-provider"

import { Segmented } from "./segmented"

/** Sprachschalter DE | EN */
export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <Segmented
      label={t.language.label}
      value={language}
      onChange={setLanguage}
      options={languages.map((lang) => ({
        value: lang,
        label: lang.toUpperCase(),
        title: t.language[lang],
        lang,
      }))}
    />
  )
}
