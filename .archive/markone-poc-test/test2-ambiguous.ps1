$schema = Get-Content -Raw .\workspace-schema.json | ConvertFrom-Json

$body = @{
  model = "gemma3:12b"
  prompt = @"
Du bist ein Workspace-Generator fuer eine Lern-App.
Aus der Beschreibung des Nutzers generierst du ein passendes Multi-Panel-Layout.

Regeln:
- 12x12 Grid. Panels duerfen sich nicht ueberlappen.
- Wichtigste Inhalte bekommen mehr Platz.
- Wenn der Intent mehrere Aktivitaeten enthaelt, ueberleg welche parallel laufen vs. sequenziell.
- 'suggested_actions' sind 2-4 konkrete naechste Schritte.

Nutzer-Intent: 'Ich schreibe an meiner Bachelorarbeit ueber NLP. Ich muss drei Paper parallel lesen koennen, eigene Notizen mit Zitaten machen, und ab und zu was rechnen.'
"@
  stream = $false
  format = $schema
} | ConvertTo-Json -Depth 20

Invoke-RestMethod -Uri http://localhost:11434/api/generate -Method Post -Body $body -ContentType 'application/json' |
  Select-Object -ExpandProperty response
