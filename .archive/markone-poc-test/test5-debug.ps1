$schema = Get-Content -Raw .\workspace-schema-v2.json | ConvertFrom-Json

$body = @{
  model   = "gemma3:12b"
  prompt  = "Generate a single_focus workspace for: 'Lese ein PDF'."
  stream  = $false
  format  = $schema
  options = @{ temperature = 0.3 }
} | ConvertTo-Json -Depth 20

Write-Host "===== BODY (an Ollama gesendet) =====" -ForegroundColor Cyan
Write-Host $body
Write-Host ""
Write-Host "===== RESPONSE =====" -ForegroundColor Cyan

try {
  $response = Invoke-RestMethod -Uri http://localhost:11434/api/generate -Method Post -Body $body -ContentType 'application/json' -TimeoutSec 60
  Write-Host $response.response -ForegroundColor Green
}
catch {
  Write-Host "EXCEPTION: $($_.Exception.Message)" -ForegroundColor Red
  if ($_.ErrorDetails -and $_.ErrorDetails.Message) {
    Write-Host ""
    Write-Host "===== OLLAMA ERROR BODY =====" -ForegroundColor Yellow
    Write-Host $_.ErrorDetails.Message
  }
}
