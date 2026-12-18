import type { Messages } from "./de"

/** English texts – must contain exactly the same keys as de.ts */
export const en: Messages = {
  meta: {
    title: "Kronrat – Calculator, wiki and planner for Royal Revolt 2",
  },
  header: {
    brand: "Kronrat",
    tagline: "Calculator, wiki and planner for Royal Revolt 2",
  },
  nav: {
    open: "Open navigation",
    close: "Close navigation",
    home: "Home",
  },
  footer: {
    fanProject: "Unofficial fan project",
    disclaimer:
      "Not affiliated with or endorsed by flaregames. Royal Revolt 2 and all related names belong to their respective owners.",
  },
  theme: {
    toLight: "Switch to light mode",
    toDark: "Switch to dark mode",
    shortcut: "Key D",
  },
  language: {
    label: "Language",
    de: "German",
    en: "English",
  },
  home: {
    eyebrow: "Kronrat for Royal Revolt 2",
    title: "Welcome, King",
    intro:
      "Calculators and simulators for Royal Revolt 2. Pick a tool and plan your next moves.",
  },
  tools: {
    calculator: {
      title: "Upgrade calculator",
      description:
        "Gold and build time for upgrading towers and buildings, using data from the Royal Revolt 2 Wiki.",
    },
    wiki: {
      title: "Wiki",
      description:
        "Look up every tower and building stat: damage, resistances, requirements and every level.",
    },
    simulator: {
      title: "Simulator",
      description: "Plan routes and watchtowers on the Conquest Event map.",
    },
  },
  status: {
    planned: "Coming soon",
    available: "Open",
  },
  comingSoon: {
    badge: "In progress",
    text: "This tool is still being forged.",
  },
  notFound: {
    title: "No kingdom here",
    text: "This page doesn't exist.",
  },
  upgrades: {
    intro:
      "Pick a tower or building and the levels. The calculator adds up the costs and build time.",
    category: "Category",
    categories: { tower: "Towers", building: "Buildings" },
    item: "Object",
    from: "From level",
    to: "To level",
    level: (level) => `Level ${level}`,
    notBuilt: "Not built",
    total: "Total cost",
    time: "Total build time",
    free: "Free",
    summary: (count, from, to) =>
      `${count} ${count === 1 ? "level" : "levels"}, from ${from} to ${to}`,
    showSteps: "Show each level",
    columns: { level: "Level", cost: "Cost", time: "Build time" },
    unknown: "unknown",
    currencies: {
      gold: "Gold",
      pearls: "Pearls",
      gems: "Gems",
      unknown: "Unknown currency",
    },
    duration: { units: { d: "d", h: "h", m: "m", s: "s" }, separator: "" },
    incomplete: "Incomplete data",
    missingCost: (levels) => `The wiki has no cost for level ${levels}.`,
    missingTime: (levels) => `The wiki has no build time for level ${levels}.`,
    missingLevels: (levels) =>
      `Level ${levels} is missing from the wiki table.`,
    incompleteHint: "The totals only include the known values.",
    stale:
      "This wiki page hasn't been edited for more than a year. Best to check the values against the game.",
    costRule:
      "As in the wiki, the row “Level N” shows the cost of reaching level N.",
    source: "Data",
    wikiPage: (name) => `Wiki page “${name}”`,
    openInWiki: (name) => `View ${name} in the wiki`,
    edited: "last edited",
    license: "License",
    empty: {
      title: "No game data yet",
      text: "The upgrade data comes from the Royal Revolt 2 Wiki and hasn't been imported yet.",
    },
  },
  simulator: {
    intro:
      "The Conquest Event map with every tile and its coordinates. Paint in the terrain, add watchtowers and special tiles and see which alliance holds which tiles – route planning and tower planning will follow.",
    map: {
      label: "Conquest map",
      description: (count) => `Hex map with ${count} tiles`,
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      fit: "Show the whole map",
      hints: {
        view: "Drag to move the map, Ctrl + mouse wheel to zoom, click to select a tile.",
        paint:
          "Press and drag to paint the selected terrain. Move the map with the middle mouse button, the scrollbars or the “View” tool.",
        fill: "A click fills the connected area of the same terrain – an empty area too, up to its borders.",
        build:
          "A click places the selected building. A new tower replaces the old one on that tile. Move the map with the middle mouse button or the “View” tool.",
      },
    },
    tools: {
      label: "Tool",
      view: "View",
      paint: "Paint",
      fill: "Fill",
      build: "Build",
      hints: {
        view: "Move the map and select tiles",
        paint: "Paint terrain onto tiles",
        fill: "Fill a connected area with terrain",
        build: "Place watchtowers and special tiles",
      },
    },
    brush: {
      label: "Brush",
      size: (count) => (count === 1 ? "1 tile" : `${count} tiles`),
    },
    undo: "Undo (Ctrl+Z)",
    redo: "Redo (Ctrl+Y)",
    coordinates: "Coordinates",
    on: "On",
    off: "Off",
    showCoordinates: "Show coordinates",
    hideCoordinates: "Hide coordinates",
    showTerritory: "Colour territories",
    hideTerritory: "Hide territories",
    search: {
      label: "Find tile",
      placeholder: "e.g. AB12",
      submit: "Show tile",
      invalid: (first, last) =>
        `This tile isn't on the map. Tiles range from ${first} to ${last}.`,
    },
    palette: {
      label: "Selection",
      terrain: "Terrain",
      buildings: "Buildings",
      hint: "Pick a terrain and paint it onto the map. The number shows how many tiles already have it.",
      groups: {
        buildable: "Buildable",
        walkable: "Walkable, not buildable",
        impassable: "Impassable",
      },
      eraser: "Remove terrain",
    },
    buildings: {
      hint: "Pick a building and click a tile. For a watchtower, the light area shows the territory it covers.",
      watchtower: "Watchtower",
      alliance: "Alliance",
      level: "Level",
      levelValue: (level) => `Level ${level}`,
      stats: (tiles, defense, troops) =>
        `Territory ${tiles} tiles · defense × ${defense} · up to ${troops} troops`,
      features: "Special tiles",
      remove: "Remove building",
    },
    features: {
      names: {
        "abandoned-mine": "Abandoned Mine",
        "ancient-library": "Ancient Library",
        "remote-village": "Remote Village",
        "pearl-mine": "Pearl Mine",
        "magic-potion": "Magic Potion",
      },
      effects: {
        "abandoned-mine": "Boosts stone generation speed.",
        "ancient-library": "Boosts wisdom generation speed.",
        "remote-village": "Boosts troop generation speed.",
        "pearl-mine": "Gives a one-time burst of pearls.",
        "magic-potion": "Gives a one-time burst of magic potions.",
      },
    },
    alliances: {
      title: "Alliances",
      hint: "Each alliance starts with its stronghold in one corner of the map. Name them and mark your own – its towers get a ring.",
      corners: {
        1: "Top left",
        2: "Top right",
        3: "Bottom left",
        4: "Bottom right",
      },
      namePlaceholder: "Alliance name",
      nameLabel: (corner) => `Alliance name (${corner})`,
      own: "Ours",
      noOwn: "Don't mark any alliance as ours",
      towers: (count, formatted) =>
        count === 1 ? "1 tower" : `${formatted} towers`,
    },
    territory: {
      title: "Territories",
      hint: "Every watchtower claims the tiles in its territory. Where opposing territories overlap, the higher level gets the tiles.",
      empty:
        "No watchtowers placed yet. Once you build towers, this shows how many tiles and points each alliance holds.",
      columns: { alliance: "Alliance", tiles: "Tiles", points: "Points" },
      own: "ours",
      unknownPoints: (count, formatted) =>
        count === 1
          ? "1 tile without known points"
          : `${formatted} tiles without known points`,
      contested: (count, formatted) =>
        count === 1
          ? "1 tile is contested:"
          : `${formatted} tiles are contested:`,
      more: (count) => `+ ${count} more`,
      contestedHint:
        "Towers of the same level from opposing alliances overlap here. In the game the tower with the lowest countdown wins – the simulator doesn't know it, so these tiles count for nobody.",
      pointsHint:
        "Points are the sum of the tile points from the wiki; they count once a tower has finished building. Special tiles and tiles without terrain have no known points.",
    },
    terrains: {
      grassland: "Grassland",
      "green-hills": "Green Hills",
      forest: "Forest",
      swamp: "Swamp",
      desert: "Desert",
      "mysterious-shrine": "Mysterious Shrine",
      boneyard: "Boneyard",
      "rocky-hills": "Rocky Hills",
      "dragon-skull": "Dragon Skull",
      mountains: "Mountains",
      water: "Water",
    },
    file: {
      title: "File",
      hint: "Save the map as a file, share it with your alliance or load a map. You can also drop a file here.",
      name: "Map name",
      namePlaceholder: "e.g. Conquest December",
      defaultName: "Conquest map",
      export: "Export",
      import: "Import",
      exported: (file) => `Saved as “${file}”.`,
      imported: (name, count) => {
        const tiles =
          count === 1
            ? "1 tile"
            : `${new Intl.NumberFormat("en").format(count)} tiles`
        return name
          ? `Loaded “${name}” – ${tiles} with data.`
          : `Map loaded – ${tiles} with data.`
      },
      skipped: (tiles) =>
        `These tiles were invalid and have been skipped: ${tiles}`,
      undoHint: "Use “Undo” to bring back the previous map.",
      errors: {
        "invalid-json":
          "The file couldn't be read. Is it a JSON file from this simulator?",
        "wrong-format": "This isn't a map from this simulator.",
        "unsupported-version":
          "This file comes from a newer version of the simulator. Reload the page and try again.",
        "invalid-layout": "The map size in this file is invalid.",
        "too-large": "The file is too large for a map (2 MB at most).",
        "read-failed": "The file couldn't be opened.",
      },
    },
    tile: {
      title: "Tile",
      none: "Click a tile with the “View” tool or find it by its coordinate.",
      column: "Column",
      row: "Row",
      terrain: "Terrain",
      noTerrain: "Not set",
      movementCost: "Movement cost",
      points: "Points",
      attack: "Attack",
      defense: "Defense",
      watchtower: "Watchtower",
      buildable: "can be built here",
      notBuildable: "can't be built here",
      impassable: "Impassable – heroes can't enter this tile.",
      neighbors: "Neighbouring tiles",
      feature: "Special tile",
      noFeature: "None",
      tower: "Watchtower",
      noTower: "No tower",
      level: "Level",
      territory: "Territory",
      towerDefense: "Tower defense",
      vision: "Vision range",
      maxTroops: "Max. troops",
      tiles: (count) => `${count} tiles`,
      claim: {
        label: "Belongs to",
        none: "no territory",
        towers: (level, count) =>
          count === 1 ? `Level ${level} tower on` : `Level ${level} towers on`,
        contested: (names) => `Contested: ${names}`,
      },
      conflicts: {
        terrain:
          "According to the wiki, no watchtower can stand on this terrain. Is the terrain right?",
        feature:
          "According to the wiki, no watchtower can stand on special tiles.",
      },
      source:
        "Values from the Royal Revolt 2 Wiki, pages “Conquest Tiles” and “Watchtower” (CC BY-SA).",
    },
    info: {
      title: "Map",
      progress: (filled, total) => `${filled} of ${total} tiles have terrain`,
      progressLabel: "Mapping progress",
      columns: (first, last, count) => `${count} columns (${first} to ${last})`,
      rows: (count) => `${count} rows`,
      tiles: (count) => `${count} tiles`,
      saved:
        "Saved automatically in this browser. Use export for other devices or your alliance.",
      conflicts: (count, formatted) =>
        count === 1
          ? "1 watchtower stands where, according to the wiki, none can:"
          : `${formatted} watchtowers stand where, according to the wiki, none can:`,
      clear: "Clear the whole map",
      clearConfirm:
        "Remove terrain, special tiles and watchtowers from every tile? You can bring it back with “Undo” while the page is open.",
    },
  },
  wiki: {
    intro:
      "Every tower and building stat from the Royal Revolt 2 Wiki – for quick lookup.",
    towers: "Towers",
    profile: "Profile",
    requirement: (level) => `Inventor's Workshop level ${level}`,
    resistances: "Resistances",
    weaknesses: "Weaknesses",
    perks: "Perks",
    none: "none",
    levels: "Levels",
    levelCount: (count) => `${count} levels`,
    tableHint: "The cost and build time in a row are for reaching that level.",
    costs: "Build costs",
    costsHint:
      "Tip: click a level in the table to make it your target. The selected range is highlighted.",
    selectTarget: (level) => `Make level ${level} the target`,
    openCalculator: "Open in the upgrade calculator",
    stats: {
      requirement: "Unlocked at",
      damage: "Damage type",
      range: "Range",
      attackrate: "Attack rate",
      heal: "Heal",
      healrate: "Heal rate",
      petrifychance: "Petrify chance",
      petrifyrange: "Petrify range",
      shockduration: "Shock duration",
      charges: "Charges",
      unlockforge: "Forge from",
      maxpearlcost: "Max. pearl cost",
      maxcooldowntime: "Max. cooldown",
      rune: "Rune",
      uniquerune: "Unique rune",
      type: "Damage type",
    },
    types: {
      health: "Health",
      piercing: "Piercing",
      blunt: "Blunt",
      fire: "Fire",
      ice: "Ice",
      poison: "Poison",
      normal: "Normal",
      lightning: "Lightning",
      corrosion: "Corrosion",
      range: "Range",
      attackRate: "Attack rate",
      healRate: "Heal rate",
      healing: "Healing",
      bluntResistance: "Blunt resistance",
      normalResistance: "Normal resistance",
    },
    columns: {
      level: "Level",
      health: "Health",
      damage: "Damage",
      attackrate: "Attack rate",
      range: "Range",
      upgradecost: "Cost",
      upgradetime: "Build time",
      xp: "XP",
      petrifychance: "Petrify chance",
      petrifyrange: "Petrify range",
      heal: "Heal",
      healrate: "Heal rate",
      shockduration: "Shock duration",
      maxjolts: "Max. jolts",
      joltrange: "Jolt range",
      maxbombsthrown: "Max. bombs",
      requirement: "Requirement",
      requirements: "Requirements",
      requirementsbuildings: "Building",
      levelbuildings: "Max. level",
      capacity: "Capacity",
      productionperhour: "Production/h",
      incomeperhour: "Income/h",
      filltime: "Fill time",
      hourstofill: "Fill time",
      boostduration: "Boost duration",
      goldprotected: "Gold protected",
      unlockedtroop: "Unlocked troop",
      unlockedspell: "Unlocked spell",
      unlockedscroll: "Unlocked scroll",
      unlockedstructure: "Unlocked structures",
      meltdowntimeperpearl: "Meltdown time/pearl",
      maxdonation: "Max. donation",
      instatroopcooldown: "Insta-troop cooldown",
      instatroopunlock: "Insta-troop",
      waves: "Waves",
      wavetime: "Wave time",
      maxmorale: "Max. morale",
      pathstowersobstacles: "Paths · Towers · Obstacles",
      attacktime: "Attack time",
    },
    values: {
      varies: "varies",
      "not available": "not available",
      "increased health": "Increased health",
      "increased power": "Increased power",
      regeneration: "Regeneration",
      free: "free",
    },
    empty: {
      title: "No tower data yet",
      text: "The tower data comes from the Royal Revolt 2 Wiki and hasn't been imported yet.",
    },
  },
  /**
   * Tower and building names, as in the wiki (singular).
   * Schlüssel = id aus src/data/upgrades.json. Fehlt ein Name, zeigt der
   * Rechner den englischen Wiki-Namen; ein Test meldet fehlende Einträge.
   */
  upgradeItems: {
    "arrow-tower": "Arrow Tower",
    "basilisk-tower": "Basilisk Tower",
    "bomb-tower": "Bomb Tower",
    "corrosion-tower": "Corrosion Tower",
    "firebolt-tower": "Firebolt Tower",
    "frost-tower": "Frost Tower",
    "gargoyle-tower": "Gargoyle Tower",
    "heal-tower": "Heal Tower",
    "lightning-tower": "Lightning Tower",
    "skull-tower": "Skull Tower",
    "snake-tower": "Snake Tower",
    "throne-room": "Throne Room",
    "treasure-chamber": "Treasure Chamber",
    farms: "Farm",
    taverns: "Tavern",
    silo: "Silo",
    "troop-academy": "Troop Academy",
    "wizards-tower": "Wizard's Tower",
    "inventors-workshop": "Inventor's Workshop",
    blacksmith: "Blacksmith",
    "castle-gate": "Castle Gate",
    "alliance-tower": "Alliance Tower",
    "castle-guard": "Castle Guard",
  },
  common: {
    backHome: "Back to home",
  },
}
