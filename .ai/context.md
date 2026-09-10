# Kontext & Erkenntnisse

> Hier schreiben alle AI-Ebenen ihre Erkenntnisse rein.
> Wird als Brücke beim Modell-Wechsel genutzt.

---

## Letzte Session

**Datum:** 2026-05-05
**Ebene:** Claude Code (Ebene 1)
**Was wurde gemacht:** Vollständige Analyse aller Projekt-Dateien. Tasks 1-3 als DONE markiert (alle Panel-Komponenten sind fertig implementiert, nicht Platzhalter). Drei neue Bugs/Tasks identifiziert und in tasks.md eingetragen. context.md mit aktuellem Stand aktualisiert.

---

## Aktueller Implementierungsstand (2026-05-05)

### Was vollständig funktioniert

- **Intent → Workspace Pipeline:** page.tsx → POST /api/generate-workspace → Ollama gemma3:12b → JSON-Validierung → resolveLayout → WorkspaceCanvas. End-to-end funktional.
- **VideoPanel:** URL-Eingabe, YouTube-ID-Extraktion (3 URL-Formate), iframe-Einbettung, ×-Button zum Zurücksetzen.
- **PDFPanel:** Datei-Upload via `URL.createObjectURL`, URL-Eingabe, browser-nativer iframe-Renderer (kein PDF.js nötig geworden). Seitennavigation ist nicht implementiert — die Haupt-PDF-Anzeige ist der Browser selbst.
- **CalculatorPanel:** Vollständig funktional mit Klammern, 4 Grundrechenarten, Backspace, eval via `Function()`.
- **NotesPanel:** Tiptap mit StarterKit, Toolbar (B/I/•/H2), prose-invert-Styles. ACHTUNG: hat einen kritischen Bug (kein `'use client'`) und einen Layout-Bug (Toolbar-Position).
- **WorkspaceCanvas:** Alle 6 Templates als react-resizable-panels implementiert. Drag-and-Drop Panel-Tausch funktioniert. Resize-Handles (blaue Separator-Linien) funktionieren.

### Was nicht funktioniert / Bugs

1. **NotesPanel fehlt `'use client'`** — bricht beim Render mit Hydration-Error in Next.js App Router. Kritisch. (Task 4)
2. **NotesPanel Toolbar-Layout defekt** — Header-div ist nicht flex, Toolbar-Buttons stapeln sich statt nebeneinander. (Task 5)
3. **Doppelter Header** — WorkspaceCanvas hat einen 3px-Drag-Strip oberhalb von PanelContent, aber alle Panel-Komponenten haben bereits einen eigenen vollständigen Header. Beide erscheinen gleichzeitig. (Task 6)
4. **`web`/`chat`-Typen fallen auf PDFPanel durch** — keine eigenen Komponenten, silent failure. (Task 7 — wartet auf Entwickler-Entscheidung)

---

## Wichtige Erkenntnisse (für nachfolgende AI-Ebenen)

- **react-resizable-panels ist bereits eingebunden und vollständig konfiguriert.** Nicht neu installieren, nicht neu bauen. NICHT anfassen.
- **`x, y, w, h` in `ResolvedPanel` (types.ts) sind toter Code.** `resolveLayout()` in templates.ts befüllt sie aus den Template-Slot-Definitionen, aber `WorkspaceCanvas.tsx` liest sie nirgends. Rückstand von der alten CSS-Grid-Positionierung. Ignorieren, nicht löschen.
- **Templates sind load-bearing — nicht anfassen.** Die 6 Templates und ihre Slot-Definitionen in `lib/templates.ts` sind validiert. Keine neuen Templates, keine Slot-Änderungen ohne explizite Anweisung vom Entwickler.
- **`writing`-Template hat Sonderlogik in WorkspaceCanvas** — prüft ob `refs_extra`-Slot belegt ist und rendert dann zwei vertikale Panels statt einem. Bei Änderungen an der `slot()`-Funktion beachten.
- **Panel-Typ `transcript` ist absichtlich = NotesPanel.** So gewollt. Nicht ändern.
- **PDFPanel nutzt keinen PDF.js-Canvas** — es rendert PDFs über einen iframe (Browser-interner PDF-Renderer). Seitennavigation ist nicht implementiert und auch nicht nötig solange der Browser-Renderer akzeptiert wird.
- **Ollama-Verbindung:** `OLLAMA_BASE_URL` env-var, default `http://localhost:11434`. `OLLAMA_MODEL` env-var, default `gemma3:12b`. Beide konfigurierbar ohne Code-Änderung.

---

## Offene Fragen an den Entwickler

- **Task 7:** Sollen `web` und `chat` Panel-Typen gestrichen werden (aus Schema + types.ts entfernen), oder soll `ChatPanel` der nächste Feature-Task sein? Chat im Panel wäre der logische nächste Schritt nach den Bug-Fixes.
- **Drag-and-Drop nach Task 6:** Wenn der externe Drag-Strip aus WorkspaceCanvas entfernt wird, müssen die Event-Handler (`draggable`, `onDragStart`, `onDragEnd`) in die Panel-Komponenten wandern. Das erfordert Callback-Props. Soll WorkspaceCanvas die Callbacks nach unten reichen, oder gibt es eine andere bevorzugte Lösung?
