/**
 * Die vier Allianzen: Namen, eigene Allianz und Zahl der Türme.
 * Jede Allianz gehört zu einer Ecke der Karte, dort steht ihre Festung.
 */

import { StatIcon } from "@/components/stat-icon"
import { useLanguage } from "@/i18n/language-provider"
import type { Messages } from "@/i18n/de"
import type { ScenarioMeta } from "@/lib/conquest/editor"
import {
  allianceSlots,
  NAME_MAX_LENGTH,
  type AllianceSlot,
  type Scenario,
} from "@/lib/conquest/scenario"

import { allianceStyles } from "./building-style"

/** Name der Allianz oder – ohne Namen – ihre Ecke */
export function allianceName(
  names: Scenario["allianceNames"],
  slot: AllianceSlot,
  t: Messages
): string {
  return names[slot - 1].trim() || t.simulator.alliances.corners[slot]
}

export function AllianceSettings({
  names,
  ownAlliance,
  towers,
  onChange,
}: {
  names: Scenario["allianceNames"]
  ownAlliance: AllianceSlot | null
  towers: Record<AllianceSlot, number>
  onChange: (change: Partial<ScenarioMeta>) => void
}) {
  const { t, locale } = useLanguage()
  const text = t.simulator.alliances
  const number = new Intl.NumberFormat(locale)

  return (
    <section className="panel-card flex flex-col gap-4 p-5 text-sm">
      <div>
        <h2 className="eyebrow text-trim-500">{text.title}</h2>
        <p className="mt-1 text-xs leading-5 text-ink-faint">{text.hint}</p>
      </div>

      <ul className="flex flex-col gap-3">
        {allianceSlots.map((slot) => (
          <li key={slot} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full"
                style={{ background: allianceStyles[slot].fill }}
              />
              <span className="flex-1">{text.corners[slot]}</span>
              <span className="flex items-center gap-1 tabular-nums">
                <StatIcon name="towers" className="size-3.5" />
                {text.towers(towers[slot], number.format(towers[slot]))}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                value={names[slot - 1]}
                maxLength={NAME_MAX_LENGTH}
                placeholder={text.namePlaceholder}
                aria-label={text.nameLabel(text.corners[slot])}
                autoComplete="off"
                onChange={(event) => {
                  const next = [...names] as Scenario["allianceNames"]
                  next[slot - 1] = event.target.value
                  onChange({ allianceNames: next })
                }}
                className="field min-w-0 flex-1 cursor-text pr-3"
              />
              <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-ink-soft">
                <input
                  type="radio"
                  name="own-alliance"
                  checked={ownAlliance === slot}
                  onChange={() => onChange({ ownAlliance: slot })}
                  className="size-4 cursor-pointer accent-gold-500"
                />
                {text.own}
              </label>
            </div>
          </li>
        ))}
      </ul>

      {ownAlliance !== null && (
        <button
          type="button"
          onClick={() => onChange({ ownAlliance: null })}
          className="cursor-pointer self-start text-xs text-ink-muted underline decoration-trim-800 underline-offset-2 hover:text-gold-400"
        >
          {text.noOwn}
        </button>
      )}
    </section>
  )
}
