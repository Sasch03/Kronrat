/**
 * Deutsche Texte – die Vorlage für alle Sprachen.
 * Neue Texte hier anlegen; TypeScript meldet dann, wo die Übersetzung in en.ts fehlt.
 */
export const de = {
  meta: {
    title: "Kronrat – Rechner, Wiki und Planer für Royal Revolt 2",
  },
  header: {
    brand: "Kronrat",
    tagline: "Rechner, Wiki und Planer für Royal Revolt 2",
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
  home: {
    eyebrow: "Kronrat für Royal Revolt 2",
    title: "Willkommen, König",
    intro:
      "Rechner und Simulatoren für Royal Revolt 2. Wähle ein Werkzeug und plane deine nächsten Schritte.",
  },
  tools: {
    calculator: {
      title: "Upgrade-Rechner",
      description:
        "Gold und Bauzeit für Upgrades von Türmen, Gebäuden, Truppen und Zaubern – mit Daten aus dem Royal Revolt 2 Wiki.",
    },
    wiki: {
      title: "Wiki",
      description:
        "Alle Werte von Türmen, Gebäuden, Truppen, Zaubern, Schriftrollen, Runen und Ausrüstung zum Nachschlagen: Schaden, Resistenzen, Voraussetzungen und jede Stufe.",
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
      "Wähle einen Turm, ein Gebäude, eine Truppe oder einen Zauber und die Stufen. Der Rechner summiert Kosten und Bauzeit.",
    category: "Kategorie",
    categories: {
      tower: "Türme",
      building: "Gebäude",
      troop: "Truppen",
      spell: "Zauber",
      scroll: "Schriftrollen",
    },
    item: "Objekt",
    from: "Von Stufe",
    to: "Bis Stufe",
    level: (level: number) => `Stufe ${level}`,
    notBuilt: "Nicht gebaut",
    locked: "Gesperrt",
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
      "Die Karte des Eroberungsevents mit allen Feldern und Koordinaten. Male das Gelände ab, trage Wachtürme und Sonderfelder ein und sieh, welche Allianz welche Felder hält – Wegberechnung und Turmplanung folgen.",
    map: {
      label: "Eroberungskarte",
      description: (count: string) => `Sechseck-Karte mit ${count} Feldern`,
      zoomIn: "Vergrößern",
      zoomOut: "Verkleinern",
      fit: "Ganze Karte zeigen",
      hints: {
        view: "Ziehen verschiebt die Karte, Strg + Mausrad zoomt, ein Klick wählt ein Feld.",
        paint:
          "Drücken und ziehen malt das gewählte Gelände. Verschieben mit der mittleren Maustaste, den Scrollleisten oder im Werkzeug „Ansehen“.",
        fill: "Ein Klick füllt die zusammenhängende Fläche mit gleichem Gelände – auch eine leere Fläche bis zu ihren Grenzen.",
        build:
          "Ein Klick setzt das gewählte Gebäude. Ein neuer Turm ersetzt den alten auf dem Feld. Verschieben mit der mittleren Maustaste oder im Werkzeug „Ansehen“.",
      },
    },
    tools: {
      label: "Werkzeug",
      view: "Ansehen",
      paint: "Malen",
      fill: "Füllen",
      build: "Bauen",
      hints: {
        view: "Karte verschieben und Felder auswählen",
        paint: "Gelände auf Felder malen",
        fill: "Zusammenhängende Fläche mit Gelände füllen",
        build: "Wachtürme und Sonderfelder setzen",
      },
    },
    brush: {
      label: "Pinsel",
      size: (count: number) => (count === 1 ? "1 Feld" : `${count} Felder`),
    },
    undo: "Rückgängig (Strg+Z)",
    redo: "Wiederholen (Strg+Y)",
    coordinates: "Koordinaten",
    on: "An",
    off: "Aus",
    showCoordinates: "Koordinaten anzeigen",
    hideCoordinates: "Koordinaten ausblenden",
    showTerritory: "Gebiete einfärben",
    hideTerritory: "Gebiete ausblenden",
    search: {
      label: "Feld suchen",
      placeholder: "z. B. AB12",
      submit: "Feld anzeigen",
      invalid: (first: string, last: string) =>
        `Dieses Feld gibt es auf der Karte nicht. Die Felder reichen von ${first} bis ${last}.`,
    },
    palette: {
      label: "Auswahl",
      terrain: "Gelände",
      buildings: "Gebäude",
      hint: "Wähle ein Gelände und male es auf die Karte. Die Zahl zeigt, wie viele Felder es schon hat.",
      groups: {
        buildable: "Bebaubar",
        walkable: "Begehbar, nicht bebaubar",
        impassable: "Unpassierbar",
      },
      eraser: "Gelände entfernen",
    },
    buildings: {
      hint: "Wähle ein Gebäude und klicke auf ein Feld. Beim Wachturm zeigt die helle Fläche das Gebiet, das er abdeckt.",
      watchtower: "Wachturm",
      alliance: "Allianz",
      level: "Stufe",
      levelValue: (level: number) => `Stufe ${level}`,
      stats: (tiles: string, defense: string, troops: string) =>
        `Gebiet ${tiles} Felder · Verteidigung × ${defense} · bis ${troops} Truppen`,
      features: "Sonderfelder",
      remove: "Gebäude entfernen",
    },
    /** Eigene Übersetzungen der englischen Wiki-Namen */
    features: {
      names: {
        "abandoned-mine": "Verlassene Mine",
        "ancient-library": "Alte Bibliothek",
        "remote-village": "Abgelegenes Dorf",
        "pearl-mine": "Perlenmine",
        "magic-potion": "Zaubertrank",
      },
      effects: {
        "abandoned-mine": "Steine werden schneller erzeugt.",
        "ancient-library": "Weisheit wird schneller erzeugt.",
        "remote-village": "Truppen werden schneller erzeugt.",
        "pearl-mine": "Bringt einmalig Perlen.",
        "magic-potion": "Bringt einmalig Zaubertränke.",
      },
    },
    alliances: {
      title: "Allianzen",
      hint: "Jede Allianz startet mit ihrer Festung in einer Ecke der Karte. Gib ihnen Namen – dann erscheint ihre Burg in ihrer Farbe – und markiere deine eigene: ihre Burg und Türme bekommen einen Ring.",
      corners: {
        1: "Oben links",
        2: "Oben rechts",
        3: "Unten links",
        4: "Unten rechts",
      },
      namePlaceholder: "Name der Allianz",
      nameLabel: (corner: string) => `Name der Allianz (${corner})`,
      own: "Eigene",
      noOwn: "Keine Allianz als eigene markieren",
      towers: (count: number, formatted: string) =>
        count === 1 ? "1 Turm" : `${formatted} Türme`,
    },
    territory: {
      title: "Gebiete",
      hint: "Jeder Wachturm beansprucht die Felder in seinem Gebiet. Überschneiden sich gegnerische Gebiete, bekommt die höhere Stufe die Felder.",
      empty:
        "Noch keine Wachtürme gesetzt. Sobald du Türme baust, steht hier, wie viele Felder und Punkte jede Allianz hält.",
      columns: { alliance: "Allianz", tiles: "Felder", points: "Punkte" },
      own: "eigene",
      unknownPoints: (count: number, formatted: string) =>
        count === 1
          ? "1 Feld ohne bekannte Punkte"
          : `${formatted} Felder ohne bekannte Punkte`,
      contested: (count: number, formatted: string) =>
        count === 1
          ? "1 Feld ist umkämpft:"
          : `${formatted} Felder sind umkämpft:`,
      more: (count: string) => `+ ${count} weitere`,
      contestedHint:
        "Hier überschneiden sich gleich hohe Türme gegnerischer Allianzen. Im Spiel gewinnt der Turm mit dem kürzesten Countdown – den kennt der Simulator nicht, deshalb zählen diese Felder für niemanden.",
      pointsHint:
        "Punkte sind die Summe der Feldpunkte laut Wiki; sie zählen, sobald ein Turm fertig gebaut ist. Für Sonderfelder und Felder ohne Gelände sind keine Punkte bekannt.",
    },
    /** Nur „Wiese“ ist aus dem Spiel bekannt, die übrigen sind eigene Übersetzungen */
    terrains: {
      grassland: "Wiese",
      "green-hills": "Grüne Hügel",
      forest: "Wald",
      swamp: "Sumpf",
      desert: "Wüste",
      "mysterious-shrine": "Mysteriöser Schrein",
      boneyard: "Knochenfeld",
      "rocky-hills": "Felsige Hügel",
      "dragon-skull": "Drachenschädel",
      mountains: "Berge",
      water: "Wasser",
    },
    file: {
      title: "Datei",
      hint: "Sichere die Karte als Datei, teile sie mit deiner Allianz oder lade eine Karte. Du kannst eine Datei auch hierher ziehen.",
      name: "Name der Karte",
      namePlaceholder: "z. B. Eroberung Dezember",
      defaultName: "Eroberungskarte",
      export: "Exportieren",
      import: "Importieren",
      exported: (file: string) => `Gespeichert als „${file}“.`,
      imported: (name: string, count: number) => {
        const tiles =
          count === 1
            ? "1 Feld"
            : `${new Intl.NumberFormat("de").format(count)} Felder`
        return name
          ? `„${name}“ geladen – ${tiles} mit Angaben.`
          : `Karte geladen – ${tiles} mit Angaben.`
      },
      skipped: (tiles: string) =>
        `Diese Felder waren ungültig und wurden übersprungen: ${tiles}`,
      undoHint: "Mit „Rückgängig“ holst du die vorherige Karte zurück.",
      errors: {
        "invalid-json":
          "Die Datei ließ sich nicht lesen. Ist es eine JSON-Datei aus diesem Simulator?",
        "wrong-format": "Das ist keine Karte aus diesem Simulator.",
        "unsupported-version":
          "Diese Datei stammt aus einer neueren Version des Simulators. Lade die Seite neu und versuche es noch einmal.",
        "invalid-layout": "Die Kartengröße in der Datei ist ungültig.",
        "too-large": "Die Datei ist zu groß für eine Karte (höchstens 2 MB).",
        "read-failed": "Die Datei konnte nicht geöffnet werden.",
      },
    },
    tile: {
      title: "Feld",
      none: "Klicke im Werkzeug „Ansehen“ ein Feld an oder suche es über seine Koordinate.",
      column: "Spalte",
      row: "Zeile",
      terrain: "Gelände",
      noTerrain: "Nicht festgelegt",
      movementCost: "Bewegungskosten",
      points: "Punkte",
      attack: "Angriff",
      defense: "Verteidigung",
      watchtower: "Wachturm",
      buildable: "kann hier gebaut werden",
      notBuildable: "kann hier nicht gebaut werden",
      impassable: "Unpassierbar – Helden können das Feld nicht betreten.",
      neighbors: "Nachbarfelder",
      feature: "Sonderfeld",
      noFeature: "Keins",
      tower: "Wachturm",
      noTower: "Kein Turm",
      level: "Stufe",
      territory: "Gebiet",
      towerDefense: "Turm-Verteidigung",
      vision: "Sichtweite",
      maxTroops: "Max. Truppen",
      tiles: (count: string) => `${count} Felder`,
      claim: {
        label: "Gehört zu",
        none: "keinem Gebiet",
        /** Danach folgen die Koordinaten der Türme */
        towers: (level: number, count: number) =>
          count === 1 ? `Turm Stufe ${level} auf` : `Türme Stufe ${level} auf`,
        contested: (names: string) => `Umkämpft: ${names}`,
      },
      conflicts: {
        terrain:
          "Laut Wiki kann auf diesem Gelände kein Wachturm stehen. Stimmt das Gelände?",
        feature: "Laut Wiki kann auf Sonderfeldern kein Wachturm stehen.",
      },
      source:
        "Werte aus dem Royal Revolt 2 Wiki, Seiten „Conquest Tiles“ und „Watchtower“ (CC BY-SA).",
    },
    info: {
      title: "Karte",
      progress: (filled: string, total: string) =>
        `${filled} von ${total} Feldern mit Gelände`,
      progressLabel: "Fortschritt beim Abmalen",
      columns: (first: string, last: string, count: number) =>
        `${count} Spalten (${first} bis ${last})`,
      rows: (count: number) => `${count} Zeilen`,
      tiles: (count: string) => `${count} Felder`,
      saved:
        "Wird automatisch in diesem Browser gespeichert. Für andere Geräte oder deine Allianz nutze den Export.",
      conflicts: (count: number, formatted: string) =>
        count === 1
          ? "1 Wachturm steht, wo laut Wiki keiner stehen kann:"
          : `${formatted} Wachtürme stehen, wo laut Wiki keine stehen können:`,
      clear: "Ganze Karte leeren",
      clearConfirm:
        "Gelände, Sonderfelder und Wachtürme aller Felder entfernen? Mit „Rückgängig“ lässt sich das zurückholen, solange die Seite offen ist.",
    },
  },
  wiki: {
    intro:
      "Die Werte aller Türme, Gebäude, Truppen, Zauber, Schriftrollen, Runen und Ausrüstung aus dem Royal Revolt 2 Wiki – zum schnellen Nachschlagen.",
    towers: "Türme",
    profile: "Steckbrief",
    /** Reiter der Stufentabelle bei Truppen */
    variants: {
      label: "Werte für",
      offense: "Angriff",
      defense: "Verteidigung",
    },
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
      morale: "Moral",
      speed: "Tempo",
      cooldown: "Abklingzeit",
      duration: "Dauer",
      ability: "Fähigkeit",
      specialdamage: "Spezialschaden",
      abilityrange: "Wirkungsbereich",
      healrange: "Heilreichweite",
      howlrange: "Heulreichweite",
      distance: "Distanz",
      knockback: "Rückstoß",
      evileyedamage: "Böser Blick: Schaden",
      evileyechance: "Böser Blick: Chance",
      battlecry: "Schlachtruf",
      shadowmorale: "Schattenmoral",
      regeneration: "Regeneration",
      healing: "Heilung",
      shieldhealth: "Schildleben",
      stunduration: "Betäubungsdauer",
      slowdown: "Verlangsamung",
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
      piercingResistance: "Durchschlag-Resistenz",
      fireResistance: "Feuer-Resistenz",
      speed: "Tempo",
      cooldown: "Abklingzeit",
      howl: "Heulen",
      skeletons: "Skelette",
      evilEye: "Böser Blick",
      petrify: "Versteinerung",
      transform: "Verwandlung",
      stun: "Betäubung",
      slowdown: "Verlangsamung",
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
      academylevel: "Akademie-Stufe",
      cooldown: "Abklingzeit",
      duration: "Dauer",
      gemcost: "Edelsteinkosten",
      cost: "Kosten",
      // Truppen
      speed: "Tempo",
      healing: "Heilung",
      knockback: "Rückstoß",
      skeletons: "Skelette",
      specialdamage: "Spezialschaden",
      howlrange: "Heulreichweite",
      evileyedamage: "Böser Blick: Schaden",
      evileyechance: "Böser Blick: Chance",
      evileyeduration: "Böser Blick: Dauer",
      poisondamageonhit: "Giftschaden (Treffer)",
      poisondamageovertime: "Giftschaden (über Zeit)",
      poisondamagedisplayedingame: "Giftschaden (im Spiel)",
      // Zauber und Schriftrollen
      spheredamage: "Kugelschaden",
      charge: "Ladungen",
      shadowmorale: "Schattenmoral",
      shieldhealth: "Schildleben",
      stunduration: "Betäubungsdauer",
      abilityrange: "Wirkungsbereich",
      regeneration: "Regeneration",
      battlecry: "Schlachtruf",
      healingpower: "Heilkraft",
      maxmoraletroops: "Max. Moral (Truppen)",
      slowdown: "Verlangsamung",
    } as Record<string, string>,
    /** Feste Wörter aus dem Wiki, Schlüssel in Kleinbuchstaben */
    values: {
      varies: "variiert",
      "not available": "nicht verfügbar",
      "increased health": "Mehr Leben",
      "increased power": "Mehr Kraft",
      regeneration: "Regeneration",
      free: "kostenlos",
      unlock: "Freischaltung",
      "increased damage": "Mehr Schaden",
      "increased speed": "Mehr Tempo",
      "increased attack rate": "Höhere Angriffsrate",
      "increased range": "Mehr Reichweite",
      "reduced cooldown": "Kürzere Abklingzeit",
      fear: "Furcht",
      "fear when howling": "Furcht beim Heulen",
      "release battlecry when howling": "Schlachtruf beim Heulen",
      "spawn skeletons": "Skelette beschwören",
      "summons units": "Beschwört Einheiten",
      "teleport units": "Teleportiert Einheiten",
      slowdown: "Verlangsamung",
      stun: "Betäubung",
      healing: "Heilung",
      infinite: "unbegrenzt",
      instant: "sofort",
      "until drained": "bis aufgebraucht",
      "n/a": "–",
    } as Record<string, string>,
    empty: {
      title: "Noch keine Wiki-Daten",
      text: "Die Daten kommen aus dem Royal Revolt 2 Wiki und wurden noch nicht importiert.",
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
    // Truppen
    knight: "Ritter",
    archer: "Bogenschütze",
    paladin: "Paladin",
    ogre: "Oger",
    froster: "Froster",
    gargoyle: "Gargoyle",
    cannon: "Kanone",
    pyromancer: "Pyromant",
    mummy: "Mumie",
    arblaster: "Armbrustschütze",
    werewolf: "Werwolf",
    mortar: "Mörser",
    monk: "Mönch",
    necromancer: "Nekromant",
    viking: "Wikinger",
    cultist: "Kultist",
    // Beschwört der Nekromant; eigene Stufentabelle auf dessen Seite
    skeleton: "Skelett",
    // Zauber
    "ball-lightning": "Kugelblitz",
    "black-magic": "Schwarze Magie",
    bladestorm: "Klingensturm",
    blizzard: "Blizzard",
    earthquake: "Erdbeben",
    firestorm: "Feuersturm",
    hammerstrike: "Hammerschlag",
    heal: "Heilung",
    "pal-flute": "Pal-Flöte",
    shield: "Schild",
    "sonic-blast": "Schallwelle",
    stun: "Betäubung",
    swordrain: "Schwertregen",
    "toxic-cloud": "Giftwolke",
    // Schriftrollen
    apocalypse: "Apokalypse",
    armageddon: "Armageddon",
    battlecry: "Schlachtruf",
    blessing: "Segen",
    portal: "Portal",
    summoning: "Beschwörung",
    "time-warp": "Zeitverzerrung",
    // Platzhalter in Tabellen, z. B. „Held Stufe 9“
    hero: "Held",
    dungeon: "Dungeon",
  } as Record<string, string>,
  /** Ausrüstung im Wiki – Gegenstandsnamen bleiben englisch wie im Wiki */
  heroSets: {
    title: "Heldensets",
    purpose: "Zweck",
    sections: {
      all: "Alle",
      xp: "XP",
      gold: "Gold",
      pearls: "Perlen",
      skulls: "Schädel",
      medals: "Medaillen",
      treasure: "Schätze",
    },
    hint: "Zusammenstellungen der Ausrüstung für bestimmte Zwecke – etwa zum Farmen von XP, Gold oder Perlen.",
    count: (count: number) =>
      count === 1 ? "1 Heldenset" : `${count} Heldensets`,
    loading: "Heldensets werden geladen …",
    empty: "Noch keine Heldensets eingetragen.",
    emptyPurpose: (purpose: string) => `Noch kein Heldenset für ${purpose}.`,
    emptyHint: "Hier erscheinen bald Zusammenstellungen zum Farmen.",
    slotEmpty: "nicht festgelegt",
    example: "Beispiel",
    exampleNote:
      "Vorschau mit Beispiel: Solange src/data/hero-sets.json leer ist, zeigt nur die lokale Entwicklungsversion dieses Set. Auf der Live-Seite erscheint es nicht.",
    errors: "Fehler in src/data/hero-sets.json",
  },
  equipment: {
    title: "Ausrüstung",
    slots: {
      helmet: "Helm",
      cape: "Umhang",
      armor: "Rüstung",
      pauldrons: "Schulterschutz",
      weapon: "Waffe",
      gauntlets: "Handschuhe",
      ring: "Ring",
      belt: "Gürtel",
      boots: "Stiefel",
    },
    perksSection: "Perks",
    loading: "Ausrüstung wird geladen …",
    count: (shown: number, total: number) =>
      shown === total
        ? `${total} Gegenstände`
        : `${shown} von ${total} Gegenständen`,
    search: "Suchen",
    searchPlaceholder: "Name, Perk oder Set",
    rarity: "Seltenheit",
    rarityAll: "Alle",
    noResults: "Keine Gegenstände gefunden.",
    listHint:
      "Die Namen der Gegenstände sind englisch wie im Wiki; ein Klick öffnet ihre Wiki-Seite.",
    columns: {
      item: "Gegenstand",
      set: "Set",
      perk1: "1. Perk",
      perk2: "2. Perk",
      perk3: "3. Perk",
    },
    /** Herkunft eines Gegenstands, Schlüssel in Kleinbuchstaben */
    tags: {
      festival: "Festival",
      season: "Saison",
      dungeon: "Dungeon",
      collection: "Sammlung",
    } as Record<string, string>,
    perks: {
      title: "Perks",
      hint: "Auf welchen Plätzen ein Perk vorkommen kann – mit Chance, wenn das Wiki eine nennt.",
      perk: "Perk",
      itemLevel: "Ab Gegenstandsstufe",
      possible: "möglich",
    },
    /** Perks auf Gegenständen, Schlüssel = Name im Wiki in Kleinbuchstaben */
    perkNames: {
      attackrate: "Angriffsrate",
      criticalhit: "Kritischer Treffer",
      health: "Heldengesundheit",
      leadership: "Führungsbonus",
      scream: "Heldenschrei-Bonus",
      screamattackrate: "Schrei: Angriffsrate (Held)",
      screamunitspeed: "Schrei: Truppentempo",
      skullboost: "Schädelbonus",
      speed: "Tempobonus",
      startmorale: "Startmoral",
      instatroopcooldown: "Abklingzeit Sofort-Truppen",
      mercboost: "Söldnerbonus",
      palattackpower: "Angriffskraft der Pals",
      slowdown: "Verlangsamung",
      farmer: "Bauer",
      goldboost: "Goldbonus",
      luck: "Glück",
      medal: "Medaillenbonus",
      treasure: "Schatzjäger",
      xpboost: "EP-Bonus",
      confusion: "Verwirrungschance",
      fear: "Angstchance",
      infection: "Infektionschance",
      intimidate: "Einschüchterungschance",
      lifeonhit: "Leben pro Treffer",
      lightning: "Blitzchance",
      petrify: "Versteinerungschance",
      stun: "Betäubungschance",
      translocation: "Versetzungschance",
      bonuspearl: "Perlenbonus",
    } as Record<string, string>,
    auras: {
      blizzard: "Blizzard-Aura",
      bombkick: "Bombenkick-Aura",
      easteregg: "Osterei-Aura",
      fear: "Angst-Aura",
      fire: "Feuer-Aura",
      heal: "Heil-Aura",
      lifedrain: "Lebensentzug-Aura",
      poison: "Gift-Aura",
      slow: "Verlangsamungs-Aura",
      sonicblast: "Schallwellen-Aura",
    } as Record<string, string>,
    damage: {
      blunt: "Wuchtschaden",
      fire: "Feuerschaden",
      ice: "Eisschaden",
      normal: "Normaler Schaden",
      piercing: "Durchschlagschaden",
      poison: "Giftschaden",
    } as Record<string, string>,
    resistance: {
      blunt: "Wucht-Resistenz",
      fire: "Feuerresistenz",
      ice: "Eisresistenz",
      normal: "Normal-Resistenz",
      piercing: "Durchschlag-Resistenz",
      poison: "Giftresistenz",
    } as Record<string, string>,
    unitDamage: (unit: string) => `${unit}: Schaden`,
    unitHealth: (unit: string) => `${unit}: Leben`,
    pal: (name: string) => `Pal ${name}`,
    /** Perk-Übersicht, Schlüssel = id aus src/data/equipment.json */
    details: {
      "hero-health": {
        name: "Heldengesundheit",
        description: "Erhöht die Gesundheit des Helden.",
      },
      "leadership-boost": {
        name: "Führungsbonus",
        description: "Die Moral lädt sich im Kampf schneller auf.",
      },
      "scream-boost": {
        name: "Heldenschrei-Bonus",
        description: "Verkürzt die Abklingzeit des Heldenschreis.",
      },
      "speed-boost": {
        name: "Tempobonus",
        description: "Erhöht die Laufgeschwindigkeit des Helden.",
      },
      "lifeon-hit": {
        name: "Leben pro Treffer",
        description: "Der Held heilt sich bei jedem Treffer.",
      },
      farmer: {
        name: "Bauer",
        description: "Senkt die Nahrungskosten von Kämpfen.",
      },
      slowdown: {
        name: "Verlangsamung",
        description:
          "Verlangsamt gegnerische Truppen und Türme im Kampf dauerhaft.",
      },
      xpboost: {
        name: "EP-Bonus",
        description: "Erhöht die Erfahrung, die du im Kampf bekommst.",
      },
      "start-morale": {
        name: "Startmoral",
        description: "Erhöht die Moral zu Beginn eines Kampfs.",
      },
      "skull-boost": {
        name: "Schädelbonus",
        description:
          "Mehr Schädel in Kriegskämpfen. Gilt nicht für Schädel aus der Kammer des Glücks.",
      },
      luck: {
        name: "Glück",
        description: "Erhöht die Chance auf Schätze in der Kammer des Glücks.",
      },
      "gold-boost": {
        name: "Goldbonus",
        description: "Erhöht das Gold, das du im Kampf gewinnen kannst.",
      },
      "merc-boost": {
        name: "Söldnerbonus",
        description: "Macht Event-Truppen widerstandsfähiger und stärker.",
      },
      "insta-troop-cooldown": {
        name: "Abklingzeit Sofort-Truppen",
        description: "Macht Event-Truppen widerstandsfähiger und stärker.",
      },
      "piercing-shield": {
        name: "Durchschlag-Schild",
        description: "Erhöht die Resistenz gegen Durchschlagschaden.",
      },
      "blunt-resistance": {
        name: "Wucht-Resistenz",
        description: "Erhöht die Resistenz gegen Wuchtschaden.",
      },
      "normal-shield": {
        name: "Normal-Schild",
        description: "Verringert den erlittenen normalen Schaden.",
      },
      "ice-shield": {
        name: "Eis-Schild",
        description: "Verringert den erlittenen Eisschaden.",
      },
      "fire-shield": {
        name: "Feuer-Schild",
        description: "Verringert den erlittenen Feuerschaden.",
      },
      "hero-scream-unit-speed": {
        name: "Schrei: Truppentempo",
        description:
          "Erhöht die Laufgeschwindigkeit der Truppen, die der Heldenschrei erreicht.",
      },
      "scream-attack-rate-hero": {
        name: "Schrei: Angriffsrate (Held)",
        description:
          "Erhöht die Angriffsrate des Helden, solange der Heldenschrei wirkt.",
      },
      "attack-rate": {
        name: "Angriffsrate",
        description: "Erhöht die Angriffsrate des Helden.",
      },
      "slow-aura": {
        name: "Verlangsamungs-Aura",
        description: "Den Helden umgibt eine verlangsamende Aura.",
      },
      "poison-aura": {
        name: "Gift-Aura",
        description: "Den Helden umgibt eine giftige Aura.",
      },
      "fear-aura": {
        name: "Angst-Aura",
        description: "Den Helden umgibt eine Aura der Angst.",
      },
      "easter-egg-aura": {
        name: "Osterei-Aura",
        description: "Den Helden umgibt eine Osterei-Aura.",
      },
      "fire-aura": {
        name: "Feuer-Aura",
        description: "Den Helden umgibt eine Feuer-Aura.",
      },
      "heal-aura": {
        name: "Heil-Aura",
        description: "Den Helden umgibt eine heilende Aura.",
      },
      "sonic-blast-aura": {
        name: "Schallwellen-Aura",
        description: "Den Helden umgibt eine Schallwellen-Aura.",
      },
      "life-drain-aura": {
        name: "Lebensentzug-Aura",
        description: "Den Helden umgibt eine Aura, die Gegnern Leben entzieht.",
      },
      "blizzard-aura": {
        name: "Blizzard-Aura",
        description: "Den Helden umgibt eine Blizzard-Aura.",
      },
      "bomb-kick-aura": {
        name: "Bombenkick-Aura",
        description:
          "Bomben in der Nähe des Helden werden automatisch zurückgekickt.",
      },
      "piercing-damage": {
        name: "Durchschlagschaden",
        description:
          "Fügt den Waffenschlägen des Helden Durchschlagschaden hinzu.",
      },
      "critical-hit": {
        name: "Kritischer Treffer",
        description: "Erhöht die Chance auf kritische Treffer.",
      },
      "medal-boost": {
        name: "Medaillenbonus",
        description: "Mehr Turniermedaillen pro Kampf.",
      },
      "pal-attack-power": {
        name: "Angriffskraft der Pals",
        description: "Erhöht die Angriffskraft deiner Pals.",
      },
      "intimidate-chance": {
        name: "Einschüchterungschance",
        description:
          "Die Waffenschläge des Helden schüchtern Gegner mit etwas Glück ein.",
      },
      "petrify-chance": {
        name: "Versteinerungschance",
        description:
          "Die Waffenschläge des Helden versteinern Gegner mit etwas Glück.",
      },
      "infection-chance": {
        name: "Infektionschance",
        description:
          "Die Waffenschläge des Helden infizieren Gegner mit etwas Glück.",
      },
      "translocation-chance": {
        name: "Versetzungschance",
        description:
          "Die Waffenschläge des Helden versetzen Gegner mit etwas Glück an einen anderen Ort.",
      },
      "stun-chance": {
        name: "Betäubungschance",
        description:
          "Die Waffenschläge des Helden betäuben Gegner mit etwas Glück.",
      },
      "lightning-chance": {
        name: "Blitzchance",
        description:
          "Die Waffenschläge des Helden elektrisieren Gegner mit etwas Glück.",
      },
      "fear-chance": {
        name: "Angstchance",
        description:
          "Die Waffenschläge des Helden jagen Gegnern mit etwas Glück Angst ein.",
      },
      "confusion-chance": {
        name: "Verwirrungschance",
        description:
          "Die Waffenschläge des Helden verwirren Gegner mit etwas Glück.",
      },
    } as Record<string, { name: string; description: string }>,
  },
  /** Runen im Wiki – Namen und Texte sind eigene Übersetzungen */
  runes: {
    title: "Runen",
    sections: {
      units: "Truppen",
      spells: "Zauber",
      obstacles: "Hindernisse",
      items: "Gegenstände",
      costs: "Kosten",
    },
    count: (count: number) => (count === 1 ? "1 Rune" : `${count} Runen`),
    unique: "Einzigartig",
    uniqueEffect: "Zusatzeffekt auf Stufe 6",
    level: "Stufe",
    extra: "Zusatz",
    range: (from: string, to: string) => `${from} bis ${to}`,
    levelHint:
      "Der Wert einer Rune liegt je nach Stufe zwischen den beiden Angaben.",
    costs: {
      required: {
        title: "Runen je Stufe",
        hint: "So viele Runen der Stufe 1 stecken in einer Rune dieser Stufe.",
      },
      upgrade: {
        title: "Perlen zum Aufwerten",
        hint: "Perlen, um Runen von der vorherigen Stufe auf diese Stufe aufzuwerten.",
      },
      apply: {
        title: "Perlen zum Einsetzen",
        hint: "Perlen, um eine Rune dieser Stufe einzusetzen.",
      },
    },
    /** Spalten der Kostentabellen, Schlüssel wie columnKey() */
    columns: {
      runelevel: "Stufe",
      level: "Stufe",
      runeslevelrequired: "Runen der Stufe 1",
      runesrequired: "Benötigte Runen",
      pearlsrequiredforrune: "Perlen je Rune",
      forrunes: "Für 5 Runen",
      pearlscost: "Perlen",
      uniquerunepearlscost: "Einzigartige Rune",
    } as Record<string, string>,
    /** Reiter der Kostentabellen, Schlüssel in Kleinbuchstaben */
    tabs: {
      "item / obstacle": "Gegenstände & Hindernisse",
      "spell / unit": "Zauber & Truppen",
      items: "Gegenstände",
      "spell / unit / obstacle": "Zauber, Truppen & Hindernisse",
    } as Record<string, string>,
    /** Was eine Rune verändert, Schlüssel = englische Angabe in Kleinbuchstaben */
    labels: {
      "damage bonus": "Schadensbonus",
      "speed bonus": "Tempobonus",
      "attack rate bonus": "Angriffsratenbonus",
      "range bonus": "Reichweitenbonus",
      "health bonus": "Gesundheitsbonus",
      resistance: "Resistenz",
      bleed: "Blutung",
      speed: "Tempo",
      "reduced damage per bounce": "Weniger Schaden je Abpraller",
      "life on hit": "Leben pro Treffer",
      "area of effect": "Wirkungsbereich",
      "translocation chance": "Chance auf Versetzen",
      cooldown: "Abklingzeit",
      "stun chance": "Betäubungschance",
      "ghost hp bonus": "Gesundheitsbonus der Geister",
      "spell duration": "Zauberdauer",
      "knockback bonus": "Rückstoßbonus",
      "attack rate": "Angriffsrate",
      "damage range": "Explosionsradius",
      "missile interval": "Geschoss-Intervall",
      "megabomb cooldown": "Abklingzeit der Megabombe",
      "explosion damage": "Explosionsschaden",
      "yeti interval": "Yeti-Intervall",
      "hero health": "Heldengesundheit",
      "health increase": "Gesundheitszuwachs",
      "leadership boost": "Führungsbonus",
      "leadership increase": "Führungszuwachs",
      "normal damage": "Normaler Schaden",
      "increased normal damage": "Mehr normaler Schaden",
      "fire resistance": "Feuerresistenz",
      "poison resistance": "Giftresistenz",
      "ice resistance": "Eisresistenz",
      "blunt resistance": "Wucht-Resistenz",
      farmer: "Bauer",
      "gold boost": "Goldbonus",
      "treasure hunter": "Schatzjäger",
      // Weitere Angaben beim Zusatzeffekt
      "dragon dash": "Drachenstoß",
      "sarcophagus duration": "Dauer des Sarkophags",
    } as Record<string, string>,
    /** Schlüssel = id aus src/data/runes.json */
    texts: {
      "unit-damage": {
        name: "Mehr Schaden",
        description: "Erhöht den Angriffsschaden einer Truppe prozentual.",
      },
      "unit-speed": {
        name: "Mehr Tempo",
        description: "Erhöht die Laufgeschwindigkeit einer Truppe prozentual.",
      },
      "unit-attack-rate": {
        name: "Höhere Angriffsrate",
        description: "Erhöht die Angriffsrate einer Truppe prozentual.",
      },
      "unit-range": {
        name: "Mehr Reichweite",
        description: "Erhöht die Reichweite einer Truppe prozentual.",
      },
      "unit-health": {
        name: "Mehr Gesundheit",
        description: "Erhöht die Gesundheit einer Truppe prozentual.",
      },
      "unit-knight": {
        name: "Ritter: Furchtlos",
        description: "Ritter haben eine höhere Feuerresistenz.",
        unique:
          "Ritter jagen Gegnern bei einem Treffer mit etwas Glück Angst ein.",
      },
      "unit-werewolf": {
        name: "Werwolf: Rudelführer",
        description: "Der Werwolf verursacht Blutungsschaden über Zeit.",
        unique: "Das Heulen des Werwolfs ruft ein Rudel Wolfswelpen herbei.",
      },
      "unit-mortar": {
        name: "Mörser: Toxizität",
        description:
          "Erhöht die Laufgeschwindigkeit des Mörsers. Mörser greifen auch Hindernisse an.",
        unique: "Giftpfützen bleiben auf dem Schlachtfeld zurück.",
      },
      "unit-pyromancer": {
        name: "Pyromant: Inferno",
        description:
          "Der Feuerball des Pyromanten prallt mehrmals ab. Jeder weitere Abpraller richtet weniger Schaden an.",
        unique:
          "Der erste Feuerball des Pyromanten erzeugt beim Aufprall mit etwas Glück eine Lavaspirale.",
        extras: [
          "1 Abpraller",
          "2 Abpraller",
          "3 Abpraller",
          "4 Abpraller",
          "5 Abpraller",
          "6 Abpraller",
        ],
      },
      "unit-ogre": {
        name: "Oger: Sog",
        description: "Oger sind widerstandsfähiger gegen Verlangsamung.",
        unique:
          "Oger ziehen Truppen bei einem Treffer mit etwas Glück zu sich heran.",
      },
      "unit-archer": {
        name: "Bogenschütze: Jäger",
        description: "Der Bogenschütze heilt sich bei jedem Treffer.",
        unique: "Bogenschützen schießen einen zusätzlichen, schwächeren Pfeil.",
      },
      "unit-cultist": {
        name: "Kultist: Drachenkönigin",
        description:
          "Die Angriffe des Kultisten haben einen größeren Wirkungsbereich.",
        unique:
          "Stirbt ein mit dem Bösen Blick markiertes Ziel, wird ein Drache beschworen.",
      },
      "unit-viking": {
        name: "Wikinger: Kriegsherr",
        description:
          "Die Schildangriffe des Wikingers versetzen Ziele mit etwas Glück an einen anderen Ort.",
        unique:
          "Jeder Wikinger bringt seine eigene kleine Ritterarmee mit in die Schlacht.",
      },
      "unit-mummy": {
        name: "Mumie: Nephren-Ka",
        description:
          "Mumien greifen Hindernisse an und verursachen zusätzlich sofortigen Eisschaden, abhängig von ihrem Angriffsschaden.",
        unique:
          "Mumien verwandeln sich in einen Sarkophag, der nach 6 Sekunden explodiert und Eisschaden in Höhe von 10–20 % ihrer maximalen Gesundheit verursacht.",
      },
      "spell-cooldown": {
        name: "Kürzere Abklingzeit",
        description: "Verkürzt die Abklingzeit eines Zaubers prozentual.",
      },
      "spell-power": {
        name: "Mehr Stärke",
        description: "Erhöht die Stärke eines Zaubers prozentual.",
      },
      "spell-hammerstrike": {
        name: "Hammerschlag: Nachbeben",
        description:
          "Der Hammerschlag betäubt bei einem Treffer mit etwas Glück.",
        unique: "Auf jeden Hammerschlag folgt ein zweiter.",
      },
      "spell-black-magic": {
        name: "Schwarze Magie: Dunkler Lich",
        description: "Geister werden mit zusätzlicher Gesundheit beschworen.",
        unique: "Entzieht Gegnern Gesundheit und heilt damit Held und Truppen.",
      },
      "spell-sonic-blast": {
        name: "Schallwelle: Wirbel",
        description: "Verlängert die Dauer der Schallwelle.",
        // Steht so im Wiki – vermutlich von „Hammerstrike“ übernommen
        unique: "Auf jeden Hammerschlag folgt ein zweiter.",
      },
      "spell-earthquake": {
        name: "Erdbeben: Epizentrum",
        description: "Verstärkt den Rückstoß.",
        unique: "Gleichzeitig läuft ein zweites Beben in die Gegenrichtung.",
      },
      "obstacle-power": {
        name: "Mehr Stärke",
        description: "Erhöht die Stärke eines Hindernisses prozentual.",
      },
      "obstacle-health": {
        name: "Mehr Gesundheit",
        description: "Erhöht die Gesundheit eines Hindernisses prozentual.",
      },
      "obstacle-arrow-tower": {
        name: "Pfeilturm: Volltreffer",
        description: "Erhöht die Angriffsrate des Pfeilturms.",
        unique: "Jeder n-te Pfeil tötet eine Truppe sofort.",
      },
      "obstacle-bomb-tower": {
        name: "Bombenturm: Sprengladung",
        description: "Bomben haben einen größeren Explosionsradius.",
        unique:
          "Bombentürme feuern regelmäßig Einschüchterungsbomben ab, die sofort explodieren.",
      },
      "obstacle-firebolt-tower": {
        name: "Feuerblitzturm: Unterdrückung",
        description:
          "Feuerblitztürme feuern regelmäßig explodierende Geschosse ab.",
        unique: "Feuerblitztürme verlangsamen ihre Ziele.",
      },
      "obstacle-skull-tower": {
        name: "Schädelturm: Megabombe",
        description: "Der Schädelturm feuert zusätzlich eine Megabombe ab.",
        unique: "Megabomben zerplatzen in Streubomben.",
      },
      "obstacle-barricade": {
        name: "Barrikade: Sprengkraft",
        description:
          "Barrikaden explodieren, wenn sie zerstört werden, und richten Schaden abhängig von ihrer maximalen Gesundheit an.",
        unique: "Erhöht die Gesundheit einer Barrikade prozentual.",
      },
      "obstacle-blockade": {
        name: "Blockade: Schutz",
        description: "Erhöht die Gesundheit einer Blockade prozentual.",
        unique:
          "Truppen, die über die Blockade springen, erhalten einen Schild.",
      },
      "obstacle-frost-tower": {
        name: "Frostturm: Yeti-Höhle",
        description: "In regelmäßigen Abständen erscheint ein Yeti.",
        unique: "Der Frostturm schleudert regelmäßig einen Schneeball.",
      },
      "item-health": {
        name: "Heldengesundheit",
        description: "Erhöht die Gesundheit des Helden.",
      },
      "item-increased-health": {
        name: "Mehr Heldengesundheit",
        description: "Erhöht die Gesundheit des Helden prozentual.",
      },
      "item-leadership": {
        name: "Führungsbonus",
        description: "Erhöht die Führung.",
      },
      "item-increased-leadership": {
        name: "Mehr Führung",
        description: "Erhöht die Führung prozentual.",
      },
      "item-normal-damage": {
        name: "Normaler Schaden",
        description:
          "Fügt den Waffenschlägen des Helden normalen Schaden hinzu.",
      },
      "item-increased-normal-damage": {
        name: "Mehr normaler Schaden",
        description:
          "Erhöht den normalen Schaden eines Gegenstands prozentual.",
      },
      "item-fire-resistance": {
        name: "Feuerresistenz",
        description: "Verringert den erlittenen Feuerschaden.",
      },
      "item-poison-resistance": {
        name: "Giftresistenz",
        description: "Verringert den erlittenen Giftschaden.",
      },
      "item-ice-resistance": {
        name: "Eisresistenz",
        description: "Verringert den erlittenen Eisschaden.",
      },
      "item-blunt-resistance": {
        name: "Wucht-Resistenz",
        description: "Verringert den erlittenen Wuchtschaden.",
      },
      "item-helmet": {
        name: "Helm: Bauer",
        description: "Senkt die Nahrungskosten von Kämpfen.",
        unique: "Verkürzt die Abklingzeit des Heldenschreis.",
      },
      "item-armor": {
        name: "Rüstung: Goldbonus",
        description: "Erhöht das Gold, das du im Kampf gewinnen kannst.",
        unique: "Erhöht die Laufgeschwindigkeit des Helden.",
      },
      "item-gloves": {
        name: "Handschuhe: Schatzjäger",
        description: "Erhöht die Chance, versteckte Schätze zu finden.",
        unique:
          "Erhöht die Angriffsrate des Helden, solange der Heldenschrei wirkt.",
      },
    } as Record<string, RuneText>,
  },
  common: {
    backHome: "Zurück zur Startseite",
  },
}

/** Deutsche Texte einer Rune; fehlt einer, zeigt die Seite den Wiki-Text */
type RuneText = {
  name: string
  description: string
  /** Zusatzeffekt einer einzigartigen Rune */
  unique?: string
  /** Zusatz je Stufe, z. B. „2 Abpraller“ */
  extras?: string[]
}

/** Struktur aller Übersetzungen – jede Sprache muss genau diese Schlüssel haben */
export type Messages = typeof de
