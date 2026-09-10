$schema    = Get-Content -Raw .\workspace-schema-v2.json | ConvertFrom-Json
$templates = Get-Content -Raw .\templates.json           | ConvertFrom-Json

$systemRules = @"
Du bist ein Workspace-Generator fuer eine Lern-App.
Aus dem Nutzer-Intent waehlst du EIN Template und fuellst seine Slots.
Layout-Positionen sind durch das Template festgelegt - du gibst NUR Template + Slot-Belegung zurueck.

VERFUEGBARE TEMPLATES (waehle GENAU EINES):

1. single_focus
   Slots: main, notes
   Wann: Eine Hauptquelle (Video oder PDF) + Notizen.

2. dual_focus
   Slots: left, right, notes
   Wann: Zwei Quellen sollen parallel sichtbar sein, Notizen darunter.

3. triple_parallel
   Slots: source1, source2, source3, notes
   Wann: Drei Quellen vergleichen (z.B. drei Paper).

4. focus_with_tools
   Slots: main, notes, tool
   Wann: Eine Hauptquelle + Notizen + Werkzeug (Calculator/Chat).

5. video_study
   Slots: video, source, notes
   Wann: Video schauen waehrend Folien/Skript daneben offen sind.

6. writing
   Slots: refs, refs_extra, writing
   Wann: Etwas schreiben (Essay, Hausarbeit) mit 1-2 Referenzquellen daneben.
   - 'refs' fuer die erste/Haupt-Referenz.
   - 'refs_extra' NUR wenn der Nutzer eine zweite Referenz hat.
   - 'writing' ist die Schreibflaeche selbst (immer belegen).

REGELN:
- Genau ein Template waehlen.
- Slot-Namen muessen exakt aus den Slots des gewaehlten Templates stammen.
- Jeder Slot maximal einmal belegen.
- Nicht alle Slots muessen belegt werden, aber 'notes' fast immer (ausser bei 'writing', dort ist 'writing' der Notiz-Ersatz).
- Panel-Typen sinnvoll waehlen: video fuer YouTube/Video, pdf fuer Skripte/Klausuren, web fuer Paper/URLs, notes fuer Notizen, calculator fuer Taschenrechner, chat fuer AI-Chat.
- 'suggested_actions': 2-4 konkrete naechste Schritte.
"@

$prompts = @(
  @{ name = "A_video_pdf";    intent = "Ich will Analysis lernen mit der YouTube-Vorlesung von 3blue1brown und meinem Skript-PDF." },
  @{ name = "B_three_papers"; intent = "Ich schreibe an meiner Bachelorarbeit ueber NLP. Ich muss drei Paper parallel lesen koennen, eigene Notizen mit Zitaten machen, und ab und zu was rechnen." },
  @{ name = "C_exam_calc";    intent = "Klausurvorbereitung Lineare Algebra. Ich habe alte Klausuren als PDF, will neben dem Loesen Formeln nachschlagen koennen, und einen Taschenrechner brauchen." },
  @{ name = "D_essay";        intent = "Ich schreibe einen Aufsatz ueber Klimawandel. Ich habe zwei wissenschaftliche Quellen als PDF, die ich beim Schreiben sehen muss." }
)

function Test-Workspace {
  param($workspace, $templates)

  $tmplName = $workspace.template
  if (-not $templates.$tmplName) {
    return "Unbekanntes Template: '$tmplName'"
  }

  $allowedSlots = $templates.$tmplName.slots.PSObject.Properties.Name
  $usedSlots = @{}

  foreach ($p in $workspace.panels) {
    if ($usedSlots.ContainsKey($p.slot)) {
      return "Slot doppelt belegt: '$($p.slot)'"
    }
    if ($p.slot -notin $allowedSlots) {
      return "Slot '$($p.slot)' gehoert nicht zu Template '$tmplName' (erlaubt: $($allowedSlots -join ', '))"
    }
    $usedSlots[$p.slot] = $true
  }
  return $null
}

function Resolve-Layout {
  param($workspace, $templates)

  $tmpl = $templates.($workspace.template)
  $resolved = @()
  foreach ($p in $workspace.panels) {
    $pos = $tmpl.slots.($p.slot)
    $resolved += [PSCustomObject]@{
      slot  = $p.slot
      type  = $p.type
      title = $p.title
      x = $pos.x; y = $pos.y; w = $pos.w; h = $pos.h
    }
  }
  return $resolved
}

$model = "gemma3:12b"

foreach ($p in $prompts) {
  Write-Host "`n===== $($p.name) =====" -ForegroundColor Cyan
  $start = Get-Date

  $body = @{
    model   = $model
    prompt  = "$systemRules`n`nNutzer-Intent: '$($p.intent)'"
    stream  = $false
    format  = $schema
    options = @{ temperature = 0.3 }
  } | ConvertTo-Json -Depth 20

  try {
    $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($body)
    $response = Invoke-RestMethod -Uri http://localhost:11434/api/generate -Method Post -Body $bodyBytes -ContentType 'application/json; charset=utf-8' -TimeoutSec 600
    $duration = (Get-Date) - $start

    $workspace = $response.response | ConvertFrom-Json
    $error = Test-Workspace -workspace $workspace -templates $templates

    Write-Host "Dauer: $($duration.TotalSeconds.ToString('F1'))s | Template: $($workspace.template) | Panels: $($workspace.panels.Count)" -ForegroundColor Yellow

    if ($error) {
      Write-Host "VALIDATION FAIL: $error" -ForegroundColor Red
    } else {
      Write-Host "VALIDATION OK" -ForegroundColor Green
      $resolved = Resolve-Layout -workspace $workspace -templates $templates
      $resolved | Format-Table -AutoSize
    }

    $output = [PSCustomObject]@{
      intent     = $p.intent
      raw        = $workspace
      validation = if ($error) { $error } else { "OK" }
      resolved   = if (-not $error) { Resolve-Layout -workspace $workspace -templates $templates } else { $null }
    }
    $output | ConvertTo-Json -Depth 20 | Out-File -FilePath ".\tests\test5_$($p.name).json" -Encoding utf8
  }
  catch {
    Write-Host "FEHLER: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails -and $_.ErrorDetails.Message) {
      Write-Host "Ollama-Antwort: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
  }
}
