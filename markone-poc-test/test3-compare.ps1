$schema = Get-Content -Raw .\workspace-schema.json | ConvertFrom-Json

$prompt = @"
Du bist ein Workspace-Generator fuer eine Lern-App.
Aus der Beschreibung des Nutzers generierst du ein passendes Multi-Panel-Layout.

Regeln:
- 12x12 Grid, keine Ueberlappungen.
- Wichtigste Inhalte (Video/PDF) bekommen mehr Platz als Notizen.
- 'suggested_actions' sind 2-4 konkrete naechste Schritte.

Nutzer-Intent: 'Klausurvorbereitung Lineare Algebra. Ich habe alte Klausuren als PDF, will neben dem Loesen Formeln nachschlagen koennen, und einen Taschenrechner brauchen.'
"@

$models = @("gemma3:4b", "gemma3:12b", "qwen2.5:14b-instruct-q4_K_M")

foreach ($model in $models) {
  Write-Host "`n===== $model =====" -ForegroundColor Cyan
  $start = Get-Date

  $body = @{
    model = $model
    prompt = $prompt
    stream = $false
    format = $schema
  } | ConvertTo-Json -Depth 20

  try {
    $response = Invoke-RestMethod -Uri http://localhost:11434/api/generate -Method Post -Body $body -ContentType 'application/json' -TimeoutSec 600
    $duration = (Get-Date) - $start
    Write-Host "Dauer: $($duration.TotalSeconds.ToString('F1'))s" -ForegroundColor Yellow
    Write-Host $response.response
  } catch {
    $duration = (Get-Date) - $start
    Write-Host "FEHLER nach $($duration.TotalSeconds.ToString('F1'))s: $($_.Exception.Message)" -ForegroundColor Red
  }
}
