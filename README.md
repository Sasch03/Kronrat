# RR2 Tools

Rechner und Simulatoren für **Royal Revolt 2** – ein privates Hobby- und Testprojekt.

🌐 **Live:** [sasch03.github.io/rr2-tools](https://sasch03.github.io/rr2-tools/)

## Status

| Werkzeug  | Beschreibung                                                | Stand   |
| --------- | ----------------------------------------------------------- | ------- |
| Rechner   | Ressourcen, Kosten und weitere Werte berechnen              | geplant |
| Simulator | Spielsituationen simulieren und Konfigurationen vergleichen | geplant |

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
| `npm run format`    | Code mit Prettier formatieren          |

## Deployment

Jeder Push auf `main` baut die Seite über GitHub Actions ([deploy.yml](.github/workflows/deploy.yml)) und veröffentlicht sie auf GitHub Pages.
