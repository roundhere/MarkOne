# Kontext & Erkenntnisse

> Hier schreiben alle AI-Ebenen ihre Erkenntnisse rein.
> Wird als Brücke beim Modell- oder Session-Wechsel genutzt.

---

## Letzte Session

**Datum:** 2026-11-30
**Ebene:** Claude Code (Ebene 1)
**Was wurde gemacht:** Repo-Hygiene (getrackte Build-Artefakte und Caches entfernt, `.gitignore` ergänzt, doppelte Doku zusammengelegt), README geschrieben, CLAUDE.md und tasks.md auf den echten Stand gebracht. Codestand geprüft: `tsc --noEmit` fehlerfrei, Task 13 (ChatPanel) war bereits umgesetzt, aber noch als TODO markiert. Neue Tasks 14–16 angelegt.

---

## Aktueller Implementierungsstand (2026-11-30)

### Was vollständig funktioniert

- **Intent → Workspace Pipeline:** `page.tsx` → POST `/api/generate-workspace` → Ollama (`format` = JSON-Schema) → `validateWorkspace` → `resolveLayout` → `WorkspaceCanvas`.
- **Loading & Fehler:** Vollbild-Overlay mit Intent-Text, Fehlermeldungen unterscheiden „Ollama nicht erreichbar“ von anderen Fehlern, Retry-Button.
- **WorkspaceCanvas:** alle 6 Templates mit react-resizable-panels, Resize-Handles, Drag-and-Drop-Slot-Tausch. Die DragProps hängen an den Header-Divs der Panels (Task 6), es gibt keinen separaten Drag-Strip mehr.
- **VideoPanel:** URL-Eingabe, YouTube-ID-Extraktion (3 Formate), iframe, ×-Button.
- **PDFPanel:** Datei-Upload via `URL.createObjectURL` oder URL, browser-nativer iframe-Renderer.
- **NotesPanel:** Tiptap + StarterKit, Toolbar (B/I/•/H1/H2), meldet den Inhalt über `onContentChange` an WorkspaceCanvas.
- **CalculatorPanel:** Klammern, 4 Grundrechenarten, Backspace.
- **ChatPanel:** Streaming über `/api/chat`, die aktuellen Notizen gehen als System-Message mit.
- **CI/CD:** Push auf `main` → Docker-Build → GHCR → Tailscale + SSH → `kubectl rollout restart` auf K3s.

### Bekannte Bugs / Lücken

1. **Loading-Spinner dreht sichtbar nicht:** Das SVG ist ein voller Kreis, die Rotation ist deshalb unsichtbar. (Task 16)
2. **Raw `err.message`** im else-Branch von `generate-workspace/route.ts` geht direkt an den Nutzer. (Task 16)
3. **K3s-Pod erreicht keine AI:** In `k8s/deployment.yaml` ist kein `OLLAMA_BASE_URL` gesetzt. (Task 15)
4. **Keine `AIProvider`-Abstraktion:** `generate.ts` und `chat/route.ts` rufen Ollama direkt per `fetch` auf. (Task 14)

---

## Wichtige Erkenntnisse (für nachfolgende AI-Ebenen)

- **react-resizable-panels ist eingebunden und vollständig konfiguriert.** Nicht neu installieren, nicht neu bauen.
- **`x, y, w, h` in `ResolvedPanel` (types.ts) sind toter Code.** `resolveLayout()` befüllt sie, `WorkspaceCanvas.tsx` liest sie nicht. Rest der alten CSS-Grid-Positionierung. Ignorieren, nicht löschen.
- **Templates sind load-bearing, nicht anfassen.** Keine neuen Templates, keine Slot-Änderungen ohne explizite Anweisung.
- **`writing`-Template hat Sonderlogik in WorkspaceCanvas:** Ist der Slot `refs_extra` belegt, werden zwei vertikale Panels gerendert statt einem.
- **Panel-Typ `transcript` ist absichtlich = NotesPanel.** Nicht ändern.
- **`web`-Panel-Typ existiert nicht mehr** (Task 7). Nicht wieder einführen.
- **Ollama-Verbindung:** `OLLAMA_BASE_URL` (Default `http://localhost:11434`) und `OLLAMA_MODEL` (Default `gemma3:12b`). Unter WSL muss die URL auf die Gateway-IP des Windows-Hosts zeigen (siehe `.ai/docs/DEVNOTES.md`).
- **Lokales Modell für Umsetzung:** `devstral:24b` via Aider. Jede zu ändernde Datei per `/add` in den Kontext holen, sonst halluziniert es. Nach jedem Task `/clear`. Siehe `.ai/docs/devstral.md`.

---

## Offene Fragen an den Entwickler

- Keine.
