# MarkOne — Generative Study Workspace

> Du beschreibst, **wie** du lernen willst. Eine lokale KI baut dir den passenden Arbeitsplatz.

MarkOne ist ein Proof of Concept für **generative UI**. Statt Fenster manuell zu arrangieren (Vorlesungsvideo hier, Folien dort, Notizen daneben), gibt man einen Lern-Intent in natürlicher Sprache ein. Ein lokales Sprachmodell wählt daraus ein Layout und belegt es mit den passenden Panels.

Das Projekt ist gleichzeitig ein Experiment in **KI-gestützter Softwareentwicklung**: Claude arbeitet als Architekt und Reviewer, lokale Open-Source-Modelle setzen klar abgegrenzte Tasks um. Wie das funktioniert und wo man es im Repo nachvollziehen kann, steht [weiter unten](#ki-gestützter-entwicklungsworkflow).

---

## Inhalt

- [Was die App macht](#was-die-app-macht)
- [Architektur](#architektur)
- [KI-gestützter Entwicklungsworkflow](#ki-gestützter-entwicklungsworkflow)
- [Das Repo nachvollziehen](#das-repo-nachvollziehen)
- [CI/CD & Deployment](#cicd--deployment)
- [Lokal starten](#lokal-starten)
- [Status & Roadmap](#status--roadmap)

---

## Was die App macht

```
Eingabe:  "Analysis lernen mit 3Blue1Brown-Vorlesung und Skript-PDF"

Ergebnis (Template: video_study):
┌──────────────────────────────────────────┐
│              Video (YouTube)             │
├─────────────────────┬────────────────────┤
│   Skript (PDF)      │   Notizen          │
└─────────────────────┴────────────────────┘
```

| Panel | Funktion |
|---|---|
| **Video** | YouTube-Embed, erkennt die gängigen URL-Formate |
| **PDF** | Lokale Datei (`createObjectURL`, kein Upload) oder URL |
| **Notizen** | Rich-Text-Editor (Tiptap) |
| **Taschenrechner** | Grundrechenarten mit Klammern |
| **Chat** | Streaming-Chat mit dem lokalen Modell, kennt die aktuellen Notizen als Kontext |

Panels lassen sich per Drag & Drop tauschen und über Resize-Handles in der Größe ändern.

---

## Architektur

```mermaid
flowchart LR
    U[Browser / iPad] -->|Intent| API["/api/generate-workspace"]
    API --> G["lib/generate.ts<br/>Prompt + JSON-Schema"]
    G -->|structured output| O[("Ollama<br/>gemma3:12b<br/>lokale GPU")]
    O --> V["validateWorkspace()<br/>Slots prüfen"]
    V --> R["resolveLayout()<br/>Template → Positionen"]
    R --> C[WorkspaceCanvas]
    U -.->|Chat| CH["/api/chat<br/>Streaming"] -.-> O
```

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind · Tiptap · react-resizable-panels · Ollama

### Zentrale Entscheidungen

| Entscheidung | Warum |
|---|---|
| **Templates statt freier Positionierung** | In den ersten PoC-Tests sollte das Modell x/y-Koordinaten selbst festlegen. Das führte zu überlappenden Panels und bei 5+ Panels zu „Panel-Spam“. Jetzt wählt das Modell nur noch eines von 6 Templates und belegt dessen Slots. Das Layout ist deterministisch, die Validierung trivial. Die Testläufe liegen in [`.archive/markone-poc-test/`](.archive/markone-poc-test/) (Tests 1–4: freie Positionierung, Test 5: Templates). |
| **Structured Output über JSON-Schema** | Ollama bekommt das Schema über `format` mitgeliefert. Das Modell kann nur gültige Template-, Slot- und Panel-Namen erzeugen, `validateWorkspace()` prüft zusätzlich die Slot-Belegung pro Template. |
| **Lokale KI statt Cloud-API** | Keine API-Kosten, Daten bleiben lokal. Läuft auf einer RTX 5060 Ti (16 GB). Über Tailscale ist der Heim-PC von überall erreichbar, auch vom iPad. |
| **Web zuerst, später Capacitor/nativ** | Niedrige Stiftlatenz ist nur beim Notiz-Canvas kritisch. Layout, Video, PDF und Chat funktionieren im WebView genauso gut, also ist Web der schnellste Weg zum PoC. |

Ausführliches Konzept: [`.ai/docs/CONCEPT.md`](.ai/docs/CONCEPT.md) · [`.ai/docs/PROJECT_SUMMARY.md`](.ai/docs/PROJECT_SUMMARY.md)

---

## KI-gestützter Entwicklungsworkflow

Die Idee: Ein starkes Cloud-Modell übernimmt die Arbeit, die Urteilsvermögen braucht (Architektur, Task-Schnitt, Review). Lokale Modelle übernehmen die Umsetzung. Damit das über mehrere Modelle und Sessions hinweg funktioniert, läuft die gesamte Koordination über **Markdown-Dateien im Repo** statt über Chat-Verläufe.

```mermaid
flowchart TD
    D([Entwickler: Ziel & Entscheidungen]) --> P
    P["<b>Plan</b> — Claude Code<br/>Architektur, Analyse,<br/>Tasks schneiden"] -->|schreibt| T[(".ai/tasks.md")]
    T --> A["<b>Act</b> — Aider + devstral:24b<br/>lokal, Ollama<br/>ein Task, max. 3–4 Dateien"]
    A -->|Diff| K["<b>Check</b> — Claude Code<br/>Review, Typecheck, Test"]
    K -->|ok| C[(".ai/context.md<br/>Erkenntnisse")]
    K -->|Nacharbeit| T
    A -.->|Unklarheit| Q[(".ai/questions.md")]
    Q -.-> D
    C --> P
```

### Die Dateien, über die die Modelle kommunizieren

| Datei | Rolle |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Projekt-Gedächtnis für alle Ebenen: Stack, Konventionen, Architekturentscheidungen mit Begründung und Datum, aktueller Stand |
| [`.ai/tasks.md`](.ai/tasks.md) | Task-Queue: Status, betroffene Dateien, „nicht anfassen“-Grenzen, abgeschlossene Tasks mit Notizen |
| [`.ai/context.md`](.ai/context.md) | Übergabe zwischen Modellen und Sessions: was funktioniert, bekannte Bugs, Fallstricke |
| [`.ai/questions.md`](.ai/questions.md) | Rückkanal: Das ausführende Modell trägt Unklarheiten ein, statt zu raten |
| [`.ai/agent-rules.md`](.ai/agent-rules.md) | Verhaltensregeln für die lokalen Modelle, abgeleitet aus den System-Prompts von Claude Code (erst lesen, dann ändern, nur das Gefragte, keine vorzeitigen Abstraktionen …) |
| [`.ai/prompts.md`](.ai/prompts.md) | Wiederverwendbare Prompts pro Ebene, z. B. „Session starten“, „Tasks generieren“, Übergabe vor einem Modellwechsel |
| [`.aider.conf.yml`](.aider.conf.yml) | Aider-Setup: Modell, Diff-Format, `auto-commits: false`, `tasks.md` und `context.md` werden immer mitgelesen |

### Ein Task in der Praxis

```markdown
### Task 6 — WorkspaceCanvas: Doppelter Header entfernen 🔴

**Was:** Drag-Strip entfernen, DragProps an die Header-Divs der Panels durchreichen.
**Dateien:** components/WorkspaceCanvas.tsx, components/panels/*.tsx
**Nicht anfassen:** lib/templates.ts
```

Das ausführende Modell bekommt diesen Task, liest nur die genannten Dateien (`/add`) und liefert einen Diff. Claude prüft das Ergebnis gegen den Task und gegen die Konventionen aus `CLAUDE.md` und schreibt die Erkenntnisse in `context.md`. Erst danach kommt der nächste Task.

### Welches lokale Modell? Eine Auswertung

Ursprünglich war ein dreistufiges Setup mit `qwen2.5-coder:32b` und `:14b` geplant (siehe `prompts.md`). Im Praxistest hielt nur ein Modell durch:

| Modell | Ergebnis |
|---|---|
| Verschiedene kleinere Modelle | Halluzinationen, kein Output oder Endlosschleifen ❌ |
| `gpt-oss:20b` | Zu schwach für Änderungen über mehrere Dateien, Wiederholungsschleifen ❌ |
| **`devstral:24b`** | Task 8: 17/18 Diff-Blöcke korrekt, Task 6: 5 Dateien korrekt ✅ |

Ausführlich: [`.ai/docs/MODEL_EVALUATION.md`](.ai/docs/MODEL_EVALUATION.md) · Cheat Sheet: [`.ai/docs/devstral.md`](.ai/docs/devstral.md)

---

## Das Repo nachvollziehen

Vorgeschlagene Lesereihenfolge:

1. **Konzept** — [`.ai/docs/CONCEPT.md`](.ai/docs/CONCEPT.md): Problem, Idee, Abgrenzung zu bestehenden Tools
2. **PoC-Validierung** — [`.archive/markone-poc-test/`](.archive/markone-poc-test/): PowerShell-Tests gegen Ollama, von freier Positionierung (Tests 1–4) zu Templates (Test 5), Ergebnisse als JSON
3. **Kern der App** — [`lib/generate.ts`](lib/generate.ts) (Prompt + Schema) → [`lib/templates.ts`](lib/templates.ts) (Templates, Validierung) → [`app/api/generate-workspace/route.ts`](app/api/generate-workspace/route.ts) → [`components/WorkspaceCanvas.tsx`](components/WorkspaceCanvas.tsx)
4. **Workflow** — [`.ai/tasks.md`](.ai/tasks.md) (abgeschlossene Tasks mit Notizen) und [`.ai/context.md`](.ai/context.md)
5. **Git-History** — `git log --oneline` zeigt den Verlauf: Mockup → Panels → Theme/Refactoring → CI/CD

---

## CI/CD & Deployment

```mermaid
flowchart LR
    G[git push main] --> GA[GitHub Actions]
    GA -->|Docker Buildx| I[ghcr.io/roundhere/markone]
    GA -->|Tailscale + SSH| K[K3s Homeserver]
    K -->|rollout restart| P[Pod: markone]
    I -.->|pull| P
```

- **Docker:** Multi-Stage-Build mit Next.js `output: 'standalone'`, im finalen Image steckt kein Quellcode ([`Dockerfile`](Dockerfile))
- **Kubernetes:** K3s auf einem Homeserver, Deployment, NodePort-Service und Traefik-Ingress ([`k8s/`](k8s/))
- **Pipeline:** Bei jedem Push auf `main` wird das Image gebaut und nach GHCR gepusht. Danach verbindet sich der Runner über Tailscale mit dem Homeserver und startet das Deployment neu. Alle Zugangsdaten liegen als GitHub Secrets vor ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))
- Setup-Anleitung Schritt für Schritt: [`CICDKube.md`](CICDKube.md)

---

## Lokal starten

**Voraussetzungen:** Node.js 20+, [Ollama](https://ollama.com) mit dem Modell `gemma3:12b`

```bash
ollama pull gemma3:12b
npm install

# optional, Defaults: http://localhost:11434 und gemma3:12b
echo "OLLAMA_BASE_URL=http://localhost:11434" > .env.local

npm run dev   # → http://localhost:3000
```

Beispiel-Intents zum Ausprobieren:

| Intent | Erwartetes Template |
|---|---|
| `Analysis lernen mit 3Blue1Brown-Vorlesung und Skript-PDF` | `video_study` |
| `Bachelorarbeit: 3 NLP-Paper parallel lesen` | `triple_parallel` |
| `Klausurvorbereitung LinAlg mit Taschenrechner` | `focus_with_tools` |
| `Aufsatz über Klimawandel mit zwei Quellen als PDF` | `writing` |

> **Hinweis WSL:** Läuft Ollama auf dem Windows-Host und die App in WSL, muss `OLLAMA_BASE_URL` auf die Gateway-IP zeigen: `ip route show default | grep -oP '(?<=via )\S+'`

---

## Status & Roadmap

**Status:** Funktionsfähiger PoC. Der Kern-Loop (Intent → Workspace) und alle fünf Panel-Typen funktionieren.

Nächste Schritte:

- [ ] `AIProvider`-Interface in `lib/generate.ts`, damit sich Ollama gegen andere Anbieter tauschen lässt (z. B. Apple Foundation Models)
- [ ] Ollama-Endpoint für das K3s-Deployment konfigurieren
- [ ] Workspaces speichern und wiederherstellen
- [ ] Video-Transkription und Zusammenfassungen im Kontext von Notizen und Folien
- [ ] iPad-App über Capacitor, später natives Notiz-Canvas mit PencilKit
