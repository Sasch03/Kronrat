import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"

type DividerProps = {
  className?: string
  /** Breite der Linien links und rechts; "flex" lässt sie den Platz füllen */
  lineClassName?: string
  children?: ReactNode
}

/** Goldene Zierlinie: Linie – Raute (oder eigener Inhalt) – Linie */
export function Divider({
  className,
  lineClassName = "w-16",
  children,
}: DividerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex items-center justify-center gap-3",
        className,
        "ornament"
      )}
    >
      <span
        className={cn(
          "h-px bg-gradient-to-r from-transparent to-current",
          lineClassName
        )}
      />
      {children ?? <span className="text-xs">◆</span>}
      <span
        className={cn(
          "h-px bg-gradient-to-l from-transparent to-current",
          lineClassName
        )}
      />
    </div>
  )
}

/** Vier kleine Rauten in den Ecken eines relativ positionierten Elements */
export function CornerGems({ className }: { className?: string }) {
  const corners = [
    "top-2 left-2",
    "top-2 right-2",
    "bottom-2 left-2",
    "right-2 bottom-2",
  ]

  return (
    <>
      {corners.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={cn(
            "absolute ornament size-1.5 rotate-45 bg-trim-700",
            position,
            className
          )}
        />
      ))}
    </>
  )
}
