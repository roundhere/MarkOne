# CLAUDE.md — MarkOne

> Projekt-Gedächtnis für alle AI-Ebenen (Claude Code als Architekt/Reviewer, lokale Modelle via Aider als Umsetzer).
> Claude Code hält diese Datei aktuell.

---

## Projekt

**MarkOne** ist ein generativer Lern-Workspace. Der Nutzer beschreibt in natürlicher Sprache, was er lernen will. Die AI wählt ein Layout-Template und belegt es mit Panels (Video, PDF, Notizen, Taschenrechner, Chat). Die AI läuft lokal über Ollama.

**Status:** Funktionsfähiger PoC. Der Magic-Moment-Loop (Intent → Workspace) und alle 5 Panel-Typen funktionieren, CI/CD auf K3s steht.

---

## Tech Stack

- **Sprache:** TypeScript
- **Framework:** Next.js 14 (App Router), `output: 'standalone'`
- **UI:** React + Tailwind CSS (Farbschema: stone)
- **Layout:** react-resizable-panels (Resize + Drag-and-Drop-Slot-Tausch)
- **Panels:** Tiptap (Notizen), browser-nativer iframe-Renderer (PDF), YouTube-iframe (Video), Ollama-Streaming (Chat)
- **AI-Backend:** Ollama mit `gemma3:12b` auf lokalem PC (RTX 5060 Ti 16GB), konfigurierbar über `OLLAMA_BASE_URL` / `OLLAMA_MODEL`
- **Netzwerk:** Tailscale-Mesh, Browser/iPad erreicht den Heim-PC von überall
- **Deployment:** Docker (Multi-Stage) → GHCR → K3s-Homeserver via GitHub Actions + Tailscale + SSH
- **Entwicklung:** Claude Code (Plan/Check) + Aider mit `devstral:24b` (Act)
- **Plattform-Roadmap:** Web PoC → Capacitor (iPad) → Hybrid mit nativem SwiftUI/PencilKit nur für das Notiz-Canvas

---

## Projektstruktur

```
MarkOne/
├── app/
│   ├── page.tsx                          ← Intent-Input → Loading → Workspace
│   ├── layout.tsx
│   └── api/
│       ├── generate-workspace/route.ts   ← POST: Intent → Ollama → Validierung → Layout
│       └── chat/route.ts                 ← POST: Streaming-Chat mit Ollama
├── components/
│   ├── WorkspaceCanvas.tsx               ← Rendert die 6 Templates, Drag-and-Drop, Notizen-Kontext für Chat
│   └── panels/                           ← NotesPanel, VideoPanel, PDFPanel, CalculatorPanel, ChatPanel
├── lib/
│   ├── generate.ts                       ← Prompt + JSON-Schema + Ollama-Aufruf
│   ├── templates.ts                      ← Template-Definitionen, validateWorkspace, resolveLayout
│   └── types.ts                          ← Zentrale Typen
├── .ai/                                  ← Koordination zwischen den AI-Ebenen
│   ├── tasks.md                          ← Task-Queue
│   ├── context.md                        ← Übergabe, Erkenntnisse, bekannte Bugs
│   ├── questions.md                      ← Rückfragen der lokalen AI
│   ├── prompts.md                        ← Prompt-Vorlagen pro Ebene
│   ├── agent-rules.md                    ← Regeln für lokale Modelle
│   └── docs/                             ← Konzept, Modell-Auswertung, Dev-Notes, Cheat Sheets
├── .archive/markone-poc-test/            ← PoC-Tests (PowerShell), abgeschlossen, nicht mehr bearbeiten
├── k8s/                                  ← Deployment, Service, Ingress
├── .github/workflows/deploy.yml          ← CI/CD
├── Dockerfile
└── CICDKube.md                           ← Setup-Anleitung CI/CD + K3s
```

---

## Architektur-Entscheidungen

| Entscheidung | Begründung | Datum |
|---|---|---|
| **Template-basiertes Layout** statt freier x/y-Koordinaten | Freie Koordinaten führten zu Panel-Overlaps und Panel-Spam bei 5+ Panels. Templates sind deterministisch → immer designed aussehend, Validation trivial. | 2026-05-04 |
| **6 fest definierte Templates** (`single_focus`, `dual_focus`, `triple_parallel`, `focus_with_tools`, `video_study`, `writing`) | Decken 95% der Lern-Use-Cases ab. Neue Use Cases brauchen nur ein neues Template, kein Architektur-Change. | 2026-05-04 |
| **Lokale AI** (Ollama + gemma3:12b) statt Cloud-API | Keine API-Kosten, Privacy, passt zum "indie local-first"-Pitch. Tailscale löst das Heim-WLAN-Limit. | 2026-05-04 |
| **Web PoC → Capacitor → Hybrid** statt direkt nativ | Pencil-Latenz ist nur für das Notiz-Canvas kritisch. Alles andere ist im WebView genauso gut. 5-10x niedrigerer Aufwand für PoC. | 2026-05-04 |
| **PDF über browser-nativen iframe** statt PDF.js-Canvas | Reicht für den PoC, keine Zusatz-Dependency. Seitennavigation übernimmt der Browser. | 2026-05-05 |
| **`devstral:24b` als ausführendes lokales Modell** statt qwen2.5-coder 32b/14b | Einziges getestetes Modell, das Multi-File-Tasks zuverlässig im Diff-Format abschließt. Siehe `.ai/docs/MODEL_EVALUATION.md`. | 2026-05-09 |
| **Chat statt `web`-Panel** | `web` und `chat` wurden in Task 7 entfernt (silent fallback auf PDF). `chat` kam in Task 13 als echtes ChatPanel zurück, `web` bleibt draußen. | 2026-05-09 |
| **K3s-Homeserver statt Cloud-Hosting** | Gleiche local-first-Logik wie bei der AI. Deployment über Tailscale, keine öffentlich offenen Ports. | 2026-09-11 |

---

## Konventionen & Regeln

- **Coding Style:** ESLint, Tailwind für alle Styles, Farbschema stone
- **Naming:** camelCase für Variablen/Funktionen, PascalCase für Komponenten, kebab-case für Dateinamen in `app/`
- **Typen** konsequent in `lib/types.ts` zentralisieren, keine `any`-Typen
- **Templates sind load-bearing.** Niemals zurück zu freier Positionierung.
- **Local-first AI ist Teil des Pitches.** Ollama nicht weiter verstreuen. Ziel ist eine `AIProvider`-Abstraktion (noch nicht umgesetzt, `generate.ts` und `chat/route.ts` rufen Ollama aktuell direkt auf).
- **Priorität:** Magic Moment (Intent → Workspace) vor allem anderen. Kein Feature-Creep.
- **Commits:** nur nach Review, keine Auto-Commits durch lokale Modelle (`auto-commits: false` in `.aider.conf.yml`)
- **Keine privaten Daten ins Repo** (öffentlich sichtbar): keine `.env*`, keine Chat-Verläufe, keine Hostnamen/IPs/Usernamen

---

## Aktueller Stand

**Zuletzt bearbeitet:** 2026-12-05

**Was funktioniert:**
- Intent-Eingabe mit Vollbild-Loading-State und nutzerfreundlichen Fehlermeldungen inkl. Retry
- `/api/generate-workspace`: Ollama Structured Output (JSON-Schema) → `validateWorkspace` → `resolveLayout`
- `WorkspaceCanvas`: alle 6 Templates, Resize-Handles, Drag-and-Drop-Slot-Tausch über die Panel-Header
- VideoPanel, PDFPanel, NotesPanel, CalculatorPanel, ChatPanel (Streaming, Notizen als Kontext)
- CI/CD: Push auf `main` → Image auf GHCR (Build-Job grün). Deploy auf K3s per manuellem Workflow-Start, Erreichbarkeit des K3s-Hosts noch in Arbeit (siehe `CICDKube.md`)
- `tsc --noEmit` fehlerfrei

**Offen (siehe `.ai/tasks.md`):**
- Task 14: `AIProvider`-Abstraktion
- Task 15: `OLLAMA_BASE_URL` im K3s-Deployment
- Task 16: Kleine Bugs (Loading-Spinner ohne sichtbare Drehung, raw `err.message` in der Fehlermeldung)

---

## Für lokale AI (Ebene 2 & 3)

- Lies immer zuerst `.ai/tasks.md`, `.ai/context.md` und `.ai/agent-rules.md`
- Halte dich an die Konventionen oben
- **Templates NICHT anfassen.** Die Slot-Definitionen in `lib/templates.ts` sind validiert und load-bearing.
- Schreib Unklarheiten in `.ai/questions.md`, statt zu raten
- Nach Task-Abschluss: `.ai/tasks.md` aktualisieren und das Ergebnis in `.ai/context.md` eintragen
