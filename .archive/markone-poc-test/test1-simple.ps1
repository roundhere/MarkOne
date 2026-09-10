$schema = Get-Content -Raw .\workspace-schema.json | ConvertFrom-Json

$body = @{
  model = "gemma3:12b"
  prompt = @"
Du bist ein Workspace-Generator fuer eine Lern-App.
Aus der Beschreibung des Nutzers generierst du ein passendes Multi-Panel-Layout.

Regeln:
- 12x12 Grid. Panels duerfen sich nicht ueberlappen.
- Wichtigste Inhalte (Video/PDF) bekommen mehr Platz als Notizen.
- Notizen sind fast immer dabei, ausser User sagt explizit nein.
- 'suggested_actions' sind 2-4 konkrete naechste Schritte fuer den User.

Nutzer-Intent: 'Ich will Analysis lernen mit der YouTube-Vorlesung von 3blue1brown und meinem Skript-PDF.'
"@
  stream = $false
  format = $schema
} | ConvertTo-Json -Depth 20

Invoke-RestMethod -Uri http://localhost:11434/api/generate -Method Post -Body $body -ContentType 'application/json' |
  Select-Object -ExpandProperty response
