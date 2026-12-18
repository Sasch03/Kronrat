/**
 * Auswahl zum Bauen: Wachturm (Allianz und Stufe), Sonderfelder oder
 * Entfernen. Zugleich Legende der Symbole auf der Karte.
 */

import { Eraser } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { Segmented } from "@/components/segmented"
import { useLanguage } from "@/i18n/language-provider"
import type { BuildingSummary } from "@/lib/conquest/editor"
import {
  allianceSlots,
  featureIds,
  type FeatureId,
  type Scenario,
  type Watchtower,
} from "@/lib/conquest/scenario"
import {
  getWatchtowerStats,
  watchtowerLevels,
  type WatchtowerLevel,
} from "@/lib/conquest/watchtower"

import { allianceName } from "./alliance-settings"
import { allianceStyles, FEATURE_BADGE, featureIcons } from "./building-style"
import { PaletteButton } from "./terrain-palette"

/** Was ein Klick auf die Karte setzt */
export type BuildChoice = "watchtower" | FeatureId | "remove"

export function BuildingPalette({
  choice,
  tower,
  allianceNames,
  summary,
  onChoice,
  onTower,
}: {
  choice: BuildChoice
  tower: Watchtower
  allianceNames: Scenario["allianceNames"]
  summary: BuildingSummary
  onChoice: (choice: BuildChoice) => void
  onTower: (tower: Watchtower) => void
}) {
  const { t, locale } = useLanguage()
  const text = t.simulator.buildings
  const number = new Intl.NumberFormat(locale)
  const factor = new Intl.NumberFormat(locale, { minimumFractionDigits: 1 })
  const stats = getWatchtowerStats(tower.level)
  const towerActive = choice === "watchtower"

  return (
    <>
      <div
        role="group"
        aria-label={text.watchtower}
        className={cn(
          "flex flex-col gap-3 rounded-md border p-3 transition-colors",
          towerActive ? "border-trim-600 bg-royal" : "border-line"
        )}
      >
        <PaletteButton
          active={towerActive}
          onClick={() => onChoice("watchtower")}
          swatch={
            <span
              aria-hidden="true"
              className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-white text-[10px] font-bold shadow-sm"
              style={{
                background: allianceStyles[tower.alliance].fill,
                color: allianceStyles[tower.alliance].text,
              }}
            >
              {tower.level}
            </span>
          }
          label={text.watchtower}
        />

        <div>
          <h3 className="mb-1.5 text-xs font-medium text-ink-muted">
            {text.alliance}
          </h3>
          <ul className="grid grid-cols-2 gap-1">
            {allianceSlots.map((slot) => (
              <li key={slot}>
                <button
                  type="button"
                  aria-pressed={tower.alliance === slot}
                  title={allianceName(allianceNames, slot, t)}
                  onClick={() => {
                    onTower({ ...tower, alliance: slot })
                    onChoice("watchtower")
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none",
                    tower.alliance === slot
                      ? "border-trim-600 bg-panel font-medium text-ink"
                      : "border-line text-ink-soft hover:text-ink"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-full"
                    style={{ background: allianceStyles[slot].fill }}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {allianceName(allianceNames, slot, t)}
                  </span>
                  <span className="text-ink-faint tabular-nums">
                    {number.format(summary.towers[slot])}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-ink-muted">
            {text.level}
          </span>
          <Segmented
            label={text.level}
            value={String(tower.level)}
            options={watchtowerLevels.map((level) => ({
              value: String(level),
              label: String(level),
              title: text.levelValue(level),
            }))}
            onChange={(value) => {
              onTower({ ...tower, level: Number(value) as WatchtowerLevel })
              onChoice("watchtower")
            }}
          />
        </div>

        <p className="text-xs leading-5 text-ink-faint">
          {text.stats(
            number.format(stats.tilesCovered),
            factor.format(stats.defense),
            number.format(stats.maxTroops)
          )}
        </p>
      </div>

      <div role="group" aria-label={text.features}>
        <h3 className="mb-1.5 text-xs font-medium text-ink-muted">
          {text.features}
        </h3>
        <ul className="flex flex-col gap-1">
          {featureIds.map((id) => {
            const Icon = featureIcons[id]
            return (
              <li key={id}>
                <PaletteButton
                  active={choice === id}
                  onClick={() => onChoice(id)}
                  title={t.simulator.features.effects[id]}
                  swatch={
                    <span
                      aria-hidden="true"
                      className="grid size-5 shrink-0 place-items-center rounded-md"
                      style={{ background: FEATURE_BADGE }}
                    >
                      <Icon className="size-3.5 text-white" />
                    </span>
                  }
                  label={t.simulator.features.names[id]}
                  count={number.format(summary.features[id] ?? 0)}
                />
              </li>
            )
          })}
        </ul>
      </div>

      <PaletteButton
        active={choice === "remove"}
        onClick={() => onChoice("remove")}
        swatch={
          <Eraser
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-muted"
          />
        }
        label={text.remove}
      />
    </>
  )
}
