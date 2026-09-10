# MarkOne — Projekt-Zusammenfassung

**Stand:** 2026-05-04
**Phase:** PoC-Generator validiert, UI-Bau steht als nächstes an

---

## 1. Vision

Eine generative Lern-App, in der man **beschreibt was man lernen will**, und ein adaptiver Multi-Panel-Workspace mit Video, PDF, Notizen und Werkzeugen automatisch generiert wird. Der Workspace lebt im selben AI-Kontext (Notizen + Folien + Video-Transkript), und Memory soll später Lernsessions über die Zeit hinweg verstehen.

**Ursprung:** Adils eigene Notability-Workflows — manuell aufgebaute Splitscreen-Sessions (Folien + YouTube + handschriftliche Notizen). MarkOne automatisiert und AI-erweitert diesen Ablauf.

**Magic Moment:** Intent-Eingabe -> generierter, sofort nutzbarer Workspace.

---

## 2. Positionierung

**Nicht** Konkurrenz zu Notability/GoodNotes auf deren Stärken (handschriftliches Schreiben, Stift-Latenz). Stattdessen:

- **Indie + Aesthetic + AI-native** — eine bisher unbesetzte Nische
- Zielgruppe: Studierende, die Notion-Ästhetik mögen und AI-nativ lernen wollen
- Differenzierung gegen NotebookLM/Granola/etc.: schöne, designed Layouts statt utilitarian UIs

---

## 3. Architektur-Entscheidungen

### 3.1 Plattform-Strategie (gestaffelt)

| Phase | Stack | Ziel |
|---|---|---|
| **PoC** | Next.js Web, in iPad-Safari testen | Idee validieren, schneller Dev-Loop |
| **v0.1** | Capacitor-Wrapper um Web-Code | App Store, native APIs |
| **v1** | Hybrid: Web im WebView + native SwiftUI/PencilKit nur fürs Notiz-Canvas | Pencil-Latenz auf Native-Niveau |

**Warum nicht direkt iPad-nativ:** 5-10x höherer Aufwand für PoC, Idee noch nicht validiert. Pencil-Latenz ist nur fürs Notiz-Canvas kritisch — alles andere (Layout, Video, PDF, AI-Chat) ist im WebView genauso gut.

### 3.2 AI-Stack: Lokal, nicht Cloud

**Hardware:** Adils PC mit RTX 5060 Ti 16GB VRAM, Ryzen 7 5700X, 32GB DDR4.
**Transport:** Tailscale-Mesh -> iPad (oder Browser) spricht von überall mit dem PC zu Hause.
**Inferenz:** Ollama mit `gemma3:12b` als Default-Modell.

**Warum lokal statt Cloud:**
- Keine API-Kosten während PoC-Phase
- Privacy / "indie + local-first" passt zur Positionierung
- Tailscale löst das "nur im Heim-WLAN"-Limit
- 5060 Ti 16GB schlägt jede Mac-Inferenz für 12B-Modelle

**Migrationspfad:** `AIProvider`-Abstraktion -> später Wechsel zu Apple Foundation Models (on-device) oder Cloud trivial.

### 3.3 Layout-Generierung: Templates statt freie Positionen

**Das war der entscheidende technische Pivot.**

**Erster Versuch (Test 1-4):** LLM gibt freie x/y/w/h-Koordinaten auf einem 12x12-Grid zurück.
- Resultat: Bei 5+ Panels stapelte das Modell Panels aufeinander -> Overlaps. Außerdem Panel-Spam (erfundene Panels nicht aus dem Intent).

**Pivot zu Templates (Test 5):** LLM wählt **eines von 6 vordesignten Templates** und füllt nur die Slots.
- Layout-Geometrie ist deterministisch -> Overlaps physikalisch unmöglich
- Layouts sehen **immer** designed aus (passt zum aesthetic-Pitch)
- Validation einfach: Slot ∈ Template? Doppelt? -> Pass/Fail
- LLM-Aufgabe wird einfacher -> auch kleinere Modelle reichen

**Templates aktuell:**

| Template | Slots | Use Case |
|---|---|---|
| `single_focus` | main, notes | Eine Quelle + Notizen |
| `dual_focus` | left, right, notes | Zwei Quellen parallel |
| `triple_parallel` | source1, source2, source3, notes | Drei Quellen vergleichen |
| `focus_with_tools` | main, notes, tool | Hauptquelle + Werkzeug |
| `video_study` | video, source, notes | Vorlesung mit Folien |
| `writing` | refs, refs_extra, writing | Essay mit 1-2 Referenzen |

---

## 4. Validierung — was bewiesen ist

PoC-Tests in `e:\AICoding\markone-poc-test\`, Modell `gemma3:12b` via Ollama + Tailscale.

**Test 5 (Template-basiert), 4 Test-Cases:**

| Test | Intent | Template-Wahl | Validation | Dauer |
|---|---|---|---|---|
| A | Video + PDF | `dual_focus` | OK | 7,5s |
| B | 3 Paper parallel | `triple_parallel` | OK | 3,9s |
| C | Klausur + Calc | `focus_with_tools` | OK | 5,1s |
| D | Essay + 2 Quellen | `writing` | OK (nach Schema-Fix) | ~4s |

**Was damit validiert ist:**
- Modell wählt **semantisch sinnvolle** Templates ohne Halluzinationen
- "Kein Video erfinden, wenn nicht gefragt"-Regel hält
- Strukturierte Generierung mit JSON-Schema-Constraint funktioniert zuverlässig
- Speed unter 8s ist akzeptabel für Magic-Moment-UX
- Tailscale-zu-PC-Setup funktioniert in der Praxis

**Was noch offen ist:**
- Multi-Document-Kontext-Chat (Frag den Workspace-Inhalt)
- Video-Transkription / Folien-OCR
- Persistente Sessions / Memory
- UI komplett

---

## 5. Tech-Stack (PoC)

**Plant:**
- Next.js 14 (App Router)
- React + Tailwind CSS
- TypeScript
- Tiptap (Notiz-Editor)
- PDF.js (PDF-Viewer)
- YouTube iframe API
- Ollama-API als AI-Backend (gemma3:12b)

**Deployment:**
- Lokal in der Entwicklung (Next.js dev server)
- Später: Vercel (Web), Capacitor (iPad)

---

## 6. File-Inventar

### `e:\AICoding\markone-poc-test\`
- `templates.json` — 6 Layout-Templates mit Slot-Definitionen
- `workspace-schema-v2.json` — JSON-Schema für LLM-Output (template + slot-basiert)
- `test5-templates.ps1` — Generator-Test mit Validation + Layout-Resolution
- `tests/test5_*.json` — Test-Ergebnisse (raw + resolved)
- `test4-tightened.ps1` — Vorgänger-Test mit freier Positionierung (für Vergleich)
- `test1-simple.ps1`, `test2-ambiguous.ps1`, `test3-compare.ps1` — frühere Iterationen

### `e:\AICoding\markone\` (geplant)
- Next.js-App, wird im nächsten Schritt aufgesetzt

---

## 7. Nächste Schritte

**Phase 1: Magic-Moment-UI (~1 Tag)**
1. Next.js 14 Projekt in `e:\AICoding\markone\` aufsetzen
2. `/api/generate-workspace` Route — Prompt + Schema + Ollama + Validation + Layout-Resolution
3. `<WorkspaceCanvas>` — CSS-Grid 12-Spalten, rendert Panels nach resolved x/y/w/h
4. Drei Panel-Komponenten: `<NotesPanel>` (Tiptap), `<PDFPanel>`, `<VideoPanel>` (YouTube)
5. Startseite: Textarea -> Generate-Button -> Workspace erscheint

**Phase 2: Kontext-Chat**
6. AI-Chat-Panel, das alle Workspace-Inhalte als Kontext nutzt
7. Whisper.cpp lokal für Video-Transkription

**Phase 3: Persistence + Memory**
8. LocalStorage für Sessions
9. Session-Liste / "weiter wo aufgehört"

**Phase 4: Aesthetic Polish**
10. Animations zwischen Templates
11. Theme-System (light/dark/sepia)
12. Capacitor-Wrapper für iPad-Test

---

## 8. Strategische Notizen

- **`AIProvider`-Abstraktion früh einbauen** — ermöglicht spätere Migration zu Apple Foundation Models / Cloud ohne Refactor
- **Native PencilKit-Komponente** kann via Capacitor-Plugin später eingebracht werden, ohne den Rest der App zu ändern
- **Template-Library erweiterbar** — neue Use Cases (z.B. "compare 4 papers", "two videos") brauchen nur ein neues Template, kein Architektur-Change
- **Local-first AI ist Teil des Pitches**, nicht nur eine PoC-Sparmaßnahme — passt zur indie-aesthetic-Positionierung
