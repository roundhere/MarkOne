# Devstral Cheat Sheet

## Start

```bash
# Standard (empfohlen)
aider --model ollama/devstral \
  --edit-format diff \
  --no-auto-commits \
  --read ../CLAUDE.md \
  --read .ai/agent-rules.md \
  --read .ai/tasks.md

# Architect-Mode
aider --model ollama/devstral \
  --architect \
  --editor-model ollama/devstral \
  --no-auto-commits \
  --read ../CLAUDE.md \
  --read .ai/agent-rules.md \
  --read .ai/tasks.md
```

## Workflow pro Task

```
1. /add <datei1> <datei2>     ← nur relevante Dateien
2. "Implementiere Task X"
3. Abfragen mit Y bestätigen
4. Check → Claude Code prüft Ergebnis
5. /clear                      ← vor nächstem Task!
```

## Wichtige Aider-Commands

| Command | Was |
|---|---|
| `/add <datei>` | Datei zum Bearbeiten hinzufügen |
| `/read <datei>` | Datei als Kontext (read-only) |
| `/drop <datei>` | Datei aus Chat entfernen |
| `/clear` | Konversation leeren (VRAM/Speed) |
| `/ask <frage>` | Frage ohne Datei-Edit |
| `/diff` | Letzte Änderungen anzeigen |
| `/undo` | Letzten Commit rückgängig |

## Task-Format (funktioniert mit devstral)

```markdown
### Task X — Kurztitel 🔴

**Was:** Konkrete Beschreibung der Änderung.
**Dateien:** components/Foo.tsx, lib/bar.ts
**Nicht anfassen:** lib/templates.ts
```

## Regeln

- Max **3-4 Dateien** pro Task
- `/clear` nach jedem Task — sonst wird er langsam
- Halluziniert bei Dateien die er **nicht gesehen** hat → immer `/add` bevor du ihn editieren lässt
- Architect-Mode: Analyse ✅ — Editor-Phase ⚠️ (prüfen lassen)
- VRAM vorher leeren: `ollama stop <modell>`

## VRAM Check

```bash
nvidia-smi
ollama ps
ollama stop devstral
```

## Stärken / Schwächen

| ✅ Stark | ⚠️ Schwach |
|---|---|
| Multi-File Refactor | Halluziniert ohne /add |
| Diff-Format zuverlässig | 21GB → CPU-Offload möglich |
| Fordert Dateien selbst an | Architect-Editor langsamer |
| Entscheidungsanalyse | Tasks > 4 Dateien vermeiden |
