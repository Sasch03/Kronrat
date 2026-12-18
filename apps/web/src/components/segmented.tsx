import { cn } from "@workspace/ui/lib/utils"

type Option<T extends string> = {
  value: T
  label: string
  /** Tooltip und Screenreader-Name, z. B. „Englisch“ für „EN“ */
  title: string
  lang?: string
}

type SegmentedProps<T extends string> = {
  label: string
  value: T
  options: readonly Option<T>[]
  onChange: (value: T) => void
  className?: string
}

/** Umschaltgruppe wie DE | EN – Royal: golden hervorgehoben, Clean: grau hinterlegt */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex h-11 items-center gap-1 rounded-xl border-2 border-trim-700 bg-panel-raised p-1 clean:h-9 clean:gap-0.5 clean:rounded-md clean:border clean:bg-panel clean:p-0.5",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            lang={option.lang}
            aria-pressed={active}
            aria-label={option.title}
            title={option.title}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-full min-w-10 rounded-lg px-2 text-xs font-bold tracking-wider transition-all duration-150 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none clean:rounded-sm clean:font-medium clean:tracking-normal",
              active
                ? "border border-knob-edge bg-gradient-to-b from-knob-hi via-knob-mid to-knob-lo text-knob-ink shadow-rr-button clean:border-transparent clean:from-royal clean:via-royal clean:to-royal clean:shadow-none"
                : "cursor-pointer text-ink-faint hover:bg-royal/10 hover:text-gold-400 clean:hover:bg-royal"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
