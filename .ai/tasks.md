# Tasks für Lokale AI

> Claude Code (Plan) schreibt die Tasks, devstral via Aider (Act) führt sie aus, Claude Code prüft (Check).
> Format: kurzer Titel, konkretes Was, Dateien (max. 3–4), Nicht anfassen.

---

## Status Legende
- 🔴 TODO — noch nicht begonnen
- 🟡 IN PROGRESS — wird gerade bearbeitet
- 🟢 DONE — abgeschlossen
- ⚠️ BLOCKED — braucht Klärung (siehe questions.md)

---

## Aktive Tasks

### Task 14 — AIProvider-Abstraktion 🔴

**Was:** Interface `AIProvider` in `lib/types.ts` mit `generateWorkspace(intent)` und `chat(messages)` (Stream). Ollama-Implementierung in `lib/providers/ollama.ts`. `lib/generate.ts` und `app/api/chat/route.ts` rufen nur noch den Provider auf, nicht mehr direkt `fetch` auf Ollama.
**Dateien:** lib/types.ts, lib/generate.ts, lib/providers/ollama.ts (neu), app/api/chat/route.ts
**Nicht anfassen:** lib/templates.ts, Prompt und Schema in generate.ts (nur verschieben, nicht ändern)
**Risiko:** Mittel — Chat-Streaming muss unverändert funktionieren

### Task 15 — K3s: Ollama-Endpoint konfigurieren 🔴

**Was:** `OLLAMA_BASE_URL` und `OLLAMA_MODEL` als env im Deployment setzen (Wert aus ConfigMap `markone-config`, nicht hardcoden). Ohne das nutzt der Pod den Default `localhost:11434` und erreicht keine AI.
**Dateien:** k8s/deployment.yaml, k8s/configmap.yaml (neu), CICDKube.md (Abschnitt ergänzen)
**Risiko:** Niedrig

### Task 16 — Kleine Bugs aus Task 11/12 🔴

**Was:**
1. Loading-Spinner in `app/page.tsx` ist ein voller Kreis → Drehung unsichtbar. Kreis mit `strokeDasharray`/offenem Bogen oder zweitem Kreis mit `opacity-25` + Bogen lösen.
2. `app/api/generate-workspace/route.ts`: im else-Branch wird `err.message` roh an den Nutzer gegeben. Stattdessen generische Meldung, `err.message` nur per `console.error` loggen.
**Dateien:** app/page.tsx, app/api/generate-workspace/route.ts
**Risiko:** Niedrig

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
| Task 11 — Loading Screen: Vollbild-State | 2026-05-09 | Overlay-Loading mit Spinner + intent-Text — Spinner-Bug (voller Kreis) bekannt (→ Task 16) |
| Task 12 — Fehlerbehandlung: Nutzerfreundliche Meldungen | 2026-05-09 | Fehlertypen unterschieden, Retry-Button — minor: else-Branch gibt noch raw err.message aus (→ Task 16) |
| Task 13 — ChatPanel: Ollama-Chat im Panel | 2026-09-11 | ChatPanel + /api/chat (Streaming), `chat` wieder in PanelType + Schema, Notizen werden als System-Kontext mitgegeben |
| CI/CD — Docker, GHCR, K3s, GitHub Actions | 2026-10-17 | Multi-Stage-Dockerfile, k8s-Manifeste, Deploy via Tailscale + SSH, Anleitung in CICDKube.md |
| Repo-Hygiene + Doku | 2026-11-30 | Build-Artefakte aus dem Repo entfernt, README geschrieben, CLAUDE.md/context.md aktualisiert |
