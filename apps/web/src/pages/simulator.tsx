import { Info, MapPin, Search } from "lucide-react"
import { useEffect, useId, useState, type FormEvent } from "react"

import { HexMap } from "@/components/conquest/hex-map"
import { CornerGems, Divider } from "@/components/ornament"
import { Segmented } from "@/components/segmented"
import { useLanguage } from "@/i18n/language-provider"
import { columnLabel, formatHex, parseHex, type Hex } from "@/lib/conquest/hex"
import {
  CONQUEST_MAP,
  isOnMap,
  mapBounds,
  mapNeighbors,
  mapTiles,
} from "@/lib/conquest/map"
import { getTool } from "@/tools"

const layout = CONQUEST_MAP
const LABELS_KEY = "conquest-map-labels"

export function Simulator() {
  const { t } = useLanguage()
  const Icon = getTool("simulator").icon
  const [selected, setSelected] = useState<Hex | null>(null)
  const [showLabels, setShowLabels] = useStoredFlag(LABELS_KEY, true)

  return (
    <main className="relative flex-1">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <header className="text-center">
          <div className="mx-auto mb-7 emblem size-16">
            <Icon aria-hidden="true" className="size-8" />
          </div>
          <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
            {t.tools.simulator.title}
          </h1>
          <Divider
            className="mx-auto my-6 max-w-sm text-trim-800"
            lineClassName="flex-1"
          />
          <p className="mx-auto max-w-2xl text-base leading-7 text-ink-muted sm:text-lg clean:mt-4">
            {t.simulator.intro}
          </p>
        </header>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[1fr_18rem]">
          {/* Karte */}
          <section className="panel-card flex min-w-0 flex-col gap-4 p-4 sm:p-6">
            <CornerGems />
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-ink-soft">
                  {t.simulator.coordinates}
                </span>
                <Segmented
                  label={t.simulator.coordinates}
                  value={showLabels ? "on" : "off"}
                  options={[
                    {
                      value: "on",
                      label: t.simulator.on,
                      title: t.simulator.showCoordinates,
                    },
                    {
                      value: "off",
                      label: t.simulator.off,
                      title: t.simulator.hideCoordinates,
                    },
                  ]}
                  onChange={(value) => setShowLabels(value === "on")}
                />
              </div>
              <TileSearch onFound={setSelected} />
            </div>

            <HexMap
              layout={layout}
              showLabels={showLabels}
              selected={selected}
              onSelect={setSelected}
            />

            <p className="text-xs leading-5 text-ink-faint">
              {t.simulator.map.hint}
            </p>
          </section>

          {/* Seitenleiste */}
          <aside className="flex flex-col gap-6">
            <TileDetails selected={selected} onSelect={setSelected} />
            <MapInfo />
          </aside>
        </div>
      </section>
    </main>
  )
}

/* ------------------------------------------------------------------ */
/* Feldsuche                                                          */
/* ------------------------------------------------------------------ */

function TileSearch({ onFound }: { onFound: (hex: Hex) => void }) {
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
      <label htmlFor={id} className="text-sm font-medium text-ink-soft">
        {t.simulator.search.label}
      </label>
      <div className="flex gap-2">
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
          className="field w-36 cursor-text pr-3 uppercase placeholder:normal-case"
        />
        <button type="submit" className="button-action">
          <Search aria-hidden="true" className="size-4" />
          {t.simulator.search.submit}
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
/* Seitenleiste                                                       */
/* ------------------------------------------------------------------ */

function TileDetails({
  selected,
  onSelect,
}: {
  selected: Hex | null
  onSelect: (hex: Hex) => void
}) {
  const { t } = useLanguage()

  return (
    <section aria-live="polite" className="panel-card flex flex-col gap-4 p-6">
      <CornerGems />
      <p className="eyebrow text-trim-500">{t.simulator.tile.title}</p>

      {selected ? (
        <>
          <div className="flex items-center gap-3">
            <MapPin aria-hidden="true" className="size-6 text-gold-500" />
            <span className="font-display text-3xl font-bold text-gold-400">
              {formatHex(selected)}
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-ink-muted">{t.simulator.tile.column}</dt>
              <dd className="font-medium text-ink">
                {columnLabel(selected.col)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">{t.simulator.tile.row}</dt>
              <dd className="font-medium text-ink">{selected.row + 1}</dd>
            </div>
          </dl>

          <div>
            <h2 className="text-sm text-ink-muted">
              {t.simulator.tile.neighbors}
            </h2>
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

          <p className="border-t border-line pt-4 text-xs leading-5 text-ink-faint">
            {t.simulator.tile.setupSoon}
          </p>
        </>
      ) : (
        <p className="text-sm text-ink-muted">{t.simulator.tile.none}</p>
      )}
    </section>
  )
}

function MapInfo() {
  const { t, locale } = useLanguage()
  const { first, last } = mapBounds(layout)
  const count = new Intl.NumberFormat(locale).format(mapTiles(layout).length)

  return (
    <section className="panel-card flex flex-col gap-3 p-6 text-sm">
      <CornerGems />
      <p className="eyebrow text-trim-500">{t.simulator.info.title}</p>
      <ul className="flex flex-col gap-1 font-medium text-ink">
        <li>
          {t.simulator.info.columns(
            columnLabel(0),
            columnLabel(layout.columns - 1),
            layout.columns
          )}
        </li>
        <li>{t.simulator.info.rows(layout.rows)}</li>
        <li>
          {t.simulator.info.tiles(count)} · {first}–{last}
        </li>
      </ul>
      <p className="flex gap-2 text-xs leading-5 text-ink-faint">
        <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        {t.simulator.info.layout}
      </p>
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
