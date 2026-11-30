# Agente diário do estúdio (30/11/2026): produz os vídeos do dia sozinho, um canal por vez, e deixa um relatório.
# O plano (canais, quantidade, dias) fica em canais\producao\config.json, campo "agente" (o git é a fonte da verdade).
# Cada canal usa o motor de sempre (canais\fazer-video.ps1): git pull, fila, Claude, medidor, .txt, painel e commit.
# Nada é publicado: os vídeos ficam em "revisao" e o usuário posta pelo .txt.
#   powershell -ExecutionPolicy Bypass -File programas\bat\agente.ps1            roda o plano de hoje
#   ... -Simular                                                                  só mostra o que faria (não gasta o plano)
param([switch]$Simular)

$ErrorActionPreference = 'Stop'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
Set-Location $raiz
New-Item -ItemType Directory -Force logs | Out-Null
$hoje = Get-Date
$relatorio = Join-Path $raiz ("logs\agente-{0:yyyy-MM-dd}.txt" -f $hoje)
function Anotar($txt) { $l = "{0:HH:mm}  {1}" -f (Get-Date), $txt; Write-Host $l; Add-Content -Path $relatorio -Value $l -Encoding UTF8 }

# Um agente por vez (se a noite anterior ainda estiver rodando, não começa outro)
$trava = 'logs\agente.trava'
if (Test-Path $trava) {
  $pidAntigo = (Get-Content $trava -ErrorAction SilentlyContinue | Select-Object -First 1) -as [int]
  if ($pidAntigo -and (Get-Process -Id $pidAntigo -ErrorAction SilentlyContinue)) { Write-Host "O agente já está rodando (processo $pidAntigo)."; exit 3 }
}

# Plano do dia, lido do git
cmd /c "git pull --ff-only -q 2>&1" | Out-Null
cmd /c "git -C canais pull --ff-only -q 2>&1" | Out-Null
$cfg = [IO.File]::ReadAllText((Join-Path $raiz 'canais\producao\config.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
$dia = @('dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab')[[int]$hoje.DayOfWeek]
$tarefas = @($cfg.agente.plano | Where-Object { $_.dias -eq 'todos' -or @($_.dias) -contains $dia })

Anotar "===== Agente do estúdio: $($hoje.ToString('dddd dd/MM/yyyy')) ====="
if (-not $tarefas) { Anotar "Nada marcado para hoje ($dia)."; exit 0 }
Anotar ("Plano de hoje: " + (($tarefas | ForEach-Object { "$($_.canal) x$($_.quantidade)" }) -join ', '))

$motor = Join-Path $raiz 'canais\fazer-video.ps1'
if ($Simular) {
  foreach ($t in $tarefas) {
    Anotar "[simulação] $($t.canal): o próximo seria"
    & powershell -NoProfile -ExecutionPolicy Bypass -File $motor $t.canal -SoDecidir 2>&1 | Select-String '^== Escolhido' | ForEach-Object { Anotar "   $($_.Line.Trim())" }
  }
  exit 0
}

Set-Content $trava $PID
$env:ESTUDIO_AGENTE = '1'   # o motor não abre janelas no fim
$resumo = @()
try {
  foreach ($t in $tarefas) {
    $inicio = Get-Date
    Anotar "--- $($t.canal): $($t.quantidade) vídeo(s) ---"
    $log = Join-Path $raiz ("logs\agente-{0:yyyy-MM-dd}-{1}.txt" -f $hoje, $t.canal)
    & powershell -NoProfile -ExecutionPolicy Bypass -File $motor $t.canal -Quantidade ([int]$t.quantidade) *> $log
    $rc = $LASTEXITCODE
    $min = [int]((Get-Date) - $inicio).TotalMinutes
    $prontos = @(Get-Content $log -Encoding UTF8 -ErrorAction SilentlyContinue | Where-Object { $_ -match '^== Pronto: ' } | ForEach-Object { $_ -replace '^== Pronto: ', '' })
    $estado = switch ($rc) { 0 { 'ok' } 1 { 'parou sem terminar' } 2 { 'falta instalar algo' } 3 { 'já estava rodando' } 4 { 'nada para fazer' } default { "saída $rc" } }
    Anotar "$($t.canal): $estado em $min min; prontos: $(if ($prontos) { $prontos -join ' | ' } else { 'nenhum' })"
    if ($rc -ne 0) {
      # o motivo, para ler de manhã (as últimas linhas do motor)
      Get-Content $log -Encoding UTF8 -Tail 8 -ErrorAction SilentlyContinue | ForEach-Object { Anotar "   $_" }
    }
    $resumo += [pscustomobject]@{ canal = $t.canal; estado = $estado; minutos = $min; prontos = $prontos.Count }
    # segue para o próximo canal mesmo se este falhou: um canal com problema não segura os outros
  }
} finally {
  Remove-Item $trava -ErrorAction SilentlyContinue
  Remove-Item Env:\ESTUDIO_AGENTE -ErrorAction SilentlyContinue
}

# Postagem no YouTube do Akylla (API oficial, autorizada pelo usuário em 30/11/2026): envia os prontos já agendados e confere os enviados
if ($cfg.agente.postar_youtube) {
  $py = Join-Path $raiz 'programas\voz\.venv\Scripts\python.exe'
  $postar = Join-Path $raiz 'canais\scripts\postar_youtube.py'
  $env:ESTUDIO_AGENTE = '1'
  Anotar '--- YouTube do Akylla: enviar os prontos e conferir os enviados ---'
  foreach ($cmd in @('enviar --real', 'conferir')) {
    & $py $postar ($cmd -split ' ') 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match 'AGENDADO|PULADO|ERRO|TRAVADO|PARADO|NAO_AUTORIZADO|COMENTADO|ATENÇÃO|Nada para enviar|public|private|Limite' } | ForEach-Object { Anotar "   $_" }
  }
  Remove-Item Env:\ESTUDIO_AGENTE -ErrorAction SilentlyContinue
}

$total = ($resumo | Measure-Object prontos -Sum).Sum
Anotar "===== Fim: $total vídeo(s) pronto(s) para revisar e postar (painel: Abrir painel.bat; .txt ao lado de cada MP4). Nada foi publicado sem a data do .txt; TikTok e o comentário fixado continuam à mão. ====="
# De manhã o relatório já está aberto na tela
Start-Process notepad.exe "`"$relatorio`""
