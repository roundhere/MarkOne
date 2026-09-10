# Tasks für Lokale AI

> Diese Datei wird von Claude Code (Ebene 1) oder qwen32b (Ebene 2) geschrieben.
> qwen14b (Ebene 3) führt die Tasks aus.

---

## Status Legende
- 🔴 TODO — noch nicht begonnen
- 🟡 IN PROGRESS — wird gerade bearbeitet
- 🟢 DONE — abgeschlossen
- ⚠️ BLOCKED — braucht Klärung (siehe questions.md)

---

## Aktive Tasks

### Task 13 — ChatPanel: Ollama-Chat im Panel 🔴

**Was:** Neues Panel `ChatPanel.tsx` das direkt mit dem lokalen Ollama-Modell chattet.

**Anforderungen:**

1. `components/panels/ChatPanel.tsx` — neue Komponente:
   - Nachrichtenliste (User + AI-Bubbles, scrollbar)
   - Text-Input + Senden-Button (Enter-Taste auch)
   - Streaming-Antwort via `/api/chat` (Zeichen für Zeichen)
   - Lade-Indikator während AI antwortet
   - Stone-Farbschema: User-Bubble `bg-stone-700`, AI-Bubble `bg-stone-800`

2. `app/api/chat/route.ts` — neue API-Route:
   - POST mit `{ messages: [{role, content}] }`
   - Ollama-Aufruf mit `stream: true` (gleiche `OLLAMA_BASE_URL`/`OLLAMA_MODEL` env-vars)
   - Gibt `ReadableStream` zurück (Next.js Edge-kompatibler Streaming Response)

3. `components/WorkspaceCanvas.tsx` — `chat`-Typ im Switch-Case auf `ChatPanel` zeigen (war vorher dead case)

4. `lib/types.ts` — `chat` zu `PanelType` wieder hinzufügen (wurde in Task 7 entfernt)

5. `lib/generate.ts` / `lib/templates.ts` — `chat` im JSON-Schema erlauben, sodass Ollama ein ChatPanel generieren kann

**Dateien:** `components/panels/ChatPanel.tsx` (neu), `app/api/chat/route.ts` (neu), `components/WorkspaceCanvas.tsx`, `lib/types.ts`, `lib/generate.ts`
**Risiko:** Mittel — neue API-Route mit Streaming
**Abhängigkeiten:** keine

---

## Abgeschlossene Tasks

| Task | Abgeschlossen | Notizen |
|---|---|---|
| PoC-Generator (Template-basiert, gemma3:12b) | 2026-05-04 | 4/4 Tests, 4-8s, in `markone-poc-test/` |
| Next.js App aufsetzen + Magic-Moment-Loop | 2026-05-04 | page.tsx + /api/generate-workspace + WorkspaceCanvas fertig |
| Task 1 — VideoPanel: YouTube-Einbettung | 2026-05-05 | URL-Input, ID-Extraktion (3 Formate), iframe, ×-Button — vollständig |
| Task 2 — PDFPanel: Datei-Upload | 2026-05-05 | FileReader + createObjectURL, URL-Input, browser-nativer iframe-Renderer |
| Task 3 — NotesPanel: Tiptap | 2026-05-05 | useEditor + StarterKit, Toolbar (B/I/•/H2), prose-invert-Styles |
| Task 4 — NotesPanel: `'use client'` | 2026-05-07 | Bereits vorhanden (Zeile 1) — kein Eingriff nötig |
| Task 6 — WorkspaceCanvas: Doppelter Header entfernen | 2026-05-08 | Drag-Strip entfernt, DragProps auf alle 4 Panel-Header-Divs — vollständig |
| Task 7 — Panel-Typen `web` und `chat` entfernen | 2026-05-09 | types.ts + generate.ts bereinigt, Option A |
| Task 8 — Theme: Alle Hintergrundfarben auf Stone | 2026-05-08 | neutral→stone in allen Dateien (page.tsx, WorkspaceCanvas, alle 4 Panels) |
| Task 9 — Format-Test: CalculatorPanel Farbe | 2026-05-08 | bg-neutral-900→bg-stone-900 — erledigt (war Teil von Task 8) |
| Task 10 — WorkspaceCanvas: Switch-Default bereinigen | 2026-05-09 | pdf expliziter case, default zeigt Fehler-Platzhalter |
| Task 11 — Loading Screen: Vollbild-State | 2026-05-09 | Overlay-Loading mit Spinner + intent-Text — Spinner-Bug (voller Kreis) bekannt |
| Task 12 — Fehlerbehandlung: Nutzerfreundliche Meldungen | 2026-05-09 | Fehlertypen unterschieden, Retry-Button — minor: else-Branch gibt noch raw err.message aus |
