/**
 * Seitenleiste: das ausgewählte Feld mit Gelände, Sonderfeld, Wachturm,
 * Spielwerten und Nachbarn.
 */

import { AlertTriangle, MapPin } from "lucide-react"

import { CornerGems } from "@/components/ornament"
import { SelectField } from "@/components/select-field"
import { useLanguage } from "@/i18n/language-provider"
import { columnLabel, formatHex, type Hex } from "@/lib/conquest/hex"
import { mapNeighbors, type MapLayout } from "@/lib/conquest/map"
import {
  allianceSlots,
  featureIds,
  type AllianceSlot,
  type FeatureId,
  type Scenario,
  type TileSetup,
} from "@/lib/conquest/scenario"
import { getTerrain, terrains, type TerrainId } from "@/lib/conquest/terrain"
import {
  buildConflict,
  getWatchtowerStats,
  watchtowerLevels,
  type WatchtowerLevel,
} from "@/lib/conquest/watchtower"

import { allianceName } from "./alliance-settings"
import { allianceStyles } from "./building-style"
import { terrainStyles } from "./terrain-style"

const NONE = "none"

export function TileDetails({
  layout,
  selected,
  tile,
  allianceNames,
  onSelect,
  onChange,
}: {
  layout: MapLayout
  selected: Hex | null
  tile: TileSetup
  allianceNames: Scenario["allianceNames"]
  onSelect: (hex: Hex) => void
  /** `undefined` entfernt eine Angabe */
  onChange: (change: Partial<TileSetup>) => void
}) {
  const { t, locale } = useLanguage()
  const text = t.simulator.tile

  if (!selected) {
    return (
      <section className="panel-card flex flex-col gap-3 p-5">
        <CornerGems />
        <h2 className="eyebrow text-trim-500">{text.title}</h2>
        <p className="text-sm text-ink-muted">{text.none}</p>
      </section>
    )
  }

  const { terrain, feature, watchtower } = tile
  const values = terrain ? getTerrain(terrain) : null
  const conflict = watchtower ? buildConflict(tile) : null
  const tower = watchtower ? getWatchtowerStats(watchtower.level) : null
  const number = new Intl.NumberFormat(locale)
  const factor = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const signed = new Intl.NumberFormat(locale, { signDisplay: "exceptZero" })

  return (
    <section aria-live="polite" className="panel-card flex flex-col gap-4 p-5">
      <CornerGems />
      <h2 className="eyebrow text-trim-500">{text.title}</h2>

      <div className="flex items-center gap-3">
        <MapPin aria-hidden="true" className="size-6 text-gold-500" />
        <span className="font-display text-3xl font-bold text-gold-400">
          {formatHex(selected)}
        </span>
        <span className="ml-auto text-right text-xs text-ink-muted">
          {text.column} {columnLabel(selected.col)} · {text.row}{" "}
          {selected.row + 1}
        </span>
      </div>

      <div className="flex items-end gap-2">
        <span
          aria-hidden="true"
          className="mb-2.5 size-5 shrink-0 rounded-sm border border-black/25 clean:mb-2"
          style={{
            background: terrain ? terrainStyles[terrain].fill : "transparent",
          }}
        />
        <SelectField
          label={text.terrain}
          value={terrain ?? NONE}
          className="flex-1"
          options={[
            { value: NONE, label: text.noTerrain },
            ...terrains.map((item) => ({
              value: item.id,
              label: t.simulator.terrains[item.id],
            })),
          ]}
          onChange={(value) =>
            onChange({
              terrain: value === NONE ? undefined : (value as TerrainId),
            })
          }
        />
      </div>

      {values && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {values.passable ? (
            <>
              <Value label={text.movementCost} value={values.movementCost} />
              <Value label={text.points} value={signed.format(values.points)} />
              <Value
                label={text.attack}
                value={`× ${factor.format(values.attack ?? 0)}`}
              />
              <Value
                label={text.defense}
                value={`× ${factor.format(values.defense ?? 0)}`}
              />
              <div className="col-span-2">
                <Value
                  label={text.watchtower}
                  value={values.buildable ? text.buildable : text.notBuildable}
                />
              </div>
            </>
          ) : (
            <p className="col-span-2 text-ink-soft">{text.impassable}</p>
          )}
        </dl>
      )}

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <SelectField
          label={text.feature}
          value={feature ?? NONE}
          options={[
            { value: NONE, label: text.noFeature },
            ...featureIds.map((id) => ({
              value: id,
              label: t.simulator.features.names[id],
            })),
          ]}
          onChange={(value) =>
            onChange({
              feature: value === NONE ? undefined : (value as FeatureId),
            })
          }
        />
        {feature && (
          <p className="-mt-1 text-xs text-ink-faint">
            {t.simulator.features.effects[feature]}
          </p>
        )}

        <div className="flex items-end gap-2">
          <span
            aria-hidden="true"
            className="mb-2.5 size-5 shrink-0 rounded-full border-2 border-white/80 clean:mb-2"
            style={{
              background: watchtower
                ? allianceStyles[watchtower.alliance].fill
                : "transparent",
            }}
          />
          <SelectField
            label={text.tower}
            value={watchtower ? String(watchtower.alliance) : NONE}
            className="flex-1"
            options={[
              { value: NONE, label: text.noTower },
              ...allianceSlots.map((slot) => ({
                value: String(slot),
                label: allianceName(allianceNames, slot, t),
              })),
            ]}
            onChange={(value) =>
              onChange({
                watchtower:
                  value === NONE
                    ? undefined
                    : {
                        alliance: Number(value) as AllianceSlot,
                        level: watchtower?.level ?? 1,
                      },
              })
            }
          />
          {watchtower && (
            <SelectField
              label={text.level}
              value={String(watchtower.level)}
              className="w-24"
              options={watchtowerLevels.map((level) => ({
                value: String(level),
                label: String(level),
              }))}
              onChange={(value) =>
                onChange({
                  watchtower: {
                    ...watchtower,
                    level: Number(value) as WatchtowerLevel,
                  },
                })
              }
            />
          )}
        </div>

        {conflict && (
          <p
            role="alert"
            className="flex gap-2 rounded-lg border border-red-500/50 bg-red-500/10 p-2.5 text-xs leading-5 text-ink clean:rounded-md"
          >
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-red-500"
            />
            {text.conflicts[conflict]}
          </p>
        )}

        {tower && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <Value
              label={text.territory}
              value={text.tiles(number.format(tower.tilesCovered))}
            />
            <Value
              label={text.towerDefense}
              value={`× ${factor.format(tower.defense)}`}
            />
            <Value
              label={text.vision}
              value={text.tiles(number.format(tower.vision))}
            />
            <Value
              label={text.maxTroops}
              value={number.format(tower.maxTroops)}
            />
          </dl>
        )}
      </div>

      <div>
        <h3 className="text-sm text-ink-muted">{text.neighbors}</h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {mapNeighbors(layout, selected).map((hex) => (
            <li key={formatHex(hex)}>
              <button
                type="button"
                onClick={() => onSelect(hex)}
                className="cursor-pointer rounded-full border border-trim-800 bg-panel px-2.5 py-0.5 text-xs font-medium text-ink-soft transition-colors hover:border-trim-700 hover:text-gold-400 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none clean:rounded-md"
              >
                {formatHex(hex)}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="border-t border-line pt-3 text-xs leading-5 text-ink-faint">
        {text.source}
      </p>
    </section>
  )
}

function Value({
  label,
  value,
}: {
  label: string
  value: string | number | null
}) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="font-medium text-ink tabular-nums">{value ?? "–"}</dd>
    </div>
  )
}
