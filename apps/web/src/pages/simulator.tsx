import { AlertTriangle, Info, Redo2, Search, Trash2, Undo2 } from "lucide-react"
import { useEffect, useId, useMemo, useState, type FormEvent } from "react"

import { AllianceSettings } from "@/components/conquest/alliance-settings"
import {
  BuildingPalette,
  type BuildChoice,
} from "@/components/conquest/building-palette"
import {
  allianceStyles,
  FEATURE_BADGE,
} from "@/components/conquest/building-style"
import { HexMap, type DrawHandlers } from "@/components/conquest/hex-map"
import { ScenarioFile } from "@/components/conquest/scenario-file"
import { TerrainPalette } from "@/components/conquest/terrain-palette"
import { TerritorySummary } from "@/components/conquest/territory-summary"
import { terrainStyles } from "@/components/conquest/terrain-style"
import { TileDetails } from "@/components/conquest/tile-details"
import { useScenarioEditor } from "@/components/conquest/use-scenario-editor"
import { Segmented } from "@/components/segmented"
import { StatIcon } from "@/components/stat-icon"
import { useLanguage } from "@/i18n/language-provider"
import {
  brushArea,
  brushRadii,
  buildingSummary,
  connectedArea,
  terrainCounts,
  type BrushRadius,
} from "@/lib/conquest/editor"
import { columnLabel, formatHex, parseHex, type Hex } from "@/lib/conquest/hex"
import {
  isOnMap,
  mapBounds,
  mapTiles,
  type MapLayout,
} from "@/lib/conquest/map"
import type { TileSetup, Watchtower } from "@/lib/conquest/scenario"
import type { TerrainId } from "@/lib/conquest/terrain"
import { computeTerritory } from "@/lib/conquest/territory"
import { getWatchtowerStats } from "@/lib/conquest/watchtower"
import { getTool } from "@/tools"

const LABELS_KEY = "conquest-map-labels"
const TERRITORY_KEY = "conquest-map-territory"

type Tool = "view" | "paint" | "fill" | "build"
type PaletteKind = "terrain" | "buildings"
const tools: Tool[] = ["view", "paint", "fill", "build"]

export function Simulator() {
  const { t } = useLanguage()
  const Icon = getTool("simulator").icon
  const [picked, setSelected] = useState<Hex | null>(null)
  const [showLabels, setShowLabels] = useStoredFlag(LABELS_KEY, true)
  const [showTerritory, setShowTerritory] = useStoredFlag(TERRITORY_KEY, true)

  const { scenario, dispatch, canUndo, canRedo } = useScenarioEditor()
  // Die Kartengröße steht in der Datei; geladene Karten bringen ihre mit
  const layout = scenario.layout
  // Nach dem Laden einer kleineren Karte kann das gewählte Feld fehlen
  const selected = picked && isOnMap(layout, picked) ? picked : null
  const [tool, setTool] = useState<Tool>("view")
  const [brush, setBrush] = useState<BrushRadius>(0)
  const [terrain, setTerrain] = useState<TerrainId | null>("grassland")
  const [build, setBuild] = useState<BuildChoice>("watchtower")
  const [tower, setTower] = useState<Watchtower>(() => ({
    alliance: scenario.ownAlliance ?? 1,
    level: 1,
  }))
  // Welche Auswahl in der Seitenleiste steht; Malen/Füllen und Bauen
  // schalten sie mit um
  const [palette, setPalette] = useState<PaletteKind>("terrain")
  const summary = buildingSummary(scenario)
  // Nur neu berechnen, wenn sich die Karte ändert – die Karte zeichnet
  // dann nur die Felder neu, deren Gebiet sich geändert hat
  const territory = useMemo(() => computeTerritory(scenario), [scenario])
  const selectedTile = selected
    ? scenario.tiles[formatHex(selected)]
    : undefined

  const chooseTool = (next: Tool) => {
    setTool(next)
    if (next === "build") setPalette("buildings")
    else if (next !== "view") setPalette("terrain")
  }

  const choosePalette = (next: PaletteKind) => {
    setPalette(next)
    if (tool === "view") return
    if (next === "buildings") setTool("build")
    else if (tool === "build") setTool("paint")
  }

  const buildChange = (): Partial<TileSetup> =>
    build === "watchtower"
      ? { watchtower: { ...tower } }
      : build === "remove"
        ? { watchtower: undefined, feature: undefined }
        : { feature: build }

  const buildDraw: DrawHandlers = {
    color:
      build === "watchtower"
        ? allianceStyles[tower.alliance].fill
        : build === "remove"
          ? null
          : FEATURE_BADGE,
    // Beim Turm zeigt die Vorschau das Gebiet, das er abdecken würde
    area: build === "watchtower",
    preview: (hex) =>
      build === "watchtower"
        ? brushArea(layout, hex, getWatchtowerStats(tower.level).territory)
        : [hex],
    onStart: (hex) => {
      dispatch({ type: "stroke-start" })
      dispatch({ type: "update", hex, change: buildChange() })
      setSelected(hex)
    },
    onDraw: () => {},
    onEnd: () => dispatch({ type: "stroke-end" }),
  }

  const draw: DrawHandlers | undefined =
    tool === "view"
      ? undefined
      : tool === "build"
        ? buildDraw
        : {
            color: terrain ? terrainStyles[terrain].fill : null,
            preview: (hex) =>
              tool === "fill"
                ? connectedArea(scenario, hex)
                : brushArea(layout, hex, brush),
            onStart: (hex) => {
              dispatch({ type: "stroke-start" })
              // Füllen wirkt nur auf das Feld, auf dem der Klick beginnt
              if (tool === "fill") dispatch({ type: "fill", hex, terrain })
            },
            onDraw: (hexes) => {
              if (tool !== "paint") return
              dispatch({
                type: "paint",
                hexes: hexes.flatMap((hex) => brushArea(layout, hex, brush)),
                terrain,
              })
            },
            onEnd: () => dispatch({ type: "stroke-end" }),
          }

  const pickTerrain = (next: TerrainId | null) => {
    setTerrain(next)
    if (tool !== "paint" && tool !== "fill") chooseTool("paint")
  }

  const pickBuild = (next: BuildChoice) => {
    setBuild(next)
    if (tool !== "build") chooseTool("build")
  }

  // Gebiet des gewählten Turms anzeigen
  const selectedTower = selectedTile?.watchtower
  const towerArea =
    selected && selectedTower
      ? {
          hexes: brushArea(
            layout,
            selected,
            getWatchtowerStats(selectedTower.level).territory
          ),
          color: allianceStyles[selectedTower.alliance].fill,
        }
      : undefined

  const brushLabel = (radius: BrushRadius) =>
    t.simulator.brush.size(1 + 3 * radius * (radius + 1))

  return (
    <main className="relative flex-1">
      {/* Breiter als die übrigen Seiten: Auf großen Bildschirmen zeigt die Karte mehr */}
      <section className="mx-auto max-w-[150rem] px-4 py-14 sm:px-6 lg:py-20">
        <header className="text-center">
          <div className="mx-auto mb-7 emblem size-16">
            <Icon aria-hidden="true" className="size-8" />
          </div>
          <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
            {t.tools.simulator.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg">
            {t.simulator.intro}
          </p>
        </header>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[1fr_19rem]">
          {/* Karte mit Werkzeugen */}
          {/* Bleibt beim Scrollen der Seitenleiste im Blick */}
          <section className="panel-card flex min-w-0 flex-col gap-4 p-4 sm:p-6 lg:sticky lg:top-20">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Segmented
                label={t.simulator.tools.label}
                value={tool}
                options={tools.map((id) => ({
                  value: id,
                  label: t.simulator.tools[id],
                  title: t.simulator.tools.hints[id],
                }))}
                onChange={chooseTool}
              />

              {tool === "paint" && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-ink-soft">
                    {t.simulator.brush.label}
                  </span>
                  <Segmented
                    label={t.simulator.brush.label}
                    value={String(brush)}
                    options={brushRadii.map((radius) => ({
                      value: String(radius),
                      label: String(1 + 3 * radius * (radius + 1)),
                      title: brushLabel(radius),
                    }))}
                    onChange={(value) => setBrush(Number(value) as BrushRadius)}
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  className="knob disabled:pointer-events-none disabled:opacity-40"
                  aria-label={t.simulator.undo}
                  title={t.simulator.undo}
                  disabled={!canUndo}
                  onClick={() => dispatch({ type: "undo" })}
                >
                  <Undo2 aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  className="knob disabled:pointer-events-none disabled:opacity-40"
                  aria-label={t.simulator.redo}
                  title={t.simulator.redo}
                  disabled={!canRedo}
                  onClick={() => dispatch({ type: "redo" })}
                >
                  <Redo2 aria-hidden="true" className="size-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:ml-auto">
                <ViewToggle
                  label={t.simulator.territory.title}
                  value={showTerritory}
                  showTitle={t.simulator.showTerritory}
                  hideTitle={t.simulator.hideTerritory}
                  onChange={setShowTerritory}
                />
                <ViewToggle
                  label={t.simulator.coordinates}
                  value={showLabels}
                  showTitle={t.simulator.showCoordinates}
                  hideTitle={t.simulator.hideCoordinates}
                  onChange={setShowLabels}
                />
              </div>
            </div>

            <HexMap
              layout={layout}
              tiles={scenario.tiles}
              showLabels={showLabels}
              selected={selected}
              onSelect={setSelected}
              draw={draw}
              ownAlliance={scenario.ownAlliance}
              allianceNames={scenario.allianceNames}
              area={towerArea}
              territory={showTerritory ? territory : undefined}
            />

            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="max-w-xl text-xs leading-5 text-ink-faint">
                {t.simulator.map.hints[tool]}
              </p>
              <TileSearch layout={layout} onFound={setSelected} />
            </div>
          </section>

          {/* Seitenleiste */}
          <aside className="flex flex-col gap-6">
            <section className="panel-card flex flex-col gap-4 p-5">
              <Segmented
                label={t.simulator.palette.label}
                value={palette}
                options={[
                  {
                    value: "terrain",
                    label: t.simulator.palette.terrain,
                    title: t.simulator.palette.terrain,
                  },
                  {
                    value: "buildings",
                    label: t.simulator.palette.buildings,
                    title: t.simulator.palette.buildings,
                  },
                ]}
                onChange={choosePalette}
                className="self-start"
              />
              <p className="-mt-1 text-xs leading-5 text-ink-faint">
                {palette === "terrain"
                  ? t.simulator.palette.hint
                  : t.simulator.buildings.hint}
              </p>
              {palette === "terrain" ? (
                <TerrainPalette
                  active={terrain}
                  counts={terrainCounts(scenario)}
                  onPick={pickTerrain}
                />
              ) : (
                <BuildingPalette
                  choice={build}
                  tower={tower}
                  allianceNames={scenario.allianceNames}
                  summary={summary}
                  onChoice={pickBuild}
                  onTower={setTower}
                />
              )}
            </section>
            <TileDetails
              layout={layout}
              selected={selected}
              tile={selectedTile ?? {}}
              claim={
                selected ? territory.claims[formatHex(selected)] : undefined
              }
              allianceNames={scenario.allianceNames}
              onSelect={setSelected}
              onChange={(change) =>
                selected && dispatch({ type: "update", hex: selected, change })
              }
            />
            <TerritorySummary
              territory={territory}
              towers={summary.towers}
              allianceNames={scenario.allianceNames}
              ownAlliance={scenario.ownAlliance}
              onSelect={(hex) => {
                chooseTool("view")
                setSelected(hex)
              }}
            />
            <AllianceSettings
              names={scenario.allianceNames}
              ownAlliance={scenario.ownAlliance}
              towers={summary.towers}
              onChange={(change) => dispatch({ type: "meta", change })}
            />
            <ScenarioFile
              scenario={scenario}
              onLoad={(loaded) => dispatch({ type: "load", scenario: loaded })}
              onRename={(name) => dispatch({ type: "meta", change: { name } })}
            />
            <MapInfo
              layout={layout}
              filled={
                Object.values(scenario.tiles).filter((tile) => tile.terrain)
                  .length
              }
              empty={Object.keys(scenario.tiles).length === 0}
              conflicts={summary.conflicts}
              onSelect={(hex) => {
                chooseTool("view")
                setSelected(hex)
              }}
              onClear={() => {
                if (window.confirm(t.simulator.info.clearConfirm)) {
                  dispatch({ type: "clear" })
                }
              }}
            />
          </aside>
        </div>
      </section>
    </main>
  )
}

/* ------------------------------------------------------------------ */
/* An/Aus-Schalter für die Kartenanzeige                               */
/* ------------------------------------------------------------------ */

function ViewToggle({
  label,
  value,
  showTitle,
  hideTitle,
  onChange,
}: {
  label: string
  value: boolean
  showTitle: string
  hideTitle: string
  onChange: (value: boolean) => void
}) {
  const { t } = useLanguage()
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-ink-soft">{label}</span>
      <Segmented
        label={label}
        value={value ? "on" : "off"}
        options={[
          { value: "on", label: t.simulator.on, title: showTitle },
          { value: "off", label: t.simulator.off, title: hideTitle },
        ]}
        onChange={(next) => onChange(next === "on")}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Feldsuche                                                          */
/* ------------------------------------------------------------------ */

function TileSearch({
  layout,
  onFound,
}: {
  layout: MapLayout
  onFound: (hex: Hex) => void
}) {
  const { t } = useLanguage()
  const id = useId()
  const [text, setText] = useState("")
  const [invalid, setInvalid] = useState(false)
  const { first, last } = mapBounds(layout)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const hex = parseHex(text)
    if (hex && isOnMap(layout, hex)) {
      setInvalid(false)
      setText(formatHex(hex))
      onFound(hex)
    } else {
      setInvalid(true)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="text-sm text-ink-soft">
          {t.simulator.search.label}
        </label>
        <input
          id={id}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setInvalid(false)
          }}
          placeholder={t.simulator.search.placeholder}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          autoComplete="off"
          spellCheck={false}
          className="field w-32 cursor-text pr-3 uppercase placeholder:normal-case"
        />
        <button
          type="submit"
          className="knob"
          aria-label={t.simulator.search.submit}
          title={t.simulator.search.submit}
        >
          <Search aria-hidden="true" className="size-4" />
        </button>
      </div>
      {invalid && (
        <p
          id={`${id}-error`}
          role="alert"
          className="max-w-xs text-xs text-ink-soft"
        >
          {t.simulator.search.invalid(first, last)}
        </p>
      )}
    </form>
  )
}

/* ------------------------------------------------------------------ */
/* Kartenübersicht mit Fortschritt                                    */
/* ------------------------------------------------------------------ */

function MapInfo({
  layout,
  filled,
  empty,
  conflicts,
  onSelect,
  onClear,
}: {
  layout: MapLayout
  filled: number
  empty: boolean
  /** Türme an Stellen, an denen laut Wiki keiner stehen kann */
  conflicts: Hex[]
  onSelect: (hex: Hex) => void
  onClear: () => void
}) {
  const { t, locale } = useLanguage()
  const { first, last } = mapBounds(layout)
  const tileCount = mapTiles(layout).length
  const number = new Intl.NumberFormat(locale)

  return (
    <section className="panel-card flex flex-col gap-3 p-5 text-sm">
      <h2 className="eyebrow text-trim-500">{t.simulator.info.title}</h2>

      <div>
        <p className="font-medium text-ink">
          {t.simulator.info.progress(
            number.format(filled),
            number.format(tileCount)
          )}
        </p>
        <div
          role="progressbar"
          aria-label={t.simulator.info.progressLabel}
          aria-valuemin={0}
          aria-valuemax={tileCount}
          aria-valuenow={filled}
          className="mt-2 h-2 overflow-hidden rounded-full bg-royal"
        >
          <div
            className="h-full rounded-full bg-gold-500 transition-[width]"
            style={{ width: `${(filled / tileCount) * 100}%` }}
          />
        </div>
      </div>

      <ul className="flex flex-col gap-1 text-ink-soft">
        <li className="flex items-center gap-2">
          <StatIcon name="columns" className="size-3.5" />
          {t.simulator.info.columns(
            columnLabel(0),
            columnLabel(layout.columns - 1),
            layout.columns
          )}
        </li>
        <li className="flex items-center gap-2">
          <StatIcon name="rows" className="size-3.5" />
          {t.simulator.info.rows(layout.rows)}
        </li>
        <li className="flex items-center gap-2">
          <StatIcon name="tiles" className="size-3.5" />
          {t.simulator.info.tiles(number.format(tileCount))} · {first}–{last}
        </li>
      </ul>

      {conflicts.length > 0 && (
        <div className="flex flex-col gap-2 rounded-md border border-red-500/50 bg-red-500/10 p-2.5 text-xs leading-5 text-ink">
          <p className="flex gap-2">
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-red-500"
            />
            {t.simulator.info.conflicts(
              conflicts.length,
              number.format(conflicts.length)
            )}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {conflicts.map((hex) => (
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
          </ul>
        </div>
      )}

      <p className="flex gap-2 text-xs leading-5 text-ink-faint">
        <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        {t.simulator.info.saved}
      </p>

      <button
        type="button"
        onClick={onClear}
        disabled={empty}
        className="inline-flex cursor-pointer items-center gap-2 self-start text-xs text-ink-muted underline decoration-trim-800 underline-offset-2 hover:text-gold-400 disabled:pointer-events-none disabled:opacity-40"
      >
        <Trash2 aria-hidden="true" className="size-3.5" />
        {t.simulator.info.clear}
      </button>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Einstellung im Browser merken                                       */
/* ------------------------------------------------------------------ */

function useStoredFlag(key: string, fallback: boolean) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? fallback : saved === "true"
    } catch {
      return fallback
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, String(value))
    } catch {
      // Speichern ist optional, z. B. im privaten Modus nicht möglich
    }
  }, [key, value])

  return [value, setValue] as const
}

export default Simulator
