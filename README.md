# RR2 Tools

Rechner und Simulatoren für **Royal Revolt 2** – ein privates Hobby- und Testprojekt.

🌐 **Live:** [sasch03.github.io/rr2-tools](https://sasch03.github.io/rr2-tools/)

## Status

| Werkzeug        | Beschreibung                                                 | Stand                                      |
| --------------- | ------------------------------------------------------------ | ------------------------------------------ |
| Upgrade-Rechner | Gold und Bauzeit für Upgrades von Türmen und Gebäuden        | verfügbar (Daten müssen importiert werden) |
| Wiki            | Steckbrief und alle Stufenwerte jedes Turms zum Nachschlagen | verfügbar                                  |
| Simulator       | Wege und Wachtürme auf der Karte des Eroberungsevents planen | in Arbeit: Karte, Gelände, Gebäude und Export/Import stehen     |

## Technik

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) als Dev-Server und Build-Tool
- [Tailwind CSS](https://tailwindcss.com/) und [shadcn/ui](https://ui.shadcn.com/) (Base UI) für Styling und Komponenten
- [Turborepo](https://turborepo.com/) für das Monorepo

## Projektstruktur

```
apps/
  web/          Die Webseite (Seiten, Header, Navigation)
packages/
  ui/           Gemeinsame UI-Komponenten und globale Styles
```

## Lokal starten

Voraussetzung: Node.js ≥ 20.19

```bash
npm install
npm run dev
```

Die Seite läuft dann unter http://localhost:5173/rr2-tools/.

## Befehle

| Befehl              | Wirkung                                |
| ------------------- | -------------------------------------- |
| `npm run dev`       | Dev-Server mit Live-Reload             |
| `npm run build`     | Produktions-Build nach `apps/web/dist` |
| `npm run lint`      | ESLint ausführen                       |
| `npm run typecheck` | TypeScript-Prüfung                     |
| `npm test`          | Tests ausführen (Vitest)               |
| `npm run format`    | Code mit Prettier formatieren          |

## Spieldaten aktualisieren

Die Upgrade-Daten stammen aus dem [Royal Revolt 2 Wiki](https://royal-revolt-2.fandom.com/wiki/Royal_Revolt_2_Wiki)
(Lizenz [CC BY-SA](https://www.fandom.com/licensing)). Fandom blockiert automatische Abrufe, deshalb
läuft der Import über eine Export-Datei, die du im Browser herunterlädst:

1. Seitenliste anzeigen:
   ```bash
   npm run wiki:pages --workspace=apps/web
   ```
2. [Special:Export](https://royal-revolt-2.fandom.com/wiki/Special:Export) im Wiki öffnen und die Liste
   in das Feld „Add pages manually“ einfügen.
3. „Include only the current revision“ angehakt lassen, „Include templates“ abwählen, exportieren.
4. Die heruntergeladene XML-Datei als `apps/web/data/wiki-export.xml` speichern.
5. Importieren:
   ```bash
   npm run wiki:import --workspace=apps/web
   ```
   Das Skript zeigt pro Seite, wie viele Stufen es gefunden hat und welche Werte fehlen,
   und schreibt `apps/web/src/data/upgrades.json` (Rechner) und `apps/web/src/data/wiki.json` (Wiki).

Der Import braucht Node.js ≥ 22.18, weil er TypeScript direkt ausführt.

## Deployment

Jeder Push auf `main` baut die Seite über GitHub Actions ([deploy.yml](.github/workflows/deploy.yml)) und veröffentlicht sie auf GitHub Pages.
