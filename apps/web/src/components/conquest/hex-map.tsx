/**
 * Sechseck-Karte des Eroberungsevents.
 *
 * Ansehen: Ziehen verschiebt die Karte, ein Klick wählt ein Feld.
 * Malen und Bauen: Drücken und Ziehen liefert die überstrichenen Felder;
 * verschoben wird dann mit der mittleren Maustaste oder den Scrollleisten.
 * Zoom immer über die Knöpfe oder Strg + Mausrad.
 */

import { Castle, Maximize, Minus, Plus } from "lucide-react"
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react"

import { useLanguage } from "@/i18n/language-provider"
import {
  formatHex,
  hexAtPoint,
  hexCenter,
  hexCorners,
  hexLine,
  parseHex,
  neighbors as hexNeighbors,
  sameHex,
  type Hex,
} from "@/lib/conquest/hex"
import {
  isOnMap,
  mapNeighbors,
  mapSize,
  mapTiles,
  type MapLayout,
} from "@/lib/conquest/map"
import {
  allianceSlots,
  type AllianceSlot,
  type FeatureId,
  type Scenario,
} from "@/lib/conquest/scenario"
import type { TerrainId } from "@/lib/conquest/terrain"
import { claimOwner, type Territory } from "@/lib/conquest/territory"
import { buildConflict } from "@/lib/conquest/watchtower"

import {
  allianceStyles,
  CONFLICT_COLOR,
  FEATURE_BADGE,
  featureIcons,
} from "./building-style"
import { TERRAIN_STROKE, terrainStyles } from "./terrain-style"

/** Kantenlänge eines Felds in Kartenpunkten; der Zoom skaliert sie */
const SIZE = 30
/** Rand um das Raster; in seinen Ecken stehen die Festungen der Allianzen */
const FRAME = 56
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2
const ZOOM_STEP = 1.25
/** Ab dieser Strecke in Pixeln gilt ein Klick als Verschieben */
const DRAG_THRESHOLD = 5
/** Deckkraft der Allianzfarbe auf Gebietsfeldern; das Gelände bleibt sichtbar */
const TERRITORY_OPACITY = 0.32
/** Gebietsgrenzen liegen etwas innerhalb des Felds, damit sich die Grenzen
 * zweier Allianzen nicht überdecken */
const BORDER_INSET = 0.86
const CONTESTED_PATTERN = "conquest-contested"

export type DrawHandlers = {
  /** Felder, die der Pinsel an dieser Stelle trifft – für die Vorschau */
  preview: (hex: Hex) => Hex[]
  /** Farbe der Vorschau; null = Radierer */
  color: string | null
  /** Vorschau als helle Fläche statt deckend, z. B. für Turmgebiete */
  area?: boolean
  onStart: (hex: Hex) => void
  onDraw: (hexes: Hex[]) => void
  onEnd: () => void
}

type HexMapProps = {
  layout: MapLayout
  tiles: Scenario["tiles"]
  showLabels: boolean
  selected: Hex | null
  onSelect: (hex: Hex) => void
  /** Gesetzt = Malmodus */
  draw?: DrawHandlers
  /** Eigene Allianz: ihre Türme bekommen einen zusätzlichen Ring */
  ownAlliance: AllianceSlot | null
  /** Namen der Allianzen: Festungen mit Namen erscheinen in Allianzfarbe */
  allianceNames: Scenario["allianceNames"]
  /** Hervorgehobene Fläche, z. B. das Gebiet des gewählten Turms */
  area?: { hexes: Hex[]; color: string }
  /** Gesetzt = Allianzgebiete einfärben und umranden */
  territory?: Territory
}

export function HexMap({
  layout,
  tiles,
  showLabels,
  selected,
  onSelect,
  draw,
  ownAlliance,
  allianceNames,
  area,
  territory,
}: HexMapProps) {
  const { t, locale } = useLanguage()
  const viewport = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [zoom, setZoom] = useState(1)
  const grid = mapSize(layout, SIZE)
  // Ganze Zeichenfläche: Raster und Rand. Koordinaten bleiben wie im Raster,
  // der Rand liegt bei negativen Werten bzw. jenseits der Rasterbreite
  const width = grid.width + 2 * FRAME
  const height = grid.height + 2 * FRAME

  /* -------------------------------------------------------------- */
  /* Zoom: der Punkt unter der Bildmitte (oder dem Mauszeiger) bleibt */
  /* -------------------------------------------------------------- */

  const anchor = useRef<{ x: number; y: number; px: number; py: number }>(null)

  const zoomTo = (next: number, at?: { x: number; y: number }) => {
    const element = viewport.current
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next))
    if (!element || clamped === zoom) return
    const px = at?.x ?? element.clientWidth / 2
    const py = at?.y ?? element.clientHeight / 2
    anchor.current = {
      x: (element.scrollLeft + px) / zoom,
      y: (element.scrollTop + py) / zoom,
      px,
      py,
    }
    setZoom(clamped)
  }

  useLayoutEffect(() => {
    const element = viewport.current
    const point = anchor.current
    if (!element || !point) return
    element.scrollLeft = point.x * zoom - point.px
    element.scrollTop = point.y * zoom - point.py
    anchor.current = null
  }, [zoom])

  const fitMap = () => {
    const element = viewport.current
    if (!element) return
    anchor.current = null
    setZoom(
      Math.max(
        MIN_ZOOM,
        Math.min(element.clientWidth / width, element.clientHeight / height)
      )
    )
  }

  // Strg/⌘ + Mausrad zoomt; ohne Taste scrollt die Seite wie gewohnt
  const zoomRef = useRef(zoomTo)
  useEffect(() => {
    zoomRef.current = zoomTo
  })
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const box = element.getBoundingClientRect()
      const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP
      zoomRef.current(zoomFactor(element) * factor, {
        x: event.clientX - box.left,
        y: event.clientY - box.top,
      })
    }
    element.addEventListener("wheel", onWheel, { passive: false })
    return () => element.removeEventListener("wheel", onWheel)
  }, [])

  /* -------------------------------------------------------------- */
  /* Ausgewähltes Feld sichtbar halten, z. B. nach der Feldsuche      */
  /* -------------------------------------------------------------- */

  useEffect(() => {
    const element = viewport.current
    if (!element || !selected) return
    const scale = zoomFactor(element)
    const { x, y } = hexCenter(selected, SIZE)
    const margin = SIZE * 2 * scale
    const left = (x + FRAME) * scale
    const top = (y + FRAME) * scale
    const visible =
      left > element.scrollLeft + margin &&
      left < element.scrollLeft + element.clientWidth - margin &&
      top > element.scrollTop + margin &&
      top < element.scrollTop + element.clientHeight - margin
    if (!visible) {
      element.scrollTo({
        left: left - element.clientWidth / 2,
        top: top - element.clientHeight / 2,
        behavior: "smooth",
      })
    }
  }, [selected])

  /* -------------------------------------------------------------- */
  /* Zeiger: Verschieben, Auswählen oder Malen                        */
  /* -------------------------------------------------------------- */

  /** Feld unter dem Zeiger, null außerhalb der Karte */
  const hexAt = (event: PointerEvent): Hex | null => {
    const box = svg.current?.getBoundingClientRect()
    if (!box) return null
    const scale = box.width / width
    const hex = hexAtPoint(
      (event.clientX - box.left) / scale - FRAME,
      (event.clientY - box.top) / scale - FRAME,
      SIZE
    )
    return isOnMap(layout, hex) ? hex : null
  }

  const pan = useRef<{
    id: number
    x: number
    y: number
    left: number
    top: number
    moved: boolean
    /** Kurzer Klick ohne Verschieben wählt dieses Feld */
    hex: Hex | null
  }>(null)
  const stroke = useRef<{ id: number; last: Hex }>(null)
  const [dragging, setDragging] = useState(false)
  const [hovered, setHovered] = useState<Hex | null>(null)

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const element = event.currentTarget
    const middle = event.button === 1
    if (event.button !== 0 && !middle) return

    if (draw && !middle) {
      const hex = hexAt(event)
      if (!hex) return
      element.setPointerCapture(event.pointerId)
      stroke.current = { id: event.pointerId, last: hex }
      draw.onStart(hex)
      draw.onDraw([hex])
      return
    }

    if (middle) event.preventDefault()
    pan.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: element.scrollLeft,
      top: element.scrollTop,
      moved: false,
      hex: middle ? null : hexAt(event),
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const line = stroke.current
    if (draw && line && line.id === event.pointerId) {
      const hex = hexAt(event)
      if (hex && !sameHex(hex, line.last)) {
        draw.onDraw(
          hexLine(line.last, hex)
            .slice(1)
            .filter((h) => isOnMap(layout, h))
        )
        line.last = hex
      }
    }

    if (draw) {
      const hex = hexAt(event)
      if (
        (hex === null) !== (hovered === null) ||
        (hex && hovered && !sameHex(hex, hovered))
      ) {
        setHovered(hex)
      }
    }

    const state = pan.current
    if (!state || state.id !== event.pointerId) return
    const dx = event.clientX - state.x
    const dy = event.clientY - state.y
    if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    if (!state.moved) {
      state.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    event.currentTarget.scrollLeft = state.left - dx
    event.currentTarget.scrollTop = state.top - dy
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (stroke.current?.id === event.pointerId) {
      stroke.current = null
      draw?.onEnd()
    }
    const state = pan.current
    if (!state || state.id !== event.pointerId) return
    if (!state.moved && state.hex) onSelect(state.hex)
    pan.current = null
    setDragging(false)
  }

  const neighbors =
    selected && !draw && !area ? mapNeighbors(layout, selected) : []
  const preview = draw && hovered ? draw.preview(hovered) : []
  const percent = new Intl.NumberFormat(locale, { style: "percent" })

  return (
    <div className="relative">
      <div
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label={t.simulator.map.label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setHovered(null)}
        onMouseDown={(event) => {
          // Mittlere Maustaste: verschieben statt automatisch scrollen
          if (event.button === 1) event.preventDefault()
        }}
        data-zoom={zoom}
        // So hoch, dass Karte, Werkzeugleiste und Suche zusammen ins Fenster passen
        className={
          "h-[calc(100dvh-16rem)] min-h-80 touch-none overflow-auto overscroll-contain rounded-md border border-trim-800 bg-ground select-none focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none " +
          (dragging
            ? "cursor-grabbing"
            : draw
              ? "cursor-crosshair"
              : "cursor-grab")
        }
      >
        <svg
          ref={svg}
          role="img"
          aria-label={t.simulator.map.description(
            new Intl.NumberFormat(locale).format(mapTiles(layout).length)
          )}
          viewBox={`${-FRAME} ${-FRAME} ${width} ${height}`}
          width={width * zoom}
          height={height * zoom}
          className="mx-auto block"
        >
          <defs>
            {/* Umkämpfte Felder: rote Schraffur */}
            <pattern
              id={CONTESTED_PATTERN}
              width={10}
              height={10}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect
                width={10}
                height={10}
                fill={CONFLICT_COLOR}
                fillOpacity={0.12}
              />
              <rect
                width={4}
                height={10}
                fill={CONFLICT_COLOR}
                fillOpacity={0.5}
              />
            </pattern>
          </defs>

          <HexGrid
            layout={layout}
            tiles={tiles}
            claims={territory?.claims}
            showLabels={showLabels}
            hover={!draw}
            ownAlliance={ownAlliance}
          />

          {territory && (
            <TerritoryBorders layout={layout} claims={territory.claims} />
          )}

          <Fortresses
            width={grid.width}
            height={grid.height}
            names={allianceNames}
            ownAlliance={ownAlliance}
          />

          {/* Auswahl, Nachbarn und Pinselvorschau über dem Raster */}
          <g className="pointer-events-none">
            {!draw &&
              area?.hexes.map((hex) => (
                <HexShape
                  key={formatHex(hex)}
                  hex={hex}
                  fill={area.color}
                  stroke={area.color}
                  className="[stroke-width:1.5] [fill-opacity:0.22]"
                />
              ))}
            {neighbors.map((hex) => (
              <HexShape
                key={formatHex(hex)}
                hex={hex}
                className="fill-gold-400/10 stroke-gold-500/60 [stroke-width:1.5]"
              />
            ))}
            {selected && !draw && (
              <HexShape
                hex={selected}
                className="fill-gold-400/25 stroke-gold-400 [stroke-width:3]"
              />
            )}
            {preview.map((hex) => (
              <HexShape
                key={formatHex(hex)}
                hex={hex}
                fill={draw?.color ?? undefined}
                className={
                  !draw?.color
                    ? "fill-transparent stroke-white [stroke-width:2] [stroke-dasharray:6_4]"
                    : draw.area
                      ? "stroke-white [stroke-width:1.5] [fill-opacity:0.3]"
                      : "stroke-white [stroke-width:2] [fill-opacity:0.7]"
                }
              />
            ))}
          </g>
        </svg>
      </div>

      {/* Zoom-Knöpfe schweben über der Karte */}
      {/* Rechts mittig: In den Ecken stehen die Festungen */}
      <div className="absolute top-1/2 right-3 flex -translate-y-1/2 flex-col items-center gap-2">
        <button
          type="button"
          className="knob disabled:pointer-events-none disabled:opacity-40"
          aria-label={t.simulator.map.zoomIn}
          title={t.simulator.map.zoomIn}
          disabled={zoom >= MAX_ZOOM}
          onClick={() => zoomTo(zoom * ZOOM_STEP)}
        >
          <Plus aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          className="knob disabled:pointer-events-none disabled:opacity-40"
          aria-label={t.simulator.map.zoomOut}
          title={t.simulator.map.zoomOut}
          disabled={zoom <= MIN_ZOOM}
          onClick={() => zoomTo(zoom / ZOOM_STEP)}
        >
          <Minus aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          className="knob disabled:pointer-events-none disabled:opacity-40"
          aria-label={t.simulator.map.fit}
          title={t.simulator.map.fit}
          onClick={fitMap}
        >
          <Maximize aria-hidden="true" className="size-4" />
        </button>
        <span className="rounded-md bg-panel/90 px-1.5 py-0.5 text-xs text-ink-muted tabular-nums">
          {percent.format(zoom)}
        </span>
      </div>
    </div>
  )
}

function zoomFactor(element: HTMLElement): number {
  return Number(element.dataset.zoom) || 1
}

/* ------------------------------------------------------------------ */
/* Raster: über 2.000 Felder. Jedes Feld zeichnet sich nur neu, wenn   */
/* sich sein Gelände oder die Beschriftung ändert.                     */
/* ------------------------------------------------------------------ */

const corners = hexCorners(SIZE)

const HexGrid = memo(function HexGrid({
  layout,
  tiles,
  claims,
  showLabels,
  hover,
  ownAlliance,
}: {
  layout: MapLayout
  tiles: Scenario["tiles"]
  /** Fehlt = Gebiete ausgeblendet */
  claims: Territory["claims"] | undefined
  showLabels: boolean
  hover: boolean
  ownAlliance: AllianceSlot | null
}) {
  const cells = useMemo(
    () =>
      mapTiles(layout).map((hex) => {
        const { x, y } = hexCenter(hex, SIZE)
        return { label: formatHex(hex), x: round(x), y: round(y) }
      }),
    [layout]
  )

  return (
    <g className={hover ? "[&>g:hover]:opacity-80" : undefined}>
      {cells.map((cell) => {
        const tile = tiles[cell.label]
        const tower = tile?.watchtower
        return (
          <HexCell
            key={cell.label}
            {...cell}
            terrain={tile?.terrain}
            owner={claimOwner(claims?.[cell.label])}
            feature={tile?.feature}
            towerAlliance={tower?.alliance}
            towerLevel={tower?.level}
            own={tower !== undefined && tower.alliance === ownAlliance}
            conflict={tower !== undefined && buildConflict(tile) !== null}
            showLabel={showLabels}
          />
        )
      })}
    </g>
  )
})

const HexCell = memo(function HexCell({
  label,
  x,
  y,
  terrain,
  owner,
  feature,
  towerAlliance,
  towerLevel,
  own,
  conflict,
  showLabel,
}: {
  label: string
  x: number
  y: number
  terrain: TerrainId | undefined
  /** Gebiet, zu dem das Feld gehört */
  owner: AllianceSlot | "contested" | null
  feature: FeatureId | undefined
  towerAlliance: AllianceSlot | undefined
  towerLevel: number | undefined
  own: boolean
  conflict: boolean
  showLabel: boolean
}) {
  const style = terrain ? terrainStyles[terrain] : null
  const hasTower = towerAlliance !== undefined && towerLevel !== undefined
  const hasBuilding = hasTower || feature !== undefined
  // Mit Gebäude rückt die Koordinate nach oben, das Symbol in die Mitte
  const labelY = hasBuilding ? -15 : 0
  const symbolY = showLabel ? 7 : 0
  const both = hasTower && feature !== undefined
  return (
    <g data-hex={label} transform={`translate(${x} ${y})`}>
      {style ? (
        <polygon
          points={corners}
          fill={style.fill}
          stroke={TERRAIN_STROKE}
          strokeWidth={1.5}
        />
      ) : (
        <polygon
          points={corners}
          className="fill-panel-raised stroke-line [stroke-width:1.5]"
        />
      )}
      {owner !== null && (
        <polygon
          points={corners}
          fill={
            owner === "contested"
              ? `url(#${CONTESTED_PATTERN})`
              : allianceStyles[owner].fill
          }
          fillOpacity={owner === "contested" ? 1 : TERRITORY_OPACITY}
        />
      )}
      {showLabel && (
        <text
          y={labelY}
          textAnchor="middle"
          dominantBaseline="central"
          fill={style?.text}
          className={
            "pointer-events-none font-semibold" +
            (hasBuilding ? " text-[10px]" : " text-[11px]") +
            (style ? "" : " fill-ink-muted")
          }
        >
          {label}
        </text>
      )}
      {feature && (
        <FeatureBadge feature={feature} x={both ? 9 : 0} y={symbolY} />
      )}
      {hasTower && (
        <TowerBadge
          alliance={towerAlliance}
          level={towerLevel}
          own={own}
          conflict={conflict}
          x={both ? -9 : 0}
          y={symbolY}
        />
      )}
    </g>
  )
})

/* ------------------------------------------------------------------ */
/* Gebietsgrenzen: eine Linie überall dort, wo das Nachbarfeld nicht   */
/* zur selben Allianz gehört                                           */
/* ------------------------------------------------------------------ */

/** Ecke i eines Felds relativ zur Mitte, wie in hexCorners */
function corner(i: number) {
  const angle = (Math.PI / 3) * (i % 6)
  return { x: SIZE * Math.cos(angle), y: SIZE * Math.sin(angle) }
}

const TerritoryBorders = memo(function TerritoryBorders({
  layout,
  claims,
}: {
  layout: MapLayout
  claims: Territory["claims"]
}) {
  const paths = useMemo(() => {
    const segments = new Map<AllianceSlot, string[]>()
    for (const [key, claim] of Object.entries(claims)) {
      if (claim.status !== "claimed") continue
      const hex = parseHex(key)
      if (!hex) continue
      const center = hexCenter(hex, SIZE)
      for (const next of hexNeighbors(hex)) {
        const same =
          isOnMap(layout, next) &&
          claimOwner(claims[formatHex(next)]) === claim.alliance
        if (same) continue
        // Die Kante zum Nachbarn liegt in seiner Richtung
        const other = hexCenter(next, SIZE)
        const degrees =
          (Math.atan2(other.y - center.y, other.x - center.x) * 180) / Math.PI
        const edge = ((Math.round((degrees - 30) / 60) % 6) + 6) % 6
        const a = corner(edge)
        const b = corner(edge + 1)
        const list = segments.get(claim.alliance) ?? []
        list.push(
          `M${round(center.x + a.x * BORDER_INSET)} ${round(center.y + a.y * BORDER_INSET)}` +
            `L${round(center.x + b.x * BORDER_INSET)} ${round(center.y + b.y * BORDER_INSET)}`
        )
        segments.set(claim.alliance, list)
      }
    }
    return [...segments]
  }, [layout, claims])

  return (
    <g className="pointer-events-none" fill="none">
      {paths.map(([alliance, list]) => (
        <path
          key={alliance}
          d={list.join("")}
          stroke={allianceStyles[alliance].fill}
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
    </g>
  )
})

/**
 * Die Festungen der vier Allianzen, außerhalb des Rasters in den Ecken des
 * Rands: 1 oben links, 2 oben rechts, 3 unten links, 4 unten rechts
 */
const Fortresses = memo(function Fortresses({
  width,
  height,
  names,
  ownAlliance,
}: {
  /** Größe des Rasters ohne Rand */
  width: number
  height: number
  names: Scenario["allianceNames"]
  ownAlliance: AllianceSlot | null
}) {
  const offset = FRAME / 2
  const positions: Record<AllianceSlot, { x: number; y: number }> = {
    1: { x: -offset, y: -offset },
    2: { x: width + offset, y: -offset },
    3: { x: -offset, y: height + offset },
    4: { x: width + offset, y: height + offset },
  }
  return (
    <g className="pointer-events-none">
      {allianceSlots.map((slot) => {
        const { x, y } = positions[slot]
        return (
          <FortressBadge
            key={slot}
            alliance={slot}
            named={names[slot - 1].trim() !== ""}
            own={ownAlliance === slot}
            x={round(x)}
            y={round(y)}
          />
        )
      })}
    </g>
  )
})

/**
 * Burg-Symbol: in Allianzfarbe, sobald die Allianz einen Namen hat;
 * vorher dunkel mit gestricheltem Rand in ihrer Farbe
 */
function FortressBadge({
  alliance,
  named,
  own,
  x,
  y,
}: {
  alliance: AllianceSlot
  named: boolean
  own: boolean
  x: number
  y: number
}) {
  const style = allianceStyles[alliance]
  return (
    <g transform={`translate(${x} ${y})`}>
      {own && (
        <rect
          x={-23}
          y={-23}
          width={46}
          height={46}
          rx={12}
          fill="none"
          stroke={style.fill}
          strokeWidth={2.5}
        />
      )}
      <rect
        x={-18}
        y={-18}
        width={36}
        height={36}
        rx={9}
        fill={named ? style.fill : FEATURE_BADGE}
        fillOpacity={named ? 1 : 0.85}
        stroke={named ? "#ffffff" : style.fill}
        strokeWidth={2}
        strokeDasharray={named ? undefined : "5 3"}
      />
      <Castle
        x={-11}
        y={-11}
        size={22}
        color={named ? style.text : style.fill}
        strokeWidth={2}
      />
    </g>
  )
}

function FeatureBadge({
  feature,
  x,
  y,
}: {
  feature: FeatureId
  x: number
  y: number
}) {
  const Icon = featureIcons[feature]
  return (
    <g transform={`translate(${x} ${y})`} className="pointer-events-none">
      <rect
        x={-11}
        y={-11}
        width={22}
        height={22}
        rx={6}
        fill={FEATURE_BADGE}
        fillOpacity={0.85}
        stroke="#ffffff"
        strokeWidth={1.5}
      />
      <Icon x={-7} y={-7} size={14} color="#ffffff" strokeWidth={2.25} />
    </g>
  )
}

function TowerBadge({
  alliance,
  level,
  own,
  conflict,
  x,
  y,
}: {
  alliance: AllianceSlot
  level: number
  own: boolean
  conflict: boolean
  x: number
  y: number
}) {
  const style = allianceStyles[alliance]
  return (
    <g transform={`translate(${x} ${y})`} className="pointer-events-none">
      {own && (
        <circle r={15} fill="none" stroke={style.fill} strokeWidth={2.5} />
      )}
      <circle
        r={11}
        fill={style.fill}
        stroke={conflict ? CONFLICT_COLOR : "#ffffff"}
        strokeWidth={2}
        strokeDasharray={conflict ? "4 3" : undefined}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fill={style.text}
        className="text-[13px] font-bold"
      >
        {level}
      </text>
      {conflict && (
        <g transform="translate(12 -10)">
          <circle
            r={6.5}
            fill={CONFLICT_COLOR}
            stroke="#ffffff"
            strokeWidth={1.5}
          />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            className="text-[10px] font-bold"
          >
            !
          </text>
        </g>
      )}
    </g>
  )
}

function HexShape({
  hex,
  className,
  fill,
  stroke,
}: {
  hex: Hex
  className: string
  fill?: string
  stroke?: string
}) {
  const { x, y } = hexCenter(hex, SIZE)
  return (
    <polygon
      points={corners}
      transform={`translate(${round(x)} ${round(y)})`}
      fill={fill}
      stroke={stroke}
      className={className}
    />
  )
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}
