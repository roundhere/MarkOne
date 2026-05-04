# MarkOne — Dev Notes

## Server starten

```bash
cd /mnt/e/AICoding/MarkOne
npm run dev
```

→ App läuft auf **http://localhost:3000**

---

## Voraussetzungen

- Ollama muss auf dem Windows-Host laufen (Tray-Icon oder `ollama serve`)
- Modell `gemma3:12b` muss geladen sein
- WSL-Gateway-IP in `.env.local` muss stimmen — falls Fehler nach WSL-Neustart:

```bash
ip route show default | grep -oP '(?<=via )\S+'
# IP in .env.local bei OLLAMA_BASE_URL eintragen
```

---

## Was testen

### 1. Magic Moment (Kern-Feature)
Öffne http://localhost:3000 und gib einen dieser Intents ein:

| Intent | Erwartetes Template |
|---|---|
| `Analysis lernen mit 3blue1brown Vorlesung und Skript-PDF` | `video_study` oder `dual_focus` |
| `Bachelorarbeit: 3 NLP-Paper parallel lesen` | `triple_parallel` |
| `Klausurvorbereitung LinAlg mit Taschenrechner` | `focus_with_tools` |
| `Aufsatz über Klimawandel mit zwei Quellen als PDF` | `writing` |

**Was prüfen:**
- Template passt zum Intent ✓
- Panels überlappen sich nicht ✓
- Kein Panel halluziniert (z.B. kein Video wenn nicht erwähnt) ✓
- Generierung unter ~10 Sekunden ✓

### 2. Beispiel-Buttons
Die vier Buttons unten auf der Startseite klicken → füllen die Textarea vor.

### 3. Tastaturkürzel
`Ctrl+Enter` (oder `Cmd+Enter`) → startet die Generierung direkt aus der Textarea.

### 4. Panel-Typen prüfen
- **NotesPanel** (type: notes) → Textarea zum Tippen, scrollbar
- **VideoPanel** (type: video) → YouTube-Placeholder (URL nötig für echtes Video)
- **PDFPanel** (type: pdf/web) → PDF-Placeholder
- **CalculatorPanel** (type: calculator) → voll funktionsfähig, inkl. Klammern

### 5. API direkt testen (optional)
```bash
curl -X POST http://localhost:3000/api/generate-workspace \
  -H "Content-Type: application/json" \
  -d '{"intent": "Ich lerne Analysis mit Video und PDF"}'
```

Antwort enthält `workspace` (raw LLM-Output) + `resolved` (mit x/y/w/h Positionen).

### 6. „Neuer Workspace" Button
Im Workspace oben rechts → zurück zur Startseite.

---

## Bekannte Einschränkungen (PoC)

- YouTube-URL muss manuell ins `config.url` Feld (kein UI dafür noch)
- PDF-Upload noch nicht implementiert — Placeholder
- Kein Persistence (Session geht beim Reload verloren)
- Ollama-Gateway-IP ändert sich nach WSL-Neustart

---

## Datei-Übersicht

```
app/page.tsx                          → Startseite + Workspace-Ansicht
app/api/generate-workspace/route.ts   → API: Ollama + Validation + Layout
lib/generate.ts                       → Ollama-Call + Prompt + JSON-Schema
lib/templates.ts                      → 6 Templates + resolveLayout()
lib/types.ts                          → TypeScript-Typen
components/WorkspaceCanvas.tsx        → CSS-Grid 12×12 Renderer
components/panels/                    → NotesPanel, VideoPanel, PDFPanel, CalculatorPanel
.env.local                            → OLLAMA_BASE_URL + OLLAMA_MODEL
```
