# Kronrat

Rechner, Wiki und Planer für das Handyspiel **Royal Revolt 2** – auf Deutsch und Englisch, im hellen und dunklen Modus.

🌐 **Live:** [sasch03.github.io/Kronrat](https://sasch03.github.io/Kronrat/)

> Inoffizielles Fan-Projekt. Nicht mit flaregames verbunden oder von flaregames unterstützt.
> Royal Revolt 2 und alle zugehörigen Namen gehören ihren jeweiligen Rechteinhabern.

_English: Kronrat is an unofficial fan site with an upgrade calculator, a quick-reference wiki and a planner for the Conquest Event of Royal Revolt 2. The site itself is available in German and English._

## Funktionen

| Werkzeug        | Was es kann                                                                                                                               | Stand     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Upgrade-Rechner | Gold und Bauzeit für die Upgrades von Türmen, Gebäuden, Truppen und Zaubern zwischen zwei Stufen                                          | verfügbar |
| Wiki            | Steckbrief und alle Stufenwerte von Türmen, Gebäuden, Truppen, Zaubern und Schriftrollen zum schnellen Nachschlagen, mit Baukostenrechner; dazu alle Runen mit ihren Werten je Stufe und Perlenkosten sowie die Ausrüstung des Helden (rund 450 Gegenstände mit Perks und Suche) und eigene Heldensets zum Farmen | verfügbar |
| Simulator       | Karte des Eroberungsevents: Gelände abmalen, Wachtürme und Sonderfelder eintragen, Gebiete berechnen, Karte als Datei teilen              | in Arbeit |

### Simulator – Stand und Plan

Fertig:

- Sechseck-Karte mit allen 2.047 Feldern und den Koordinaten aus dem Spiel (A1 bis AS45)
- Gelände malen, füllen und radieren, mit Rückgängig und Wiederholen
- Wachtürme (Allianz, Stufe 1–4) und Sonderfelder setzen, mit Gebietsvorschau und Warnung bei unmöglichen Standorten
- Gebiete berechnen: welche Allianz welches Feld hält, mit Feldern und Punkten pro Allianz. Bei Überschneidungen
  gewinnt die höhere Turmstufe; gleich hohe Türme gegnerischer Allianzen werden als umkämpft markiert, weil der
  Countdown, der im Spiel entscheidet, nicht bekannt ist.
- Automatisches Speichern im Browser sowie Export und Import als JSON-Datei

Geplant:

1. Kürzeste Wege über die Karte
2. Vorschläge für gute Turmstandorte

## Datenquellen und Lizenzen

- **Spielwerte** (Türme, Gebäude, Geländearten, Wachtürme) stammen aus dem
  [Royal Revolt 2 Wiki](https://royal-revolt-2.fandom.com/wiki/Royal_Revolt_2_Wiki) auf Fandom und stehen unter
  [CC BY-SA](https://www.fandom.com/licensing). Das gilt auch für die daraus erzeugten Dateien in
  [`apps/web/src/data`](apps/web/src/data) und den Export in [`apps/web/data`](apps/web/data).
- **Namen:** Die englischen Namen entsprechen dem Wiki. Die deutschen Namen sind größtenteils eigene Übersetzungen
  und können von den Begriffen im Spiel abweichen.
- **Grafiken:** Das Projekt enthält keine Grafiken aus dem Spiel. Icons stammen von [Lucide](https://lucide.dev/).

## Technik

- [React](https://react.dev/) und [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) als Dev-Server und Build-Tool, [Vitest](https://vitest.dev/) für Tests
- [Tailwind CSS](https://tailwindcss.com/) und [shadcn/ui](https://ui.shadcn.com/) (Base UI) für Gestaltung und Komponenten
- [Turborepo](https://turborepo.com/) für das Monorepo
- Keine Server-Komponente: Die Seite ist statisch, Einstellungen und Karten bleiben im Browser.

## Projektstruktur

```
apps/web/
  data/            Export aus dem Wiki (Quelle für den Import)
  scripts/         Import-Skript für die Wiki-Daten
  src/
    pages/         Seiten: Start, Rechner, Wiki, Simulator
    components/    Bausteine der Oberfläche, conquest/ für den Simulator
    lib/           Berechnungen und Datenlogik, conquest/ für Karte und Editor
    data/          Erzeugte Spieldaten (nicht von Hand bearbeiten)
    i18n/          Texte auf Deutsch (de.ts) und Englisch (en.ts)
packages/ui/       Gemeinsame UI-Komponenten und globale Styles
```

## Lokal starten

Voraussetzung: [Node.js](https://nodejs.org/) 20.19 oder neuer.

```bash
npm install
npm run dev
```

Die Seite läuft dann unter http://localhost:5173/Kronrat/.

## Befehle

| Befehl              | Wirkung                                |
| ------------------- | -------------------------------------- |
| `npm run dev`       | Dev-Server mit Live-Reload             |
| `npm run build`     | Produktions-Build nach `apps/web/dist` |
| `npm test`          | Tests ausführen                        |
| `npm run lint`      | ESLint ausführen                       |
| `npm run typecheck` | TypeScript prüfen                      |
| `npm run format`    | Code mit Prettier formatieren          |

## Spieldaten aktualisieren

Fandom blockiert automatische Abrufe. Deshalb läuft der Import über eine Export-Datei, die du im Browser
herunterlädst:

1. Liste der benötigten Seiten anzeigen:
   ```bash
   npm run wiki:pages --workspace=apps/web
   ```
2. [Special:Export](https://royal-revolt-2.fandom.com/wiki/Special:Export) im Wiki öffnen und die Liste
   in das Feld „Add pages manually“ einfügen.
3. „Include only the current revision“ angehakt lassen, „Include templates“ abwählen und exportieren.
   Die Runen-Vorlagen („Template:DataRune …“) stehen schon in der Liste. Gegenstände und Perks
   („Template:DataItem …“, „Template:PerkDetails …“) liest das Skript aus den Listen der
   vorhandenen Export-Datei. Kommen im Wiki neue Gegenstände dazu, nach dem Import die Seitenliste
   noch einmal erzeugen und erneut exportieren.
4. Die heruntergeladene XML-Datei als `apps/web/data/wiki-export.xml` speichern.
5. Importieren:
   ```bash
   npm run wiki:import --workspace=apps/web
   ```
   Das Skript zeigt pro Seite, wie viele Stufen es gefunden hat und welche Werte fehlen. Es schreibt
   `apps/web/src/data/upgrades.json` (Rechner), `apps/web/src/data/wiki.json` (Wiki),
   `apps/web/src/data/runes.json` (Runen) und `apps/web/src/data/equipment.json` (Ausrüstung).

Der Import braucht Node.js 22.18 oder neuer, weil er TypeScript direkt ausführt.

## Heldensets eintragen

Die Heldensets im Wiki stammen nicht aus dem Fandom-Wiki, sondern aus
[`apps/web/src/data/hero-sets.json`](apps/web/src/data/hero-sets.json). Ein Set sieht so aus:

```json
{
  "$schema": "./hero-sets.schema.json",
  "sets": [
    {
      "name": "XP-Farm Midgame",
      "purposes": ["xp", "medals"],
      "description": "Kurz: wann und wie man das Set einsetzt.",
      "items": {
        "helmet": "Tourney Headgear",
        "armor": "Tourney Plate",
        "boots": "Pennant Chasers"
      }
    }
  ]
}
```

- **`name`**: Name des Sets. Er muss eindeutig sein.
- **`purposes`**: Wofür das Set gedacht ist, einer oder mehrere Werte: `xp`, `gold`, `pearls` (Perlen),
  `skulls` (Schädel), `medals` (Medaillen), `treasure` (Schätze).
- **`description`**: Kurze Beschreibung. Sie ist optional und erscheint in beiden Sprachen so, wie sie
  in der Datei steht.
- **`items`**: Ein Gegenstand je Platz: `helmet`, `cape`, `armor`, `pauldrons`, `weapon`, `gauntlets`, `ring`,
  `belt`, `boots`. Der Name muss so geschrieben sein wie unter Wiki › Ausrüstung. Die Groß- und
  Kleinschreibung ist egal. Plätze ohne Angabe bleiben leer.

Die Seite zeigt zu jedem Gegenstand automatisch Seltenheit, Perks und Set aus `equipment.json`.
`npm test` prüft die Datei und nennt jeden Gegenstand, den es nicht gibt oder der auf dem falschen
Platz steht. Das gilt auch für Namen, die mehrfach vorkommen; bei diesen gehört statt des Namens die
genannte id in die Datei. Weil die Pipeline die Tests vor dem Deployment ausführt, kommt eine
fehlerhafte Datei nicht auf die Live-Seite. Editoren wie VS Code schlagen über `hero-sets.schema.json`
die erlaubten Felder und Werte vor.

Solange die Datei leer ist, zeigt `npm run dev` zur Orientierung ein Beispiel aus
`hero-sets.example.json`. Fehler in der Datei erscheinen dort direkt auf der Seite. Der Build für die
Live-Seite enthält das Beispiel nicht.

## Texte und Übersetzungen

Alle Texte stehen in [`apps/web/src/i18n`](apps/web/src/i18n). `de.ts` ist die Vorlage: Fehlt in `en.ts` eine
Übersetzung, meldet TypeScript die Stelle.

## Deployment

Jeder Push auf `main` prüft und baut die Seite über GitHub Actions ([deploy.yml](.github/workflows/deploy.yml))
und veröffentlicht sie auf GitHub Pages.
