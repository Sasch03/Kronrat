/**
 * Sechseck-Karte des Eroberungsevents: Verschieben per Ziehen, Zoom über
 * Knöpfe oder Strg + Mausrad, Feldauswahl per Klick.
 */

import { Maximize, Minus, Plus } from "lucide-react"
import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react"

import { useLanguage } from "@/i18n/language-provider"
import {
  formatHex,
  hexCenter,
  hexCorners,
  parseHex,
  type Hex,
} from "@/lib/conquest/hex"
import {
  mapNeighbors,
  mapSize,
  mapTiles,
  type MapLayout,
} from "@/lib/conquest/map"

/** Kantenlänge eines Felds in Kartenpunkten; der Zoom skaliert sie */
const SIZE = 30
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2
const ZOOM_STEP = 1.25
/** Ab dieser Strecke in Pixeln gilt ein Klick als Verschieben */
const DRAG_THRESHOLD = 5

type HexMapProps = {
  layout: MapLayout
  showLabels: boolean
  selected: Hex | null
  onSelect: (hex: Hex) => void
}

export function HexMap({
  layout,
  showLabels,
  selected,
  onSelect,
}: HexMapProps) {
  const { t, locale } = useLanguage()
  const viewport = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const { width, height } = mapSize(layout, SIZE)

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
    const left = x * scale
    const top = y * scale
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
  /* Ziehen zum Verschieben, kurzer Klick wählt ein Feld              */
  /* -------------------------------------------------------------- */

  const drag = useRef<{
    id: number
    x: number
    y: number
    left: number
    top: number
    moved: boolean
    hex: Hex | null
  }>(null)
  const [dragging, setDragging] = useState(false)

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const element = event.currentTarget
    const target = (event.target as Element).closest("[data-hex]")
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: element.scrollLeft,
      top: element.scrollTop,
      moved: false,
      hex: target ? parseHex(target.getAttribute("data-hex") ?? "") : null,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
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
    const state = drag.current
    if (!state || state.id !== event.pointerId) return
    if (!state.moved && state.hex) onSelect(state.hex)
    drag.current = null
    setDragging(false)
  }

  const neighbors = selected ? mapNeighbors(layout, selected) : []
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
        data-zoom={zoom}
        className={
          "h-[70vh] min-h-80 touch-none overflow-auto overscroll-contain rounded-xl border-2 border-trim-800 bg-ground select-none focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none clean:rounded-md clean:border " +
          (dragging ? "cursor-grabbing" : "cursor-grab")
        }
      >
        <svg
          role="img"
          aria-label={t.simulator.map.description(
            new Intl.NumberFormat(locale).format(mapTiles(layout).length)
          )}
          viewBox={`0 0 ${width} ${height}`}
          width={width * zoom}
          height={height * zoom}
          className="mx-auto block"
        >
          <HexGrid layout={layout} showLabels={showLabels} />

          {/* Auswahl und Nachbarn über dem Raster */}
          <g className="pointer-events-none">
            {neighbors.map((hex) => (
              <HexShape
                key={formatHex(hex)}
                hex={hex}
                className="fill-gold-400/10 stroke-gold-500/60 [stroke-width:1.5]"
              />
            ))}
            {selected && (
              <HexShape
                hex={selected}
                className="fill-gold-400/25 stroke-gold-400 [stroke-width:3]"
              />
            )}
          </g>
        </svg>
      </div>

      {/* Zoom-Knöpfe schweben über der Karte */}
      <div className="absolute top-3 right-3 flex flex-col items-center gap-2">
        <button
          type="button"
          className="knob size-10 disabled:pointer-events-none disabled:opacity-40"
          aria-label={t.simulator.map.zoomIn}
          title={t.simulator.map.zoomIn}
          disabled={zoom >= MAX_ZOOM}
          onClick={() => zoomTo(zoom * ZOOM_STEP)}
        >
          <Plus aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          className="knob size-10 disabled:pointer-events-none disabled:opacity-40"
          aria-label={t.simulator.map.zoomOut}
          title={t.simulator.map.zoomOut}
          disabled={zoom <= MIN_ZOOM}
          onClick={() => zoomTo(zoom / ZOOM_STEP)}
        >
          <Minus aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          className="knob size-10 disabled:pointer-events-none disabled:opacity-40"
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
/* Raster: über 2.000 Felder, wird nur bei Änderung der Karte neu gebaut */
/* ------------------------------------------------------------------ */

const corners = hexCorners(SIZE)

const HexGrid = memo(function HexGrid({
  layout,
  showLabels,
}: {
  layout: MapLayout
  showLabels: boolean
}) {
  return (
    <g>
      {mapTiles(layout).map((hex) => {
        const label = formatHex(hex)
        const { x, y } = hexCenter(hex, SIZE)
        return (
          <g
            key={label}
            data-hex={label}
            transform={`translate(${round(x)} ${round(y)})`}
            className="group"
          >
            <polygon
              points={corners}
              className="fill-panel stroke-trim-800 [stroke-width:1.5] transition-colors group-hover:fill-gold-400/15 clean:fill-panel-raised clean:stroke-line"
            />
            {showLabels && (
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="pointer-events-none fill-ink-muted text-[11px] font-semibold"
              >
                {label}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
})

function HexShape({ hex, className }: { hex: Hex; className: string }) {
  const { x, y } = hexCenter(hex, SIZE)
  return (
    <polygon
      points={corners}
      transform={`translate(${round(x)} ${round(y)})`}
      className={className}
    />
  )
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}
