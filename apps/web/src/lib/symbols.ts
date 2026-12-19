/**
 * Symbol-Vorlagen des Wikis, die nur bei Runen und Ausrüstung vorkommen,
 * abgebildet auf die Schlüssel von StatIcon. Alle übrigen übersetzt
 * iconType() aus wiki.ts.
 */

import { iconType } from "./wiki.ts"

const symbols: Record<string, string> = {
  alldamage: "damage",
  iconfear: "fear",
  iconbleed: "bleed",
  iconlava: "fire",
  perklifeonhit: "healing",
  piercingdamagedouble: "piercing",
  icondragonpowercultist: "summon",
  icontranslocation: "translocation",
  iconknightspawn: "summon",
  perksarcophagus: "ice",
  perkspelldouble: "ability",
  iconghosthp: "health",
  perklifedrainaura: "healing",
  iconpullrange: "range",
  iconknockback: "knockback",
  icondamagerange: "range",
  icontentbluntdamage: "blunt",
  iconmissile: "missile",
  perkblizzardaura: "slowdown",
  iconmegabomb: "bomb",
  iconyeti: "summon",
  leadership: "leadership",
  poisonresistance: "poisonResistance",
  iceresistance: "iceResistance",
  perkfarmer: "farmer",
  iconscreamboost: "battlecry",
  icongoldboost: "gold",
  perkhiddentreasure: "treasure",
  perkscreamattackratehero: "attackRate",
  // Perks der Ausrüstung
  perkxpboost: "xp",
  iconstartmorale: "morale",
  perkskullbonus: "skull",
  perkluck: "luck",
  perkmercboost: "summon",
  "perkinsta-troopcooldown": "cooldown",
  perkheroscreamtroopspeed: "speed",
  perkslowaura: "slowdown",
  perkpoisonaura: "poison",
  perkfearaura: "fear",
  perkeastereggaura: "egg",
  perkfireaura: "fire",
  perkhealaura: "healing",
  perksonicblastaura: "waves",
  perkbombkickaura: "bomb",
  iconcriticalhit: "critical",
  perkmedalboost: "medal",
  iconpalattackpower: "pal",
  iconintimidate: "intimidate",
  iconinfection: "infection",
  iconconfusion: "confusion",
}

/** "IconFear" → "fear", "PerkScreamAttackRate(Hero)" → "attackRate" */
export function symbolIcon(name: string): string | null {
  const key = name.replace(/[\s_()]/g, "").toLowerCase()
  if (!key) return null
  return symbols[key] ?? iconType(`{{${name.trim()}}}`)
}
