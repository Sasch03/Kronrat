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

/** Umschaltgruppe wie DE | EN – die aktive Option ist grau hinterlegt */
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
        "flex h-9 items-center gap-0.5 rounded-md border border-trim-700 bg-panel p-0.5",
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
              "h-full min-w-10 rounded-sm px-2 text-xs font-medium transition-all duration-150 focus-visible:ring-2 focus-visible:ring-gold-400/50 focus-visible:outline-none",
              active
                ? "border border-transparent bg-royal text-knob-ink"
                : "cursor-pointer text-ink-faint hover:bg-royal hover:text-gold-400"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
