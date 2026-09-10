# CLAUDE.md — Projekt KI-Kontext

> Diese Datei wird von allen 3 AI-Ebenen gelesen.
> Claude Code (Ebene 1) aktualisiert sie laufend.

---

## Aktive Projekte

### MarkOne
**Beschreibung:** Generativer Lern-Workspace. Nutzer beschreibt in natürlicher Sprache was er lernen will → AI generiert einen Multi-Panel-Workspace (Video, PDF, Notizen, Taschenrechner). Layout ist template-basiert, AI lokal via Ollama + Tailscale.
**Status:** In Entwicklung — Magic-Moment-Loop (Intent → UI) ist gebaut, Panels sind Platzhalter, nächste Phase ist funktionale Panel-Inhalte.

### SynthOne
**Beschreibung:** Raspberry Pi Arcade-Synthesizer. USB Arcade Encoder → 6 Buttons + Joystick. 3 Modi: Chord (HiChord-inspiriert), Generative (RND-inspiriert), Combined. Python + pygame + pyo.
**Status:** Phase 1 abgeschlossen (config.py, Ordnerstruktur, requirements.txt). Nächste Phase: input_handler.py.
**Deployment:** `ssh pi@<raspberry-pi>` → `~/arcade-synth/`. RetroPie Ports-Integration geplant.

---

## Tech Stack

- **Sprache:** TypeScript
- **Framework:** Next.js 14 (App Router)
- **UI:** React + Tailwind CSS
- **Panel-Komponenten:** Tiptap (Notizen), PDF.js (PDF), YouTube iframe API (Video)
- **AI-Backend:** Ollama mit `gemma3:12b`, läuft auf lokalem PC (RTX 5060 Ti 16GB)
- **Netzwerk:** Tailscale-Mesh — iPad/Browser spricht von überall mit Heim-PC
- **Plattform-Roadmap:** Web PoC → Capacitor (iPad) → Hybrid mit nativem SwiftUI/PencilKit nur für Notiz-Canvas

---

## Projektstruktur

```
e:\AICoding\
├── MarkOne\                   ← Next.js App (Hauptprojekt)
│   ├── app\
│   │   ├── page.tsx           ← Startseite: Intent-Input → Generate → Workspace
│   │   ├── layout.tsx
│   │   └── api\generate-workspace\route.ts  ← POST /api/generate-workspace
│   ├── components\
│   │   ├── WorkspaceCanvas.tsx            ← CSS-Grid 12-Spalten, rendert Panels
│   │   └── panels\
│   │       ├── NotesPanel.tsx             ← Tiptap-Editor
│   │       ├── PDFPanel.tsx               ← PDF.js
│   │       ├── VideoPanel.tsx             ← YouTube iframe
│   │       └── CalculatorPanel.tsx
│   ├── lib\
│   │   ├── generate.ts        ← Ollama-Aufruf + Prompt + JSON-Schema
│   │   ├── templates.ts       ← Template-Definitionen, validateWorkspace, resolveLayout
│   │   └── types.ts           ← TypeScript-Typen (ResolvedPanel, TemplateName, etc.)
│   ├── .ai\                    ← AI-Kontext & Tasks für MarkOne
│   │   ├── tasks.md
│   │   ├── context.md
│   │   ├── questions.md
│   │   └── prompts.md
│   └── Concept\               ← Konzeptdokumente (PROJECT_SUMMARY.md, etc.)
├── markone-poc-test\           ← PoC-Tests (PowerShell), validiert, nicht mehr aktiv bearbeiten
├── SynthOne\                   ← Raspberry Pi Arcade-Synthesizer
│   ├── config.py               ← Alle Konstanten (Skalen, Buttons, Timing)
│   ├── main.py                 ← Main Loop (Phase 12)
│   ├── input_handler.py        ← Joystick + Button-Handling (Phase 2)
│   ├── mode_manager.py         ← Modi A/B/C (Phase 10)
│   ├── audio\                  ← Synth-Engines, Chord-Logik, Looper, Sequencer
│   ├── visuals\                ← pygame-Visualisierungen (5 Modi)
│   ├── test_input.py           ← Pi-Test: Button-Indizes bestätigen
│   └── ARCADE_SYNTH_TODO.md    ← Vollständige Phasen-Dokumentation
└── CLAUDE.md                   ← Diese Datei
```

---

## Architektur Entscheidungen

| Entscheidung | Begründung | Datum |
|---|---|---|
| **Template-basiertes Layout** statt freier x/y-Koordinaten | Freie Koordinaten führten zu Panel-Overlaps und Panel-Spam bei 5+ Panels. Templates sind deterministisch → immer designed aussehend, Validation trivial. | 2026-05-04 |
| **6 fest definierte Templates** (`single_focus`, `dual_focus`, `triple_parallel`, `focus_with_tools`, `video_study`, `writing`) | Decken 95% der Lern-Use-Cases ab. Neue Use Cases brauchen nur ein neues Template, kein Architektur-Change. | 2026-05-04 |
| **Lokale AI** (Ollama + gemma3:12b) statt Cloud-API | Keine API-Kosten, Privacy, passt zum "indie local-first"-Pitch. Tailscale löst das Heim-WLAN-Limit. | 2026-05-04 |
| **`AIProvider`-Abstraktion** in `lib/generate.ts` | Ermöglicht späteren Wechsel zu Apple Foundation Models oder Cloud ohne Refactor. | 2026-05-04 |
| **Web PoC → Capacitor → Hybrid** statt direkt nativ | Pencil-Latenz ist nur für das Notiz-Canvas kritisch. Alles andere (Layout, Video, PDF, AI-Chat) ist im WebView genauso gut. 5-10x niedrigerer Aufwand für PoC. | 2026-05-04 |

---

## Konventionen & Regeln

- **Coding Style:** ESLint (`.eslintrc.json` vorhanden), Tailwind für alle Styles
- **Naming:** camelCase für Variablen/Funktionen, PascalCase für Komponenten, kebab-case für Dateinamen in `app/`
- **Sprache:** Typen konsequent in `lib/types.ts` zentralisieren, keine `any`-Typen
- **Templates sind load-bearing** — niemals zurück zu freier Positionierung
- **Local-first AI ist Teil des Pitches** — `AIProvider`-Abstraktion beibehalten, nicht direkt auf Ollama koppeln
- **Priorität:** Magic Moment (Intent → Workspace) vor allem anderen. Kein Feature-Creep vor dem funktionalen Loop.

---

## Aktueller Stand

**Zuletzt bearbeitet:** 2026-05-07

**Was bereits funktioniert:**
- Intent-Eingabe UI (page.tsx) vollständig
- `/api/generate-workspace` Route mit Validation + Layout-Resolution
- `WorkspaceCanvas` rendert Panels mit Drag-and-Drop (Slot-Tausch)
- VideoPanel: YouTube-URL-Input, ID-Extraktion (3 Formate), iframe-Embed, ×-Button
- PDFPanel: Datei-Upload (createObjectURL) + URL-Input, browser-nativer iframe-Renderer
- NotesPanel: Tiptap-Editor, Toolbar (B/I/•/H1/H2)
- CalculatorPanel: funktionaler Taschenrechner
- PoC-Generator mit gemma3:12b validiert (4/4 Tests, 4-8s, keine Halluzinationen)

**Offene Tasks (siehe `MarkOne/.ai/tasks.md`):**
- Task 6: Drag-Strip entfernen, DragProps auf Panel-Header-Divs
- Task 7: Panel-Typen `web`/`chat` klären (Option A: entfernen / Option B: ChatPanel bauen)
- Task 8: neutral→stone Farbschema (warmes Braun)

**Nächste Priorität:** Task 6 → Task 8, dann Task 7-Entscheidung.

---

## Für Lokale AI (Ebene 2 & 3)

- Lies immer zuerst `MarkOne/.ai/tasks.md` und `MarkOne/.ai/context.md`
- Halte dich an die Konventionen oben
- **Wichtig:** Templates NICHT anfassen — die Slot-Definitionen in `lib/templates.ts` sind validiert und load-bearing
- Schreib Unklarheiten in `MarkOne/.ai/questions.md`
- Nach Task-Abschluss: `MarkOne/.ai/tasks.md` aktualisieren und Ergebnis in `MarkOne/.ai/context.md` eintragen
