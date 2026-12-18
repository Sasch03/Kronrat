/**
 * Auswahl des Geländes zum Malen, zugleich Legende der Kartenfarben
 * mit der Anzahl gesetzter Felder je Geländeart. Der Rahmen (Karte mit
 * Überschrift) kommt von der Seite, damit Gelände und Gebäude ihn teilen.
 */

import { Eraser } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@workspace/ui/lib/utils"

import { useLanguage } from "@/i18n/language-provider"
import { terrains, type Terrain, type TerrainId } from "@/lib/conquest/terrain"

import { terrainStyles } from "./terrain-style"

type Group = "buildable" | "walkable" | "impassable"

const groupOf = (terrain: Terrain): Group =>
  terrain.buildable ? "buildable" : terrain.passable ? "walkable" : "impassable"

const groups: Group[] = ["buildable", "walkable", "impassable"]

export function TerrainPalette({
  active,
  counts,
  onPick,
}: {
  /** Gewähltes Gelände; null = Radierer */
  active: TerrainId | null
  counts: Partial<Record<TerrainId, number>>
  onPick: (terrain: TerrainId | null) => void
}) {
  const { t, locale } = useLanguage()
  const number = new Intl.NumberFormat(locale)

  return (
    <>
      {groups.map((group) => (
        <div
          key={group}
          role="group"
          aria-label={t.simulator.palette.groups[group]}
        >
          <h3 className="mb-1.5 text-xs font-medium text-ink-muted">
            {t.simulator.palette.groups[group]}
          </h3>
          <ul className="flex flex-col gap-1">
            {terrains
              .filter((terrain) => groupOf(terrain) === group)
              .map((terrain) => (
                <li key={terrain.id}>
                  <PaletteButton
                    active={active === terrain.id}
                    onClick={() => onPick(terrain.id)}
                    swatch={
                      <span
                        aria-hidden="true"
                        className="size-4 shrink-0 rounded-sm border border-black/25"
                        style={{ background: terrainStyles[terrain.id].fill }}
                      />
                    }
                    label={t.simulator.terrains[terrain.id]}
                    count={number.format(counts[terrain.id] ?? 0)}
                  />
                </li>
              ))}
          </ul>
        </div>
      ))}

      <PaletteButton
        active={active === null}
        onClick={() => onPick(null)}
        swatch={
          <Eraser
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-muted"
          />
        }
        label={t.simulator.palette.eraser}
      />
    </>
  )
}

export function PaletteButton({
  active,
  onClick,
  swatch,
  label,
  count,
  title,
}: {
  active: boolean
  onClick: () => void
  swatch: ReactNode
  label: string
  count?: string
  title?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      title={title}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none clean:rounded-md",
        active
          ? "border-gold-500 bg-gold-400/15 font-medium text-ink clean:border-trim-600 clean:bg-royal"
          : "border-transparent text-ink-soft hover:bg-royal/10 hover:text-ink clean:hover:bg-royal"
      )}
    >
      {swatch}
      <span className="flex-1">{label}</span>
      {count !== undefined && (
        <span className="text-xs text-ink-faint tabular-nums">{count}</span>
      )}
    </button>
  )
}
