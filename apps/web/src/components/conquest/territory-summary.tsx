/**
 * Seitenleiste: Felder und Punkte, die jede Allianz hält, und die Felder,
 * um die gleich starke Türme gegnerischer Allianzen konkurrieren.
 */

import { Swords } from "lucide-react"

import { StatIcon } from "@/components/stat-icon"
import { useLanguage } from "@/i18n/language-provider"
import { formatHex, type Hex } from "@/lib/conquest/hex"
import {
  allianceSlots,
  type AllianceSlot,
  type Scenario,
} from "@/lib/conquest/scenario"
import type { Territory } from "@/lib/conquest/territory"

import { allianceName } from "./alliance-settings"
import { allianceStyles } from "./building-style"

/** So viele umkämpfte Felder werden einzeln als Knopf gezeigt */
const MAX_CHIPS = 12

export function TerritorySummary({
  territory,
  towers,
  allianceNames,
  ownAlliance,
  onSelect,
}: {
  territory: Territory
  towers: Record<AllianceSlot, number>
  allianceNames: Scenario["allianceNames"]
  ownAlliance: AllianceSlot | null
  onSelect: (hex: Hex) => void
}) {
  const { t, locale } = useLanguage()
  const text = t.simulator.territory
  const number = new Intl.NumberFormat(locale)
  const active = allianceSlots.filter((slot) => towers[slot] > 0)
  const { contested } = territory

  return (
    <section className="panel-card flex flex-col gap-4 p-5 text-sm">
      <div>
        <h2 className="eyebrow text-trim-500">{text.title}</h2>
        <p className="mt-1 text-xs leading-5 text-ink-faint">{text.hint}</p>
      </div>

      {active.length === 0 ? (
        <p className="text-ink-muted">{text.empty}</p>
      ) : (
        <table className="w-full text-left">
          <thead className="text-xs text-ink-muted">
            <tr>
              <th scope="col" className="pb-1.5 font-normal">
                {text.columns.alliance}
              </th>
              <th scope="col" className="pb-1.5 pl-3 text-right font-normal">
                <span className="inline-flex items-center gap-1">
                  <StatIcon name="tiles" className="size-3.5" />
                  {text.columns.tiles}
                </span>
              </th>
              <th scope="col" className="pb-1.5 pl-3 text-right font-normal">
                <span className="inline-flex items-center gap-1">
                  <StatIcon name="points" className="size-3.5" />
                  {text.columns.points}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {active.map((slot) => {
              const sum = territory.alliances[slot]
              return (
                <tr key={slot} className="border-t border-line align-top">
                  <th scope="row" className="py-2 pr-2 font-medium text-ink">
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-3 shrink-0 rounded-full"
                        style={{ background: allianceStyles[slot].fill }}
                      />
                      <span className="min-w-0 break-words">
                        {allianceName(allianceNames, slot, t)}
                        {slot === ownAlliance && (
                          <span className="font-normal text-ink-muted">
                            {" "}
                            ({text.own})
                          </span>
                        )}
                      </span>
                    </span>
                    {sum.unknownPoints > 0 && (
                      <span className="mt-0.5 block pl-5 text-xs font-normal text-ink-faint">
                        {text.unknownPoints(
                          sum.unknownPoints,
                          number.format(sum.unknownPoints)
                        )}
                      </span>
                    )}
                  </th>
                  <td className="py-2 pl-3 text-right text-ink tabular-nums">
                    {number.format(sum.tiles)}
                  </td>
                  <td className="py-2 pl-3 text-right font-medium text-ink tabular-nums">
                    {number.format(sum.points)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {contested.length > 0 && (
        <div className="flex flex-col gap-2 rounded-md border border-red-500/50 bg-red-500/10 p-2.5 text-xs leading-5 text-ink">
          <p className="flex gap-2 font-medium">
            <Swords
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-red-500"
            />
            {text.contested(contested.length, number.format(contested.length))}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {contested.slice(0, MAX_CHIPS).map((hex) => (
              <li key={formatHex(hex)}>
                <button
                  type="button"
                  onClick={() => onSelect(hex)}
                  className="cursor-pointer rounded-md border border-red-500/50 bg-panel px-2.5 py-0.5 font-medium text-ink-soft transition-colors hover:text-gold-400 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none"
                >
                  {formatHex(hex)}
                </button>
              </li>
            ))}
            {contested.length > MAX_CHIPS && (
              <li className="self-center text-ink-muted">
                {text.more(number.format(contested.length - MAX_CHIPS))}
              </li>
            )}
          </ul>
          <p className="text-ink-soft">{text.contestedHint}</p>
        </div>
      )}

      {active.length > 0 && (
        <p className="border-t border-line pt-3 text-xs leading-5 text-ink-faint">
          {text.pointsHint}
        </p>
      )}
    </section>
  )
}
