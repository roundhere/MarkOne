Auswertung & Workflow
1. Modell-Fazit
Modell	Problem	Ergebnis
Diverse (1-5)	Halluzinieren, tun nichts, Endlosschleifen	❌
gpt-oss:20b	Zu schwach für Multi-File, Repetition-Loop	❌
devstral:24b	Task 8: 17/18 Blöcke ✓, Task 6: 5 Dateien ✓	✅
Devstral ist dein Modell. Läuft mit ~15GB fast vollständig auf GPU, reasoning-fähig, folgt aider diff-Format zuverlässig.

2. Task-Format optimieren
Was bei devstral funktioniert hat:

Kurzer Titel + konkretes Was + betroffene Dateien nennen
Kein Roman — devstral liest die Dateien selbst
Vorlage:


### Task X — Kurztitel 🔴

**Was:** Eine klare Beschreibung der Änderung.
**Dateien:** components/Foo.tsx, components/Bar.tsx
**Nicht anfassen:** lib/templates.ts
Was du vermeiden solltest:

Zu viele Dateien gleichzeitig (max 3-4)
Tasks ohne klare Abgrenzung ("mach alles besser")
SEARCH/REPLACE Blöcke vorschreiben — devstral findet sie selbst
3. Aider-Argumente nach Use Case
Szenario	Empfohlene Flags
Normaler Task	--edit-format diff --no-auto-commits
Grosser Refactor	+ /clear nach jedem Task
Nur nachschauen/fragen	--edit-format diff + /ask Frage (kein /add)
Unsicherer Task	--dry-run — zeigt was er tun würde ohne zu schreiben
4. Architect-Mode offline
Ohne Cloud-Modell gibt es zwei Wege:

Option A — Devstral als Plan+Act (einfach):


aider --model ollama/devstral \
  --architect \
  --editor-model ollama/devstral \
  --edit-format diff \
  --no-auto-commits
Devstral plant zuerst, dann editiert er — zwei Phasen mit demselben Modell. Langsamer aber strukturierter.

Option B — Manuell (was wir heute gemacht haben):

Du (oder ich) schreibt den Plan in tasks.md
Devstral führt einen Task nach dem anderen aus
Nach jedem Task: Check ob es korrekt ist, dann /clear
Option B ist für dein Setup besser — du behältst die Kontrolle und devstral muss nicht zusätzlich planen.

Empfohlener Workflow ab jetzt

1. Task in tasks.md schreiben (klar, klein, max 3 Dateien)
2. aider starten mit: --edit-format diff --no-auto-commits
3. /add nur die relevanten Dateien
4. "Implementiere Task X"
5. Check (ich prüfe hier direkt)
6. /clear → nächster Task

Devstral — Fazit
Stärken:

Einziges lokales Modell das Tasks sauber abgeschlossen hat
Diff-Format zuverlässig — keine Endlosschleifen
Fordert selbst fehlende Dateien an (agentic)
Architect-Analyse und Entscheidungsfindung: sehr gut
Schwächen:

21GB → läuft mit CPU-Offload, langsam (~15GB auf GPU)
Halluziniert bei Dateien die er nicht gesehen hat (templates.ts, WorkspaceCanvas in Task 7)
Architect-Editor-Phase schwächer als die Planungsphase
Optimaler Workflow:


Plan  → du oder ich (tasks.md)
Act   → devstral mit /add der echten Dateien
Check → ich prüfe das Ergebnis
Bewertung: 7/10 — Beste verfügbare Option für dein 16GB Setup. Für komplexere Tasks wäre qwen2.5-coder:32b auf einer 24GB Karte die nächste Stufe.