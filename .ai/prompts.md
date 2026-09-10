# Prompt Templates — 3-Ebenen AI System

Kopiere diese Prompts direkt in die jeweilige AI-Ebene.

---

## EBENE 1 — Claude Code

### Session starten
```
Lies CLAUDE.md und .ai/context.md.
Fasse den aktuellen Projektstand zusammen und 
erkläre was als nächstes angegangen werden soll.
```

### Tasks generieren (für lokale AI)
```
Erstelle konkrete Tasks in .ai/tasks.md für die lokale AI (qwen2.5-coder).
Jeder Task muss enthalten:
- Welche Dateien betroffen sind (mit Pfad)
- Exakte Schritt-für-Schritt Anweisungen
- Erwartetes Ergebnis
- Keine Erklärungen, nur ausführbare Anweisungen
Das Modell hat begrenztes Reasoning — sei so konkret wie möglich.
```

### Vor Limit-Wechsel zu Ebene 2
```
Ich erreiche bald das Limit. Bevor wir aufhören:
1. Update CLAUDE.md mit aktuellem Stand
2. Schreib alle offenen Tasks in .ai/tasks.md
3. Schreib wichtige Erkenntnisse in .ai/context.md
4. Markiere wo wir aufgehört haben
Die lokale AI (qwen2.5-coder:32b) übernimmt danach.
```

---

## EBENE 2 — qwen2.5-coder:32b (Continue.dev)

### Kontext laden & übernehmen
```
@CLAUDE.md @.ai/tasks.md @.ai/context.md

Du übernimmst von Claude Code. 
Lies den gesamten Kontext und bestätige dass du das Projekt verstehst.
Fasse in 3 Sätzen zusammen was deine Aufgabe ist.
Fang dann mit Task 1 aus tasks.md an.
```

### Architektur analysieren
```
@CLAUDE.md @src

Analysiere die aktuelle Architektur und identifiziere:
1. Potenzielle Probleme
2. Verbesserungsmöglichkeiten
3. Was als nächstes implementiert werden sollte
Schreib deine Erkenntnisse in .ai/context.md
```

### Tasks für Ebene 3 verfeinern
```
@.ai/tasks.md

Diese Tasks sind für qwen2.5-coder:14b (kleineres Modell).
Verfeinere jeden Task so dass er:
- Maximal konkret und eindeutig ist
- Keine Interpretation erfordert
- Klare Datei-Pfade enthält
- Einen klaren Erfolgs-Check hat
```

---

## EBENE 3 — qwen2.5-coder:14b (Continue.dev)

### Task ausführen
```
@CLAUDE.md @.ai/tasks.md

Führe Task 1 aus. 
Zeig mir zuerst genau was du tun wirst, dann mach es.
Nach Abschluss: markiere Task als DONE in tasks.md.
```

### Autocomplete Kontext
```
@CLAUDE.md

Behalte diesen Kontext beim Autocomplete.
Halte dich an die Konventionen aus CLAUDE.md.
```

---

## Wechsel-Checkliste

Beim Wechsel zwischen Ebenen immer:
- [ ] `.ai/context.md` aktualisiert?
- [ ] `.ai/tasks.md` Status aktuell?
- [ ] `CLAUDE.md` Stand aktuell?
- [ ] Offene Fragen in `.ai/questions.md`?
