/**
 * Sechseck-Koordinaten der Eroberungskarte.
 *
 * Im Spiel heißt ein Feld z. B. „AB12“: Spalte AB, Zeile 12. Die Felder haben
 * eine flache Oberseite und stehen in senkrechten Spalten. Jede zweite Spalte
 * (A, C, E … – im Code die geraden Indizes 0, 2, 4 …) liegt ein halbes Feld
 * tiefer als ihre Nachbarspalten.
 *
 * Intern zählen Spalte und Zeile ab 0: „A1“ = { col: 0, row: 0 }.
 */

export type Hex = { col: number; row: number }

/* ------------------------------------------------------------------ */
/* Bezeichnungen wie im Spiel                                          */
/* ------------------------------------------------------------------ */

/** 0 → "A", 25 → "Z", 26 → "AA", 44 → "AS" (wie Tabellenspalten) */
export function columnLabel(index: number): string {
  let label = ""
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label
  }
  return label
}

/** "A" → 0, "AA" → 26; ungültig → null */
export function columnIndex(label: string): number | null {
  if (!/^[A-Z]+$/i.test(label)) return null
  let n = 0
  for (const char of label.toUpperCase()) {
    n = n * 26 + (char.charCodeAt(0) - 64)
  }
  return n - 1
}

/** { col: 27, row: 11 } → "AB12" */
export function formatHex({ col, row }: Hex): string {
  return `${columnLabel(col)}${row + 1}`
}

/** "AB12", "ab 12" → { col: 27, row: 11 }; ungültig → null */
export function parseHex(text: string): Hex | null {
  const match = text.trim().match(/^([A-Z]+)\s*(\d+)$/i)
  if (!match) return null
  const col = columnIndex(match[1])
  const row = Number(match[2]) - 1
  if (col === null || row < 0) return null
  return { col, row }
}

/* ------------------------------------------------------------------ */
/* Nachbarn und Abstand                                                */
/* ------------------------------------------------------------------ */

/** Spalten A, C, E … liegen ein halbes Feld tiefer */
export function isLowered(col: number): boolean {
  return col % 2 === 0
}

/**
 * Umrechnung in „axiale“ Koordinaten (q, r): Darin ist der Schritt zu jedem
 * der sechs Nachbarn gleich, was Nachbarn und Abstände einfach macht.
 */
export function toAxial({ col, row }: Hex): { q: number; r: number } {
  return { q: col, r: row - Math.ceil(col / 2) }
}

export function fromAxial(q: number, r: number): Hex {
  return { col: q, row: r + Math.ceil(q / 2) }
}

const directions = [
  [0, -1], // oben
  [1, -1], // oben rechts
  [1, 0], // unten rechts
  [0, 1], // unten
  [-1, 1], // unten links
  [-1, 0], // oben links
] as const

/** Die sechs angrenzenden Felder – ohne Rücksicht auf den Kartenrand */
export function neighbors(hex: Hex): Hex[] {
  const { q, r } = toAxial(hex)
  return directions.map(([dq, dr]) => fromAxial(q + dq, r + dr))
}

/** Anzahl der Schritte von Feld zu Feld */
export function distance(a: Hex, b: Hex): number {
  const p = toAxial(a)
  const s = toAxial(b)
  const dq = p.q - s.q
  const dr = p.r - s.r
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
}

export function sameHex(a: Hex, b: Hex): boolean {
  return a.col === b.col && a.row === b.row
}

/** Alle Felder mit höchstens `radius` Schritten Abstand, ohne Kartenrand */
export function hexesInRange(center: Hex, radius: number): Hex[] {
  const { q, r } = toAxial(center)
  const result: Hex[] = []
  for (let dq = -radius; dq <= radius; dq++) {
    const from = Math.max(-radius, -dq - radius)
    const to = Math.min(radius, -dq + radius)
    for (let dr = from; dr <= to; dr++) result.push(fromAxial(q + dq, r + dr))
  }
  return result
}

/**
 * Lückenlose Felderkette von a nach b, beide eingeschlossen. Beim Malen
 * verhindert sie Lücken, wenn der Zeiger schnell über die Karte fährt.
 */
export function hexLine(a: Hex, b: Hex): Hex[] {
  const steps = distance(a, b)
  if (steps === 0) return [a]
  const p = toAxial(a)
  const s = toAxial(b)
  // Kleiner Versatz, damit Punkte genau auf einer Kante eindeutig fallen
  const nudge = 1e-6
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    return roundAxial(
      p.q + nudge + (s.q - p.q) * t,
      p.r + nudge + (s.r - p.r) * t
    )
  })
}

/** Gerundetes Feld zu gebrochenen axialen Koordinaten */
function roundAxial(q: number, r: number): Hex {
  const s = -q - r
  let rq = Math.round(q)
  let rr = Math.round(r)
  const rs = Math.round(s)
  const dq = Math.abs(rq - q)
  const dr = Math.abs(rr - r)
  const ds = Math.abs(rs - s)
  if (dq > dr && dq > ds) rq = -rr - rs
  else if (dr > ds) rr = -rq - rs
  // „+ 0“ macht aus -0 eine normale 0
  return fromAxial(rq + 0, rr + 0)
}

/* ------------------------------------------------------------------ */
/* Lage auf dem Bildschirm                                             */
/* ------------------------------------------------------------------ */

/** Höhe eines Felds bei gegebener Kantenlänge */
export function hexHeight(size: number): number {
  return Math.sqrt(3) * size
}

/** Mittelpunkt eines Felds; das Feld „A1“ beginnt links oben bei x = 0 */
export function hexCenter({ col, row }: Hex, size: number) {
  const height = hexHeight(size)
  return {
    x: size + col * 1.5 * size,
    y: height / 2 + row * height + (isLowered(col) ? height / 2 : 0),
  }
}

/** Eckpunkte um den Mittelpunkt (0, 0), passend für <polygon points> */
export function hexCorners(size: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i
    const x = Math.round(size * Math.cos(angle) * 100) / 100
    const y = Math.round(size * Math.sin(angle) * 100) / 100
    return `${x},${y}`
  }).join(" ")
}

/** Feld unter einem Punkt der Karte (Umkehrung von hexCenter) */
export function hexAtPoint(x: number, y: number, size: number): Hex {
  const dx = x - size
  const dy = y - hexHeight(size)
  const q = ((2 / 3) * dx) / size
  const r = ((-1 / 3) * dx + (Math.sqrt(3) / 3) * dy) / size
  return roundAxial(q, r)
}
