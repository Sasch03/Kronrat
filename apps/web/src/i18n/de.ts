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
      title: "Rechner",
      description:
        "Berechne Ressourcen, Kosten und weitere Werte für deine Planung.",
    },
    simulator: {
      title: "Simulator",
      description:
        "Simuliere Spielsituationen und vergleiche verschiedene Konfigurationen.",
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
  common: {
    backHome: "Zurück zur Startseite",
  },
}

/** Struktur aller Übersetzungen – jede Sprache muss genau diese Schlüssel haben */
export type Messages = typeof de
