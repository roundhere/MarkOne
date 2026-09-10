# MarkOne — Generative Study Workspace

## Das Problem

Studieren mit digitalen Ressourcen bedeutet heute: manuell Fenster arrangieren, zwischen Apps wechseln, Kontext verlieren. Eine Vorlesung auf YouTube, die Folien als PDF, ein Notiz-Tool — drei separate Apps, jede Session neu aufgebaut, kein Zusammenhang zwischen den Inhalten.

**MarkOne löst das.** Du beschreibst wie du lernen möchtest. Der Workspace baut sich selbst.

---

## Die Idee

```
Du schreibst:
"Ich schaue Vorlesung 3 Thermodynamik [YouTube-Link]
 mit den Folien [PDF], möchte mitschreiben"

MarkOne generiert:
┌─────────────────┬──────────────┬─────────────────┐
│   Video Player  │  PDF Viewer  │  Notiz-Editor   │
│                 │              │                  │
│  [Vorlesung 3]  │  [Folie 12]  │  AI hilft dir   │
│                 │              │  beim Schreiben  │
└─────────────────┴──────────────┴─────────────────┘
  + Video wird transkribiert
  + Zeitstempel verknüpft mit Folien-Seiten
  + "Was wurde bei 14:30 erklärt?" → sofort beantwortbar
```

---

## Kern-Prinzip: Generative UI

Das Interface ist keine feste Oberfläche — es ist eine Antwort auf deine Absicht.

- **Der Rahmen** bleibt immer gleich (Vertrauen, Orientierung)
- **Die Werkzeuge darin** generieren sich per Kontext

Du öffnest keine App. Du beschreibst eine Aufgabe.

---

## Was MarkOne von bestehenden Tools unterscheidet

| Tool | Problem |
|---|---|
| Notability | Kein Video, kein AI, nur iPad |
| Notion / Obsidian | Statisch, kein Video-Kontext, kein Auto-Setup |
| Otter.ai | Nur Transkription, kein Workspace |
| OS Split-Screen | Kein AI, kein Kontext, bei jeder Session neu |

**MarkOne:** Intent → Auto-Layout → AI-Inhalte → Memory

---

## Features (PoC)

### Workspace-Generation
- Natürlichsprachliche Beschreibung des Lernsetups
- Claude AI interpretiert die Beschreibung und erstellt die Panel-Konfiguration
- Unterstützte Panel-Typen: YouTube-Video, lokales Video, PDF/Slides, Notiz-Editor
- 2–3 Panels, responsives Layout

### AI-gestützte Inhalte
- **Transkription** von Videos im Hintergrund
- **Zusammenfassung** von Abschnitten auf Abruf ("Fasse die letzten 10 Minuten zusammen")
- **Timestamped Notes** — jede Notiz ist mit dem Video-Zeitpunkt verknüpft
- **Kontext-Fragen** — "Was wurde auf Folie 7 erklärt?"

### Memory
- Workspaces werden gespeichert und wiederhergestellt
- Nächste Session: Setup ist sofort da

---

## Die 3 Evolutionsstufen

```
Phase 1 — Aktiv        Phase 2 — Proaktiv       Phase 3 — Ambient
─────────────────      ─────────────────────     ─────────────────
Du beschreibst →       "Gleiches Setup wie        Workspace ist fertig
Workspace baut         letzte Woche?"             bevor du ihn öffnest
sich auf               Memory schlägt vor         No-UI
```

---

## Tech Stack

| Layer | Technologie |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI | React + Tailwind CSS |
| AI / LLM | Claude API (claude-sonnet-4-6) |
| Notes Editor | Tiptap |
| PDF Viewer | react-pdf / PDF.js |
| Video | YouTube iframe API + HTML5 `<video>` |
| Transkription | AssemblyAI / Whisper API |
| Memory (PoC) | LocalStorage / IndexedDB |
| Deployment | Vercel |

---

## Projektstruktur

```
markone/
├── app/
│   ├── page.tsx                    # Landing — Workspace beschreiben
│   ├── workspace/[id]/page.tsx     # Generierter Workspace
│   └── api/
│       ├── generate-workspace/     # Claude API → Panel-Config
│       └── summarize/              # Video-Zusammenfassung
├── components/
│   ├── WorkspaceCanvas.tsx         # Konstanter Rahmen
│   ├── panels/
│   │   ├── VideoPanel.tsx
│   │   ├── PdfPanel.tsx
│   │   └── NotesPanel.tsx
│   └── WorkspaceDescriptionInput.tsx
├── lib/
│   ├── claude.ts                   # Anthropic SDK wrapper
│   └── workspace-memory.ts         # LocalStorage CRUD
└── types/
    └── workspace.ts                # Panel, WorkspaceConfig types
```

---

## Build-Reihenfolge

1. **Workspace-Generation** — Textfeld + Claude API Route (der Magic Moment)
2. **Panel-Komponenten** — Video, PDF, Notes einzeln bauen
3. **WorkspaceCanvas** — Panels zusammenfügen, Layout-Engine
4. **AI-Features** — Transkription, Zusammenfassung, Timestamp-Linking
5. **Memory** — Speichern & Laden von Workspaces

---

*MarkOne — Phase 1 PoC. Ziel: den Magic Moment erlebbar machen.*
