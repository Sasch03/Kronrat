/**
 * Seitenleiste: das ausgewählte Feld mit Gelände, Sonderfeld, Wachturm,
 * Spielwerten und Nachbarn.
 */

import { AlertTriangle, MapPin, Swords } from "lucide-react"

import { SelectField } from "@/components/select-field"
import { StatIcon } from "@/components/stat-icon"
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
import type { TileClaim } from "@/lib/conquest/territory"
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
  claim,
  allianceNames,
  onSelect,
  onChange,
}: {
  layout: MapLayout
  selected: Hex | null
  tile: TileSetup
  /** Gebiet, zu dem das Feld gehört; fehlt = keinem */
  claim: TileClaim | undefined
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

      <ClaimInfo
        claim={claim}
        allianceNames={allianceNames}
        onSelect={onSelect}
      />

      <div className="flex items-end gap-2">
        <span
          aria-hidden="true"
          className="mb-2 size-5 shrink-0 rounded-sm border border-black/25"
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
              <Value
                icon="movementcost"
                label={text.movementCost}
                value={values.movementCost}
              />
              <Value
                icon="points"
                label={text.points}
                value={signed.format(values.points)}
              />
              <Value
                icon="attack"
                label={text.attack}
                value={`× ${factor.format(values.attack ?? 0)}`}
              />
              <Value
                icon="defense"
                label={text.defense}
                value={`× ${factor.format(values.defense ?? 0)}`}
              />
              <div className="col-span-2">
                <Value
                  icon="watchtower"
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
            className="mb-2 size-5 shrink-0 rounded-full border-2 border-white/80"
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
            className="flex gap-2 rounded-md border border-red-500/50 bg-red-500/10 p-2.5 text-xs leading-5 text-ink"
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
              icon="territory"
              label={text.territory}
              value={text.tiles(number.format(tower.tilesCovered))}
            />
            <Value
              icon="towerdefense"
              label={text.towerDefense}
              value={`× ${factor.format(tower.defense)}`}
            />
            <Value
              icon="vision"
              label={text.vision}
              value={text.tiles(number.format(tower.vision))}
            />
            <Value
              icon="maxtroops"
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
                className="cursor-pointer rounded-md border border-trim-800 bg-panel px-2.5 py-0.5 text-xs font-medium text-ink-soft transition-colors hover:border-trim-700 hover:text-gold-400 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none"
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

/** Zu welchem Gebiet das Feld gehört und welche Türme es halten */
function ClaimInfo({
  claim,
  allianceNames,
  onSelect,
}: {
  claim: TileClaim | undefined
  allianceNames: Scenario["allianceNames"]
  onSelect: (hex: Hex) => void
}) {
  const { t, locale } = useLanguage()
  const text = t.simulator.tile.claim
  const list = new Intl.ListFormat(locale, { type: "conjunction" })

  if (!claim) {
    return (
      <p className="text-sm text-ink-muted">
        {text.label} {text.none}
      </p>
    )
  }

  const towers = claim.towers.map((hex) => (
    <button
      key={formatHex(hex)}
      type="button"
      onClick={() => onSelect(hex)}
      className="cursor-pointer font-medium text-ink underline decoration-trim-800 underline-offset-2 hover:text-gold-400"
    >
      {formatHex(hex)}
    </button>
  ))
  // Turmkoordinaten als Knöpfe, durch Kommas getrennt
  const towerList = towers.flatMap((button, index) =>
    index === 0 ? [button] : [<span key={`sep-${index}`}>, </span>, button]
  )
  const contested = claim.status === "contested"
  return (
    <div
      className={
        "flex gap-2.5 rounded-md border p-2.5 text-sm leading-5 " +
        (contested
          ? "border-red-500/50 bg-red-500/10"
          : "border-trim-800 bg-panel-raised")
      }
    >
      {contested ? (
        <Swords
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-red-500"
        />
      ) : (
        <span
          aria-hidden="true"
          className="mt-1 size-3 shrink-0 rounded-full"
          style={{ background: allianceStyles[claim.alliance].fill }}
        />
      )}
      <div className="min-w-0">
        <p className="font-medium text-ink">
          {contested
            ? text.contested(
                list.format(
                  claim.alliances.map((slot) =>
                    allianceName(allianceNames, slot, t)
                  )
                )
              )
            : `${text.label} ${allianceName(allianceNames, claim.alliance, t)}`}
        </p>
        <p className="text-xs text-ink-muted">
          {text.towers(claim.level, claim.towers.length)} {towerList}
        </p>
      </div>
    </div>
  )
}

function Value({
  icon,
  label,
  value,
}: {
  /** Schlüssel für StatIcon */
  icon: string
  label: string
  value: string | number | null
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-ink-muted">
        <StatIcon name={icon} className="size-3.5" />
        {label}
      </dt>
      <dd className="font-medium text-ink tabular-nums">{value ?? "–"}</dd>
    </div>
  )
}
