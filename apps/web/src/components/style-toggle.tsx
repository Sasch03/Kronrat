import { styles, useSiteStyle } from "@/components/style-provider"
import { useLanguage } from "@/i18n/language-provider"

import { Segmented } from "./segmented"

/** Stilschalter Royal | Clean */
export function StyleToggle({ className }: { className?: string }) {
  const { style, setStyle } = useSiteStyle()
  const { t } = useLanguage()

  return (
    <Segmented
      className={className}
      label={t.style.label}
      value={style}
      onChange={setStyle}
      options={styles.map((s) => ({
        value: s,
        label: t.style[s],
        title: t.style[`${s}Title`],
      }))}
    />
  )
}
