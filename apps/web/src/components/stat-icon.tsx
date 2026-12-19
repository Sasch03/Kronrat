/**
 * Farbige Symbole für Werte auf der ganzen Seite: Schadensarten und
 * Kennwerte im Wiki, Währungen und Bauzeit im Rechner, Feldwerte und
 * Wachtürme im Simulator. Gleiche Bedeutung = gleiches Symbol.
 *
 * Bedienelemente (Zoom, Rückgängig, Navigation …) bleiben schwarz-weiß;
 * die Farben sind den Werten vorbehalten.
 *
 * Die Farben sind eigene, gut unterscheidbare Töne – nicht die Farben aus
 * dem Spiel. Gelb und Hellgrün sind eine Stufe dunkler gewählt, damit sie
 * auch im hellen Modus gut sichtbar bleiben.
 */

import {
  Anvil,
  ArrowUpRight,
  Award,
  BatteryCharging,
  Biohazard,
  Bomb,
  Clock,
  Columns3,
  Coins,
  Clover,
  Crosshair,
  Crown,
  Droplet,
  Droplets,
  Egg,
  Eye,
  Factory,
  Frown,
  Flag,
  Flame,
  Footprints,
  Gauge,
  Gem,
  Ghost,
  Gift,
  GraduationCap,
  Hammer,
  Heart,
  HeartPlus,
  HeartPulse,
  Hexagon,
  Hourglass,
  LockOpen,
  Medal,
  Mountain,
  PawPrint,
  Rabbit,
  Rocket,
  Rows3,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkle,
  Sparkles,
  Shuffle,
  Star,
  Target,
  Tornado,
  Sword,
  Swords,
  Timer,
  TowerControl,
  Trophy,
  UserPlus,
  Users,
  WandSparkles,
  Warehouse,
  Waves,
  Wheat,
  Zap,
  type LucideIcon,
  Megaphone,
  MoveRight,
  Skull,
  Snail,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

type IconStyle = { icon: LucideIcon; color: string }

const colors = {
  red: "#ef4444",
  rose: "#f43f5e",
  orange: "#f97316",
  amber: "#f59e0b",
  gold: "#d97706",
  brown: "#b45309",
  yellow: "#ca8a04",
  lime: "#65a30d",
  green: "#22c55e",
  emerald: "#10b981",
  teal: "#14b8a6",
  cyan: "#06b6d4",
  sky: "#0ea5e9",
  blue: "#3b82f6",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#a855f7",
  pink: "#ec4899",
  slate: "#64748b",
  stone: "#78716c",
}

const style = (icon: LucideIcon, color: keyof typeof colors): IconStyle => ({
  icon,
  color: colors[color],
})

/** Schlüssel in Kleinbuchstaben ohne Leerzeichen, wie columnKey() */
const icons: Record<string, IconStyle> = {
  // Schadensarten – auch als Wert der Schadensart im Steckbrief
  normal: style(Sword, "slate"),
  piercing: style(ArrowUpRight, "teal"),
  blunt: style(Hammer, "brown"),
  fire: style(Flame, "orange"),
  ice: style(Snowflake, "sky"),
  poison: style(Droplet, "green"),
  lightning: style(Zap, "yellow"),
  corrosion: style(Biohazard, "lime"),

  // Kampfwerte, Perks und Resistenzen
  health: style(Heart, "red"),
  damage: style(Swords, "rose"),
  type: style(Swords, "rose"),
  range: style(Crosshair, "indigo"),
  attackrate: style(Gauge, "amber"),
  heal: style(HeartPlus, "emerald"),
  healing: style(HeartPlus, "emerald"),
  healrate: style(HeartPulse, "emerald"),
  bluntresistance: style(Shield, "brown"),
  normalresistance: style(Shield, "slate"),
  petrifychance: style(Mountain, "stone"),
  petrifyrange: style(Crosshair, "stone"),
  shockduration: style(Timer, "yellow"),
  maxjolts: style(Zap, "yellow"),
  joltrange: style(Crosshair, "yellow"),
  maxbombsthrown: style(Bomb, "slate"),
  charges: style(BatteryCharging, "blue"),
  maxcooldowntime: style(Hourglass, "cyan"),
  cooldown: style(Hourglass, "cyan"),
  duration: style(Timer, "blue"),
  speed: style(Rabbit, "teal"),
  morale: style(Flag, "violet"),
  // Spalten der Truppen-, Zauber- und Schriftrollen-Tabellen
  charge: style(BatteryCharging, "blue"),
  knockback: style(MoveRight, "brown"),
  skeletons: style(Skull, "stone"),
  specialdamage: style(Swords, "purple"),
  howlrange: style(Crosshair, "indigo"),
  abilityrange: style(Crosshair, "indigo"),
  evileyedamage: style(Eye, "purple"),
  evileyechance: style(Eye, "purple"),
  evileyeduration: style(Eye, "purple"),
  poisondamageonhit: style(Droplet, "green"),
  poisondamageovertime: style(Droplet, "green"),
  poisondamagedisplayedingame: style(Droplet, "green"),
  spheredamage: style(Zap, "yellow"),
  stunduration: style(Timer, "amber"),
  shieldhealth: style(Shield, "blue"),
  shadowmorale: style(Flag, "purple"),
  maxmoraletroops: style(Users, "violet"),
  regeneration: style(HeartPulse, "emerald"),
  healingpower: style(HeartPlus, "emerald"),
  battlecry: style(Megaphone, "orange"),
  slowdown: style(Snail, "sky"),
  ability: style(WandSparkles, "violet"),
  healrange: style(Crosshair, "emerald"),
  distance: style(MoveRight, "slate"),
  howl: style(Megaphone, "stone"),
  evileye: style(Eye, "purple"),
  petrify: style(Mountain, "stone"),
  transform: style(Sparkles, "pink"),
  stun: style(Zap, "amber"),
  piercingresistance: style(Shield, "teal"),
  fireresistance: style(Shield, "orange"),
  poisonresistance: style(Shield, "green"),
  iceresistance: style(Shield, "sky"),

  // Runen: Werte und Zusatzeffekte
  fear: style(Ghost, "purple"),
  bleed: style(Droplets, "red"),
  summon: style(UserPlus, "violet"),
  translocation: style(Shuffle, "violet"),
  missile: style(Rocket, "orange"),
  bomb: style(Bomb, "slate"),
  leadership: style(Crown, "violet"),
  farmer: style(Wheat, "amber"),
  treasure: style(Gift, "gold"),
  // Ausrüstung: Perks
  critical: style(Target, "red"),
  skull: style(Skull, "stone"),
  luck: style(Clover, "green"),
  medal: style(Medal, "gold"),
  pal: style(PawPrint, "amber"),
  egg: style(Egg, "pink"),
  intimidate: style(Frown, "rose"),
  infection: style(Biohazard, "green"),
  confusion: style(Tornado, "violet"),
  // Spalten der Runen-Kosten
  runeslevelrequired: style(Sparkle, "violet"),
  runesrequired: style(Sparkle, "violet"),
  pearlsrequiredforrune: style(Sparkles, "pink"),
  forrunes: style(Sparkles, "pink"),
  pearlscost: style(Sparkles, "pink"),
  uniquerunepearlscost: style(WandSparkles, "purple"),

  // Steckbrief
  requirement: style(LockOpen, "slate"),
  unlockforge: style(Anvil, "stone"),
  maxpearlcost: style(Sparkles, "pink"),
  rune: style(Sparkle, "violet"),
  uniquerune: style(WandSparkles, "purple"),

  // Stufentabellen
  upgradecost: style(Coins, "gold"),
  upgradetime: style(Clock, "slate"),
  xp: style(Star, "yellow"),
  capacity: style(Warehouse, "slate"),
  goldprotected: style(Shield, "gold"),
  productionperhour: style(Factory, "slate"),
  incomeperhour: style(Coins, "gold"),
  filltime: style(Hourglass, "cyan"),
  hourstofill: style(Hourglass, "cyan"),
  boostduration: style(Rocket, "orange"),
  maxdonation: style(Gift, "pink"),
  academylevel: style(GraduationCap, "slate"),
  gemcost: style(Gem, "violet"),
  waves: style(Waves, "blue"),
  wavetime: style(Timer, "blue"),
  attacktime: style(Timer, "rose"),
  maxmorale: style(Flag, "violet"),

  // Überschriften im Wiki-Steckbrief
  resistances: style(ShieldCheck, "emerald"),
  weaknesses: style(ShieldAlert, "red"),
  perks: style(Award, "violet"),

  // Rechner: Währungen und Summen
  gold: style(Coins, "gold"),
  pearls: style(Sparkles, "pink"),
  gems: style(Gem, "violet"),
  cost: style(Coins, "gold"),
  time: style(Clock, "slate"),

  // Simulator: Gelände, Wachtürme und Gebiete
  movementcost: style(Footprints, "slate"),
  points: style(Trophy, "yellow"),
  attack: style(Swords, "rose"),
  defense: style(Shield, "blue"),
  towerdefense: style(Shield, "blue"),
  watchtower: style(TowerControl, "slate"),
  towers: style(TowerControl, "slate"),
  territory: style(Hexagon, "indigo"),
  tiles: style(Hexagon, "indigo"),
  vision: style(Eye, "cyan"),
  maxtroops: style(Users, "slate"),
  columns: style(Columns3, "slate"),
  rows: style(Rows3, "slate"),
}

/** Symbol zu einem Schlüssel, z. B. "poison", "Attack Rate" oder "gold" */
export function statIcon(key: string): IconStyle | undefined {
  return icons[key.replace(/[^a-z]/gi, "").toLowerCase()]
}

/**
 * Kleines farbiges Symbol vor einer Bezeichnung. Rein schmückend – der Text
 * daneben trägt die Bedeutung. Mit `reserve` bleibt ohne Symbol ein
 * gleich breiter Platz, damit Listen bündig bleiben.
 */
export function StatIcon({
  name,
  reserve = false,
  className,
}: {
  name: string
  reserve?: boolean
  className?: string
}) {
  const found = statIcon(name)
  if (!found) {
    return reserve ? (
      <span aria-hidden="true" className={cn("size-4 shrink-0", className)} />
    ) : null
  }
  const Icon = found.icon
  return (
    <Icon
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
      style={{ color: found.color }}
    />
  )
}
