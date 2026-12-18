import { ChevronDown } from "lucide-react"
import { useId } from "react"

import { cn } from "@workspace/ui/lib/utils"

type SelectFieldProps<T extends string | number> = {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}

/** Beschriftete Auswahlliste im Stil der Seite (Royal oder Clean) */
export function SelectField<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
}: SelectFieldProps<T>) {
  const id = useId()

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink-soft">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="field"
          value={String(value)}
          onChange={(event) => {
            const selected = options.find(
              (option) => String(option.value) === event.target.value
            )
            if (selected) onChange(selected.value)
          }}
        >
          {options.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-faint"
        />
      </div>
    </div>
  )
}
