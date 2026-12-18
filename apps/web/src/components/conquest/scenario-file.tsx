/**
 * Karte als Datei sichern und laden: Export als JSON, Import per Knopf oder
 * durch Hineinziehen einer Datei, dazu der Name der Karte.
 */

import { AlertTriangle, CheckCircle2, Download, Upload } from "lucide-react"
import { useId, useRef, useState, type DragEvent } from "react"

import { cn } from "@workspace/ui/lib/utils"

import { CornerGems } from "@/components/ornament"
import { useLanguage } from "@/i18n/language-provider"
import {
  exportFileName,
  exportScenario,
  importScenario,
  NAME_MAX_LENGTH,
  type Scenario,
} from "@/lib/conquest/scenario"

/** Größere Dateien sind sicher keine Karte aus diesem Simulator */
const MAX_FILE_SIZE = 2 * 1024 * 1024

type Status = {
  kind: "success" | "warning" | "error"
  lines: string[]
  /** Felder der Karte, zu der die Meldung gehört (ändert sich beim Malen) */
  tiles: Scenario["tiles"]
}

export function ScenarioFile({
  scenario,
  onLoad,
  onRename,
}: {
  scenario: Scenario
  onLoad: (scenario: Scenario) => void
  onRename: (name: string) => void
}) {
  const { t, locale } = useLanguage()
  const text = t.simulator.file
  const nameId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatusFor] = useState<Status | null>(null)
  const setStatus = (
    next: Omit<Status, "tiles">,
    tiles: Scenario["tiles"] = scenario.tiles
  ) => setStatusFor({ ...next, tiles })
  // Meldung nur zeigen, solange die Karte noch dieselbe ist
  const visible = status && status.tiles === scenario.tiles ? status : null
  const [dropping, setDropping] = useState(false)
  const number = new Intl.NumberFormat(locale)

  const download = () => {
    const fileName = exportFileName(scenario.name, text.defaultName, new Date())
    const blob = new Blob([exportScenario(scenario)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
    setStatus({ kind: "success", lines: [text.exported(fileName)] })
  }

  const load = async (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      setStatus({ kind: "error", lines: [text.errors["too-large"]] })
      return
    }

    let content: string
    try {
      content = await file.text()
    } catch {
      setStatus({ kind: "error", lines: [text.errors["read-failed"]] })
      return
    }

    const result = importScenario(content)
    if (!result.ok) {
      setStatus({ kind: "error", lines: [text.errors[result.error]] })
      return
    }

    onLoad(result.scenario)
    const lines = [
      text.imported(
        result.scenario.name,
        Object.keys(result.scenario.tiles).length
      ),
      text.undoHint,
    ]
    if (result.skipped.length > 0) {
      const shown = result.skipped.slice(0, 8).join(", ")
      const more = result.skipped.length - 8
      lines.splice(
        1,
        0,
        text.skipped(more > 0 ? `${shown} … (+${number.format(more)})` : shown)
      )
    }
    setStatus(
      { kind: result.skipped.length > 0 ? "warning" : "success", lines },
      result.scenario.tiles
    )
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDropping(false)
    const file = event.dataTransfer.files[0]
    if (file) void load(file)
  }

  return (
    <section
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        setDropping(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setDropping(false)
        }
      }}
      onDrop={onDrop}
      className={cn(
        "panel-card flex flex-col gap-4 p-5 text-sm transition-shadow",
        dropping && "ring-2 ring-gold-400/70"
      )}
    >
      <CornerGems />
      <div>
        <h2 className="eyebrow text-trim-500">{text.title}</h2>
        <p className="mt-1 text-xs leading-5 text-ink-faint">{text.hint}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={nameId} className="font-medium text-ink-soft">
          {text.name}
        </label>
        <input
          id={nameId}
          value={scenario.name}
          maxLength={NAME_MAX_LENGTH}
          placeholder={text.namePlaceholder}
          autoComplete="off"
          onChange={(event) => onRename(event.target.value)}
          className="field cursor-text pr-3"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="button-action" onClick={download}>
          <Download aria-hidden="true" className="size-4" />
          {text.export}
        </button>
        <button
          type="button"
          className="knob h-10 gap-2 px-4 text-sm font-semibold clean:h-9 clean:w-auto clean:font-medium"
          onClick={() => input.current?.click()}
        >
          <Upload aria-hidden="true" className="size-4" />
          {text.import}
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            // Zurücksetzen, damit dieselbe Datei erneut geladen werden kann
            event.target.value = ""
            if (file) void load(file)
          }}
        />
      </div>

      {visible && (
        <div
          role={visible.kind === "error" ? "alert" : "status"}
          className={cn(
            "flex gap-2.5 rounded-xl border p-3 text-xs leading-5 clean:rounded-md",
            visible.kind === "error"
              ? "border-red-500/50 bg-red-500/10 text-ink"
              : "border-gold-600/50 bg-gold-400/10 text-ink-soft clean:border-line clean:bg-royal"
          )}
        >
          {visible.kind === "success" ? (
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-gold-500"
            />
          ) : (
            <AlertTriangle
              aria-hidden="true"
              className={cn(
                "mt-0.5 size-4 shrink-0",
                visible.kind === "error" ? "text-red-500" : "text-gold-500"
              )}
            />
          )}
          <div className="flex flex-col gap-1">
            {visible.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
