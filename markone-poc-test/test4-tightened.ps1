$schema = Get-Content -Raw .\workspace-schema.json | ConvertFrom-Json

$systemRules = @"
Du bist ein Workspace-Generator fuer eine Lern-App.
Aus dem Nutzer-Intent generierst du ein Multi-Panel-Layout auf einem 12x12 Grid.

HARTE REGELN (verletzen = falsche Antwort):
1. Erstelle EIN Panel pro Quelle/Werkzeug, das der Nutzer EXPLIZIT erwaehnt. Nichts dazu erfinden.
2. Genau EIN Notes-Panel, ausser der Nutzer fragt explizit nach mehreren.
3. Kein Panel fuer 'Zusammenfassung', 'Verwandte Konzepte', 'Uebungen' etc., wenn der Nutzer es nicht verlangt.
4. Panels muessen das gesamte 12x12 Grid sinnvoll fuellen, ohne Ueberlappungen und ohne Luecken.
5. Wichtigste Inhalte (Video/PDF/Web) bekommen mehr Flaeche als Notizen oder Calculator.
6. 'suggested_actions': 2-4 konkrete naechste Schritte, KEINE generischen Tipps.

Erlaubte Panel-Typen: video, pdf, notes, calculator, web, chat, transcript.
- 'transcript' nur fuer Live-Mitschriften von Audio/Video, NICHT fuer Outlines/Listen.
- 'web' fuer URLs/Paper/Webseiten.
- 'notes' fuer alle handgeschriebenen oder getippten Notizen, inkl. Outlines.
"@

$prompts = @(
  @{
    name = "Test A: Einfach (Video + PDF)"
    intent = "Ich will Analysis lernen mit der YouTube-Vorlesung von 3blue1brown und meinem Skript-PDF."
  },
  @{
    name = "Test B: Komplex (3 Paper + Notizen + Calc)"
    intent = "Ich schreibe an meiner Bachelorarbeit ueber NLP. Ich muss drei Paper parallel lesen koennen, eigene Notizen mit Zitaten machen, und ab und zu was rechnen."
  },
  @{
    name = "Test C: Klausur (PDF + Calc, KEIN Video)"
    intent = "Klausurvorbereitung Lineare Algebra. Ich habe alte Klausuren als PDF, will neben dem Loesen Formeln nachschlagen koennen, und einen Taschenrechner brauchen."
  }
)

$model = "gemma3:12b"

foreach ($p in $prompts) {
  Write-Host "`n===== $($p.name) =====" -ForegroundColor Cyan
  $start = Get-Date

  $body = @{
    model = $model
    prompt = "$systemRules`n`nNutzer-Intent: '$($p.intent)'"
    stream = $false
    format = $schema
    options = @{ temperature = 0.3 }
  } | ConvertTo-Json -Depth 20

  try {
    $response = Invoke-RestMethod -Uri http://localhost:11434/api/generate -Method Post -Body $body -ContentType 'application/json' -TimeoutSec 600
    $duration = (Get-Date) - $start
    Write-Host "Dauer: $($duration.TotalSeconds.ToString('F1'))s" -ForegroundColor Yellow
    Write-Host $response.response

    # Save to file
    $safeName = ($p.name -replace '[^a-zA-Z0-9]', '_')
    $response.response | Out-File -FilePath ".\tests\test4_$safeName.json" -Encoding utf8
  } catch {
    Write-Host "FEHLER: $($_.Exception.Message)" -ForegroundColor Red
  }
}
