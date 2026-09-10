#!/bin/bash
set -e

BASE="/mnt/e/AICoding/MarkOne"
cd "$BASE"

echo "🧹 MarkOne Cleanup startet..."
echo ""

# --- Fehlerhafte / kaputte Dateien ---
echo "🗑️  Lösche fehlerhafte Dateien..."
rm -f "E:AICodingModelfile"                                        && echo "   ✓ E:AICodingModelfile" || true
rm -f 'MarkOne\.ai\tasks.md'                                       && echo "   ✓ MarkOne\\.ai\\tasks.md" || true
rm -f "Note: You'll need to install the required packages with"    && echo "   ✓ Note:..." || true
rm -f tsconfig.tsbuildinfo                                         && echo "   ✓ tsconfig.tsbuildinfo" || true
rm -f markone-design-export.html                                   && echo "   ✓ markone-design-export.html" || true

# --- Duplikat MarkOne-in-MarkOne ---
echo ""
echo "🗑️  Entferne Duplikat-Ordner..."
rm -rf "$BASE/MarkOne" && echo "   ✓ MarkOne/MarkOne/ entfernt" || echo "   – MarkOne/ nicht gefunden"

# --- Docs-Ordner für Notizen ---
echo ""
echo "📁 Erstelle .ai/docs/ für Projektnotizen..."
mkdir -p "$BASE/.ai/docs"

for f in CONCEPT.md DEVNOTES.md MEMORY_SNAPSHOT.md PROJECT_SUMMARY.md \
         devistral.md devstral.md unterhaltung1.md; do
  if [ -f "$BASE/$f" ]; then
    mv "$BASE/$f" "$BASE/.ai/docs/"
    echo "   ✓ $f → .ai/docs/"
  else
    echo "   – $f nicht gefunden"
  fi
done

# --- Concept/ und Task/ → .ai/ ---
echo ""
echo "📁 Verschiebe Concept/ und Task/ nach .ai/..."
[ -d "$BASE/Concept" ] && mv "$BASE/Concept" "$BASE/.ai/concept" && echo "   ✓ Concept/ → .ai/concept/" || echo "   – Concept/ nicht gefunden"
[ -d "$BASE/Task"    ] && mv "$BASE/Task"    "$BASE/.ai/tasks"   && echo "   ✓ Task/ → .ai/tasks/"    || echo "   – Task/ nicht gefunden"

# --- markone-poc-test archivieren ---
echo ""
echo "🗄️  Archiviere markone-poc-test/..."
mkdir -p "$BASE/.archive"
[ -d "$BASE/markone-poc-test" ] && mv "$BASE/markone-poc-test" "$BASE/.archive/" \
  && echo "   ✓ markone-poc-test/ → .archive/" || echo "   – markone-poc-test/ nicht gefunden"

# --- Ergebnis ---
echo ""
echo "✅ Fertig! Neue MarkOne Struktur:"
echo ""
ls -la "$BASE"
echo ""
echo "📂 .ai/ Inhalt:"
ls -la "$BASE/.ai/" 2>/dev/null || echo "   (leer)"