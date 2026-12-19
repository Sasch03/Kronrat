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
        "Alle Werte von Türmen, Gebäuden, Truppen, Zaubern und Schriftrollen zum Nachschlagen: Schaden, Resistenzen, Voraussetzungen und jede Stufe.",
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
      "Die Werte aller Türme, Gebäude, Truppen, Zauber und Schriftrollen aus dem Royal Revolt 2 Wiki – zum schnellen Nachschlagen.",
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
  common: {
    backHome: "Zurück zur Startseite",
  },
}

/** Struktur aller Übersetzungen – jede Sprache muss genau diese Schlüssel haben */
export type Messages = typeof de
