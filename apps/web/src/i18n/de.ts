/**
 * Deutsche Texte – die Vorlage für alle Sprachen.
 * Neue Texte hier anlegen; TypeScript meldet dann, wo die Übersetzung in en.ts fehlt.
 */
export const de = {
  meta: {
    title: "RR2 Tools – Royal Revolt 2 Rechner & Simulator",
  },
  header: {
    brand: "Royal Revolt 2",
    tagline: "Rechner & Simulator",
  },
  nav: {
    open: "Navigation öffnen",
    close: "Navigation schließen",
    home: "Startseite",
  },
  footer: {
    fanProject: "Inoffizielles Fan-Projekt",
    disclaimer:
      "Nicht mit flaregames verbunden oder von flaregames unterstützt. Royal Revolt 2 und alle zugehörigen Namen gehören ihren jeweiligen Rechteinhabern.",
  },
  theme: {
    toLight: "Hellen Modus aktivieren",
    toDark: "Dunklen Modus aktivieren",
    shortcut: "Taste D",
  },
  language: {
    label: "Sprache",
    de: "Deutsch",
    en: "Englisch",
  },
  style: {
    label: "Stil",
    royal: "Royal",
    clean: "Clean",
    royalTitle: "Royal-Stil: Purpur und Gold",
    cleanTitle: "Clean-Stil: schlicht und modern",
    section: "Darstellung",
  },
  home: {
    eyebrow: "Royal Revolt 2 Tools",
    title: "Willkommen, König",
    intro:
      "Rechner und Simulatoren für Royal Revolt 2. Wähle ein Werkzeug und plane deine nächsten Schritte.",
  },
  tools: {
    calculator: {
      title: "Upgrade-Rechner",
      description:
        "Gold und Bauzeit für Upgrades von Türmen und Gebäuden – mit Daten aus dem Royal Revolt 2 Wiki.",
    },
    wiki: {
      title: "Wiki",
      description:
        "Alle Werte der Türme und Gebäude zum Nachschlagen: Schaden, Resistenzen, Voraussetzungen und jede Stufe.",
    },
    simulator: {
      title: "Simulator",
      description:
        "Plane Wege und Wachtürme auf der Karte des Eroberungsevents.",
    },
  },
  status: {
    planned: "Demnächst verfügbar",
    available: "Öffnen",
  },
  comingSoon: {
    badge: "In Arbeit",
    text: "Dieses Werkzeug wird gerade geschmiedet.",
  },
  notFound: {
    title: "Hier ist kein Königreich",
    text: "Diese Seite gibt es nicht.",
  },
  upgrades: {
    intro:
      "Wähle einen Turm oder ein Gebäude und die Stufen. Der Rechner summiert Kosten und Bauzeit.",
    category: "Kategorie",
    categories: { tower: "Türme", building: "Gebäude" },
    item: "Objekt",
    from: "Von Stufe",
    to: "Bis Stufe",
    level: (level: number) => `Stufe ${level}`,
    notBuilt: "Nicht gebaut",
    total: "Gesamtkosten",
    time: "Bauzeit gesamt",
    free: "Kostenlos",
    summary: (count: number, from: number, to: number) =>
      `${count} ${count === 1 ? "Stufe" : "Stufen"}, von ${from} auf ${to}`,
    showSteps: "Stufen einzeln anzeigen",
    columns: { level: "Stufe", cost: "Kosten", time: "Bauzeit" },
    unknown: "unbekannt",
    currencies: {
      gold: "Gold",
      pearls: "Perlen",
      gems: "Edelsteine",
      unknown: "Unbekannte Währung",
    },
    duration: {
      units: { d: "T", h: "Std", m: "Min", s: "Sek" },
      separator: " ",
    },
    incomplete: "Unvollständige Daten",
    missingCost: (levels: string) =>
      `Im Wiki fehlen die Kosten für Stufe ${levels}.`,
    missingTime: (levels: string) =>
      `Im Wiki fehlt die Bauzeit für Stufe ${levels}.`,
    missingLevels: (levels: string) =>
      `Stufe ${levels} fehlt in der Wiki-Tabelle.`,
    incompleteHint: "Die Summen enthalten nur die bekannten Werte.",
    stale:
      "Diese Wiki-Seite wurde seit über einem Jahr nicht bearbeitet. Gleiche die Werte am besten mit dem Spiel ab.",
    costRule:
      "Wie im Wiki: Die Zeile „Stufe N“ nennt die Kosten, um Stufe N zu erreichen.",
    source: "Daten",
    wikiPage: (name: string) => `Wiki-Seite „${name}“`,
    openInWiki: (name: string) => `${name} im Wiki ansehen`,
    edited: "zuletzt bearbeitet",
    license: "Lizenz",
    empty: {
      title: "Noch keine Spieldaten",
      text: "Die Upgrade-Daten kommen aus dem Royal Revolt 2 Wiki und wurden noch nicht importiert.",
    },
  },
  simulator: {
    intro:
      "Die Karte des Eroberungsevents mit allen Feldern und Koordinaten. Gelände, Gebäude, Wegberechnung und Turmplanung kommen Schritt für Schritt dazu.",
    map: {
      label: "Eroberungskarte",
      description: (count: string) => `Sechseck-Karte mit ${count} Feldern`,
      zoomIn: "Vergrößern",
      zoomOut: "Verkleinern",
      fit: "Ganze Karte zeigen",
      hint: "Ziehen verschiebt die Karte, Strg + Mausrad zoomt, ein Klick wählt ein Feld.",
    },
    coordinates: "Koordinaten",
    on: "An",
    off: "Aus",
    showCoordinates: "Koordinaten anzeigen",
    hideCoordinates: "Koordinaten ausblenden",
    search: {
      label: "Feld suchen",
      placeholder: "z. B. AB12",
      submit: "Anzeigen",
      invalid: (first: string, last: string) =>
        `Dieses Feld gibt es auf der Karte nicht. Die Felder reichen von ${first} bis ${last}.`,
    },
    tile: {
      title: "Feld",
      none: "Klicke ein Feld an oder suche es über seine Koordinate.",
      column: "Spalte",
      row: "Zeile",
      neighbors: "Nachbarfelder",
      setupSoon:
        "Gelände, Gebäude und Wachtürme legst du hier in einem der nächsten Schritte fest.",
    },
    info: {
      title: "Karte",
      columns: (first: string, last: string, count: number) =>
        `${count} Spalten (${first} bis ${last})`,
      rows: (count: number) => `${count} Zeilen`,
      tiles: (count: string) => `${count} Felder`,
      layout:
        "Jede zweite Spalte (A, C, E …) liegt ein halbes Feld tiefer und hat eine Zeile weniger.",
    },
  },
  wiki: {
    intro:
      "Die Werte aller Türme und Gebäude aus dem Royal Revolt 2 Wiki – zum schnellen Nachschlagen.",
    towers: "Türme",
    profile: "Steckbrief",
    requirement: (level: number) => `Erfinderwerkstatt Stufe ${level}`,
    resistances: "Resistenzen",
    weaknesses: "Schwächen",
    perks: "Perks",
    none: "keine",
    levels: "Stufen",
    levelCount: (count: number) => `${count} Stufen`,
    tableHint:
      "Kosten und Bauzeit einer Zeile gelten für das Erreichen dieser Stufe.",
    costs: "Baukosten",
    costsHint:
      "Tipp: Klicke eine Stufe in der Tabelle an, um sie als Ziel zu übernehmen. Der gewählte Bereich ist farbig markiert.",
    selectTarget: (level: number) => `Stufe ${level} als Ziel wählen`,
    openCalculator: "Im Upgrade-Rechner öffnen",
    /** Bezeichnungen der Steckbrief-Felder, Schlüssel wie im Wiki */
    stats: {
      requirement: "Freischaltung",
      damage: "Schadensart",
      range: "Reichweite",
      attackrate: "Angriffsrate",
      heal: "Heilung",
      healrate: "Heilrate",
      petrifychance: "Versteinerungschance",
      petrifyrange: "Versteinerungsreichweite",
      shockduration: "Schockdauer",
      charges: "Ladungen",
      unlockforge: "Schmiede ab",
      maxpearlcost: "Max. Perlenkosten",
      maxcooldowntime: "Max. Abklingzeit",
      rune: "Rune",
      uniquerune: "Einzigartige Rune",
      type: "Schadensart",
    } as Record<string, string>,
    /** Schadensarten und Werte, z. B. bei Resistenzen und Perks */
    types: {
      health: "Leben",
      piercing: "Durchschlag",
      blunt: "Wucht",
      fire: "Feuer",
      ice: "Eis",
      poison: "Gift",
      normal: "Normal",
      lightning: "Blitz",
      corrosion: "Korrosion",
      range: "Reichweite",
      attackRate: "Angriffsrate",
      healRate: "Heilrate",
      healing: "Heilung",
      bluntResistance: "Wucht-Resistenz",
      normalResistance: "Normal-Resistenz",
    } as Record<string, string>,
    /** Spalten der Stufentabelle, Schlüssel = Spaltenname ohne Leerzeichen */
    columns: {
      level: "Stufe",
      health: "Leben",
      damage: "Schaden",
      attackrate: "Angriffsrate",
      range: "Reichweite",
      upgradecost: "Kosten",
      upgradetime: "Bauzeit",
      xp: "XP",
      petrifychance: "Versteinerung",
      petrifyrange: "Verst.-Reichweite",
      heal: "Heilung",
      healrate: "Heilrate",
      shockduration: "Schockdauer",
      maxjolts: "Max. Sprünge",
      joltrange: "Sprungreichweite",
      maxbombsthrown: "Max. Bomben",
      requirement: "Voraussetzung",
      requirements: "Voraussetzungen",
      requirementsbuildings: "Gebäude",
      levelbuildings: "Max. Stufe",
      capacity: "Kapazität",
      productionperhour: "Produktion/Std",
      incomeperhour: "Einnahmen/Std",
      filltime: "Füllzeit",
      hourstofill: "Füllzeit",
      boostduration: "Boost-Dauer",
      goldprotected: "Geschütztes Gold",
      unlockedtroop: "Neue Truppe",
      unlockedspell: "Neuer Zauber",
      unlockedscroll: "Neue Schriftrolle",
      unlockedstructure: "Neue Bauwerke",
      meltdowntimeperpearl: "Schmelzzeit/Perle",
      maxdonation: "Max. Spende",
      instatroopcooldown: "Sofort-Truppe Abklingzeit",
      instatroopunlock: "Sofort-Truppe",
      waves: "Wellen",
      wavetime: "Wellenzeit",
      maxmorale: "Max. Moral",
      pathstowersobstacles: "Wege · Türme · Hindernisse",
      attacktime: "Angriffszeit",
    } as Record<string, string>,
    /** Feste Wörter aus dem Wiki, Schlüssel in Kleinbuchstaben */
    values: {
      varies: "variiert",
      "not available": "nicht verfügbar",
      "increased health": "Mehr Leben",
      "increased power": "Mehr Kraft",
      regeneration: "Regeneration",
      free: "kostenlos",
    } as Record<string, string>,
    empty: {
      title: "Noch keine Turmdaten",
      text: "Die Turmdaten kommen aus dem Royal Revolt 2 Wiki und wurden noch nicht importiert.",
    },
  },
  /**
   * Namen der Türme und Gebäude – eigene Übersetzungen, nicht die offiziellen Spielnamen.
   * Schlüssel = id aus src/data/upgrades.json. Fehlt ein Name, zeigt der
   * Rechner den englischen Wiki-Namen; ein Test meldet fehlende Einträge.
   */
  upgradeItems: {
    "arrow-tower": "Pfeilturm",
    "basilisk-tower": "Basiliskenturm",
    "bomb-tower": "Bombenturm",
    "corrosion-tower": "Korrosionsturm",
    "firebolt-tower": "Feuerblitzturm",
    "frost-tower": "Frostturm",
    "gargoyle-tower": "Gargoylenturm",
    "heal-tower": "Heilturm",
    "lightning-tower": "Blitzturm",
    "skull-tower": "Schädelturm",
    "snake-tower": "Schlangenturm",
    "throne-room": "Thronsaal",
    "treasure-chamber": "Schatzkammer",
    farms: "Farm",
    taverns: "Taverne",
    silo: "Silo",
    "troop-academy": "Truppenakademie",
    "wizards-tower": "Zaubererturm",
    "inventors-workshop": "Erfinderwerkstatt",
    blacksmith: "Schmied",
    "castle-gate": "Burgtor",
    "alliance-tower": "Allianzturm",
    "castle-guard": "Burgwache",
  } as Record<string, string>,
  common: {
    backHome: "Zurück zur Startseite",
  },
}

/** Struktur aller Übersetzungen – jede Sprache muss genau diese Schlüssel haben */
export type Messages = typeof de
