/**
 * Bausteine für Gegenstände und Perks: von der Ausrüstung und den
 * Heldensets gemeinsam genutzt.
 */

import { ExternalLink } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@workspace/ui/lib/utils"

import { StatIcon } from "@/components/stat-icon"
import { useLanguage } from "@/i18n/language-provider"
import {
  perkIcon,
  splitCamel,
  type EquipmentItem,
  type ItemPerk,
} from "@/lib/equipment"

/** "Toxic Cloud" → "toxic-cloud", wie die Schlüssel von upgradeItems */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")

export /** Name eines Perks in der gewählten Sprache */
function usePerkName() {
  const { t } = useLanguage()
  const text = t.equipment

  return (perk: ItemPerk) => {
    const key = perk.name.replace(/\s+/g, "").toLowerCase()
    switch (perk.type) {
      case "unit": {
        const unit = t.upgradeItems[slug(perk.name)] ?? perk.name
        return perk.subtype === "health"
          ? text.unitHealth(unit)
          : text.unitDamage(unit)
      }
      case "spell":
        return t.upgradeItems[slug(perk.name)] ?? perk.name
      case "pal":
        return text.pal(perk.name)
      case "damage":
        return text.damage[key] ?? `${perk.name} Damage`
      case "resistance":
        return text.resistance[key] ?? `${perk.name} Resistance`
      case "aura":
        return text.auras[key] ?? `${splitCamel(perk.name)} Aura`
      default:
        return text.perkNames[key] ?? splitCamel(perk.name)
    }
  }
}

/** Name eines Gegenstands mit Link zu seiner Wiki-Seite */
export function ItemLink({ item }: { item: EquipmentItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-medium text-ink hover:text-gold-400"
    >
      {item.name}
      {item.alias && (
        <span className="font-normal text-ink-muted">{item.alias}</span>
      )}
      <ExternalLink
        aria-hidden="true"
        className="size-3 shrink-0 text-ink-faint"
      />
    </a>
  )
}

/** Perk mit farbigem Symbol */
export function PerkLabel({ perk }: { perk: ItemPerk }) {
  const perkName = usePerkName()

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <StatIcon name={perkIcon(perk)} className="size-3.5" />
      {perkName(perk)}
    </span>
  )
}

export function Badge({
  children,
  muted = false,
}: {
  children: ReactNode
  muted?: boolean
}) {
  return (
    <span
      className={cn(
        "rounded-full border px-1.5 py-px text-[0.6875rem] leading-4",
        muted
          ? "border-line text-ink-faint"
          : "border-trim-800 font-medium text-ink-soft"
      )}
    >
      {children}
    </span>
  )
}
