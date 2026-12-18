/**
 * Bausteine des Upgrade-Rechners, die Rechner-Seite und Wiki gemeinsam nutzen.
 */

import { AlertTriangle } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { SelectField } from "@/components/select-field"
import { StatIcon } from "@/components/stat-icon"
import { useLanguage } from "@/i18n/language-provider"
import type { LevelRange } from "@/lib/upgrade-selection"
import {
  calculateUpgrade,
  formatCompact,
  formatDuration,
  formatNumber,
  isComplete,
  maxLevel,
  type Currency,
  type UpgradeItem,
} from "@/lib/upgrades"

/** Symbol je Währung; unbekannte Währung = allgemeine Kosten */
const currencyIcons: Record<Currency, string> = {
  gold: "gold",
  pearls: "pearls",
  gems: "gems",
  unknown: "cost",
}

function useFormat() {
  const { t, locale } = useLanguage()
  const duration = (seconds: number) =>
    formatDuration(
      seconds,
      t.upgrades.duration.units,
      t.upgrades.duration.separator
    )
  return { t, locale, duration }
}

/* ------------------------------------------------------------------ */
/* Auswahl „von Stufe / bis Stufe“                                     */
/* ------------------------------------------------------------------ */

export function LevelRangeFields({
  item,
  range,
  onChange,
  className,
}: {
  item: UpgradeItem
  range: LevelRange
  onChange: (change: Partial<LevelRange>) => void
  className?: string
}) {
  const { t } = useLanguage()
  const max = maxLevel(item)

  const options = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
      (level) => ({
        value: level,
        label:
          level > 0
            ? t.upgrades.level(level)
            : // Truppen und Zauber werden freigeschaltet, nicht gebaut
              item.category === "troop" || item.category === "spell"
              ? t.upgrades.locked
              : t.upgrades.notBuilt,
      })
    )

  return (
    <div className={cn("grid grid-cols-2 gap-4", className)}>
      <SelectField
        label={t.upgrades.from}
        value={range.from}
        options={options(0, max - 1)}
        onChange={(from) => onChange({ from })}
      />
      <SelectField
        label={t.upgrades.to}
        value={range.to}
        options={options(range.from + 1, max)}
        onChange={(to) => onChange({ to })}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Ergebnis: Summen, Hinweise, einzelne Stufen                         */
/* ------------------------------------------------------------------ */

export function UpgradeSummary({
  item,
  range,
  title,
  compact = false,
}: {
  item: UpgradeItem
  range: LevelRange
  /** Überzeile, z. B. der Name des Objekts */
  title?: string
  /** Kompakt für das Wiki: Summen nebeneinander, ohne Stufenliste */
  compact?: boolean
}) {
  const { t, locale, duration } = useFormat()
  const result = calculateUpgrade(item, range.from, range.to)
  const costs = Object.entries(result.costs) as [Currency, number][]
  const list = (levels: number[]) => levels.join(", ")
  const big = compact
    ? "font-display text-2xl font-bold text-gold-400 tabular-nums"
    : "font-display text-3xl font-bold text-gold-400 tabular-nums"

  return (
    <div aria-live="polite" className="flex flex-col gap-6">
      <div>
        {title && <p className="eyebrow text-trim-500">{title}</p>}
        <p className={cn("text-sm text-ink-muted", title && "mt-1")}>
          {t.upgrades.summary(result.steps.length, range.from, range.to)}
        </p>
      </div>

      <div className={cn("grid gap-6", compact && "sm:grid-cols-2")}>
        <div>
          <h3 className="text-sm font-medium text-ink-soft">
            {t.upgrades.total}
          </h3>
          {costs.length === 0 ? (
            <p className={cn("mt-2", big)}>
              {result.missingCost.length > 0
                ? t.upgrades.unknown
                : t.upgrades.free}
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {costs.map(([currency, amount]) => {
                return (
                  <li key={currency} className="flex items-start gap-3">
                    <StatIcon
                      name={currencyIcons[currency]}
                      className="mt-1.5 size-6"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className={big}>
                        {formatNumber(amount, locale)}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {t.upgrades.currencies[currency]}
                        {amount >= 10_000 && (
                          <> · {formatCompact(amount, locale)}</>
                        )}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-sm font-medium text-ink-soft">
            {t.upgrades.time}
          </h3>
          <p className="mt-2 flex items-center gap-3">
            <StatIcon name="time" className="size-6" />
            <span className={big}>{duration(result.seconds)}</span>
          </p>
        </div>
      </div>

      {!isComplete(result) && (
        <div
          role="note"
          className="flex gap-3 rounded-md border border-line bg-royal p-4 text-sm text-ink-soft"
        >
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-gold-500"
          />
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-ink">{t.upgrades.incomplete}</p>
            {result.missingCost.length > 0 && (
              <p>{t.upgrades.missingCost(list(result.missingCost))}</p>
            )}
            {result.missingTime.length > 0 && (
              <p>{t.upgrades.missingTime(list(result.missingTime))}</p>
            )}
            {result.missingLevels.length > 0 && (
              <p>{t.upgrades.missingLevels(list(result.missingLevels))}</p>
            )}
            <p className="text-ink-muted">{t.upgrades.incompleteHint}</p>
          </div>
        </div>
      )}

      {!compact && (
        <details className="group border-t border-line pt-4">
          <summary className="cursor-pointer text-sm font-medium text-ink-soft select-none hover:text-gold-400">
            {t.upgrades.showSteps}
          </summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="border-b border-line text-left text-ink-muted">
                  <th className="py-2 pr-4 font-medium">
                    {t.upgrades.columns.level}
                  </th>
                  <th className="py-2 pr-4 text-right font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <StatIcon name="cost" className="size-3.5" />
                      {t.upgrades.columns.cost}
                    </span>
                  </th>
                  <th className="py-2 text-right font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <StatIcon name="time" className="size-3.5" />
                      {t.upgrades.columns.time}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.steps.map((step) => (
                  <tr
                    key={step.level}
                    className="border-b border-line/60 text-ink-soft"
                  >
                    <td className="py-2 pr-4">{step.level}</td>
                    <td className="py-2 pr-4 text-right">
                      {step.cost === null
                        ? t.upgrades.unknown
                        : step.cost === 0
                          ? t.upgrades.free
                          : `${formatNumber(step.cost, locale)} ${t.upgrades.currencies[step.currency ?? "unknown"]}`}
                    </td>
                    <td className="py-2 text-right">
                      {step.seconds === null
                        ? t.upgrades.unknown
                        : duration(step.seconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  )
}
