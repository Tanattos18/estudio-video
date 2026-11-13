<#
  Instala o estúdio inteiro num computador novo (Windows 10/11), tudo grátis.
  Rode na pasta do estúdio (a que tem este arquivo), no PowerShell:

      Set-ExecutionPolicy -Scope CurrentUser RemoteSigned      # uma vez só
      .\instalar.ps1                 # o essencial: Akylla e Lumi (sem as músicas novas da Lumi)
      .\instalar.ps1 -Musica         # + ACE-Step (músicas da Lumi): compila e baixa ~3,4 GB
      .\instalar.ps1 -Tudo           # + extras: LivePortrait, clonador de voz, Blender

  Pode rodar de novo quantas vezes quiser: ele pula o que já está instalado.
#>
param([switch]$Musica, [switch]$Tudo)
$ErrorActionPreference = 'Stop'
$raiz = $PSScriptRoot
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ferr = Join-Path $env:LOCALAPPDATA 'estudio-video'
New-Item -ItemType Directory -Force $ferr, (Join-Path $raiz 'renders'), (Join-Path $raiz 'logs') | Out-Null
if ($Tudo) { $Musica = $true }
function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Tem($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Recarregar { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') }
function Baixar($url, $destino) {
  if (Test-Path $destino) { return }
  New-Item -ItemType Directory -Force (Split-Path $destino) | Out-Null
  $alvo = "$destino.parcial"
  Write-Host "   baixando $(Split-Path $destino -Leaf)..."
  # curl.exe (vem com o Windows 10/11): retoma do onde parou (-C -), repete em queda de rede
  # e aborta se a conexão travar. O Invoke-WebRequest do PS 5.1 morria na primeira queda.
  for ($t = 1; $t -le 30; $t++) {
    curl.exe -L -sS -C - --speed-limit 10240 --speed-time 30 -o $alvo $url
    if ($LASTEXITCODE -eq 0) { break }
    Write-Host "   tentativa $t falhou (curl $LASTEXITCODE); nova tentativa em 10 s..."
    Start-Sleep 10
  }
  if ($LASTEXITCODE -ne 0) { throw "Download falhou depois de 30 tentativas: $url" }
  Move-Item $alvo $destino -Force
}

Passo '1. Programas básicos (Git, Node, Python, ffmpeg) pelo winget'
$pacotes = @{ git = 'Git.Git'; node = 'OpenJS.NodeJS.LTS'; python = 'Python.Python.3.14'; ffmpeg = 'Gyan.FFmpeg' }
foreach ($p in $pacotes.Keys) {
  if (-not (Tem $p)) { winget install -e --id $pacotes[$p] --accept-source-agreements --accept-package-agreements --silent; Recarregar }
  Write-Host ("   {0}: {1}" -f $p, $(if (Tem $p) { 'ok' } else { 'FALTA (feche e abra o PowerShell e rode de novo)' }))
}

Passo '2. Repositório do canal (Akylla + Lumi) em canal\'
if (-not (Test-Path (Join-Path $raiz 'canal\.git'))) { git clone https://github.com/Tanattos18/tik-tok_videos canal } else { git -C canal pull --ff-only }

Passo '3. Pacotes de vídeo (npm install) - leva alguns minutos'
$pastas = @('canal', 'canal\lumi', 'estudio') + (Get-ChildItem remotion -Directory | ForEach-Object { "remotion\$($_.Name)" })
foreach ($d in $pastas) {
  if ((Test-Path "$d\package.json") -and -not (Test-Path "$d\node_modules")) { Write-Host "   $d"; Push-Location $d; npm install --no-fund --no-audit --loglevel=error; Pop-Location }
}

Passo '4. Python: vozes (Edge e Piper) e legendas (Whisper)'
# Os pacotes fixados (onnxruntime, av, ctranslate2, numpy) têm wheel do Python 3.12 ao 3.14;
# 3.15+ ainda não tem. Use o launcher "py -3.14" e NUNCA capture a saída do python:
# o caminho tem acento (Joás) e a captura corrompe o caminho no console.
$tem314 = $false
$eap = $ErrorActionPreference; $ErrorActionPreference = 'SilentlyContinue'
if (Tem 'py') { py -3.14 -c "pass" 2>$null; if ($LASTEXITCODE -eq 0) { $tem314 = $true } }
$ErrorActionPreference = $eap
if (-not $tem314) {
  winget install -e --id Python.Python.3.14 --silent --accept-source-agreements --accept-package-agreements; Recarregar
  $eap = $ErrorActionPreference; $ErrorActionPreference = 'SilentlyContinue'
  if (Tem 'py') { py -3.14 -c "pass" 2>$null; if ($LASTEXITCODE -eq 0) { $tem314 = $true } }
  $ErrorActionPreference = $eap
}
if (-not $tem314) { throw 'Python 3.14 nao encontrado. Rode: winget install Python.Python.3.14  e depois este script de novo.' }
Write-Host '   ambientes criados com Python 3.14 (py -3.14)'
foreach ($p in @(@{ d = 'voz'; r = 'requisitos-voz.txt' }, @{ d = 'legendas'; r = 'requisitos-legendas.txt' })) {
  $venv = Join-Path $raiz "$($p.d)\.venv"
  $cfg = Get-Content "$venv\pyvenv.cfg" -Raw -ErrorAction SilentlyContinue
  $ver = 0
  if ($cfg -and $cfg -match 'version\s*=\s*(\d+)\.(\d+)') { $ver = [int]$Matches[1] * 100 + [int]$Matches[2] }
  $ok = (Test-Path "$venv\Scripts\python.exe") -and ($ver -ge 312) -and ($ver -le 314)
  if (-not $ok) {
    if (Test-Path $venv) {
      Add-Type -AssemblyName Microsoft.VisualBasic   # regra do estúdio: apagar só para a Lixeira
      [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($venv, 'OnlyErrorDialogs', 'SendToRecycleBin')
    }
    py -3.14 -m venv $venv
  }
  & "$venv\Scripts\python.exe" -m pip install -q --upgrade pip
  & "$venv\Scripts\python.exe" -m pip install -q -r (Join-Path $raiz $p.r)
  if ($LASTEXITCODE -ne 0) { throw "pip falhou em '$($p.d)' (Python 3.14). Confira $raiz\$($p.r) e rode de novo." }
}
$hf = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR'
foreach ($v in 'faber', 'cadu', 'jeff') { foreach ($ext in '.onnx', '.onnx.json') { Baixar "$hf/$v/medium/pt_BR-$v-medium$ext" (Join-Path $raiz "voz\vozes\pt_BR-$v-medium$ext") } }

Passo '5. Claude Code (o .bat usa para produzir os vídeos)'
if (-not (Tem 'claude')) { npm install -g @anthropic-ai/claude-code; Recarregar }

if ($Musica) {
  Passo '6. ACE-Step (músicas da Lumi): programas já compilados + modelos (~3,4 GB)'
  $ace = Join-Path $ferr 'acestep'
  New-Item -ItemType Directory -Force "$ace\build", "$ace\models" | Out-Null
  Copy-Item (Join-Path $raiz 'ferramentas\acestep-build\*') "$ace\build" -Force
  # Os programas precisam do runtime do Visual C++ (grátis); se não abrirem, instala.
  # O ace-synth.exe escreve o help no stderr: com EAP=Stop o PowerShell 5.1 interrompia o script aqui.
  $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  & "$ace\build\ace-synth.exe" --help 2>&1 | Out-Null
  $ErrorActionPreference = $eap
  if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne 1) { winget install -e --id Microsoft.VCRedist.2015+.x64 --silent --accept-source-agreements --accept-package-agreements }
  $gguf = 'https://huggingface.co/Serveurperso/ACE-Step-1.5-GGUF/resolve/main'
  foreach ($m in 'acestep-v15-turbo-Q8_0.gguf', 'Qwen3-Embedding-0.6B-Q8_0.gguf', 'vae-BF16.gguf') { Baixar "$gguf/$m" "$ace\models\$m" }
  Write-Host ("   ace-synth.exe: {0}" -f $(if (Test-Path "$ace\build\ace-synth.exe") { 'ok' } else { 'FALHOU: veja canal\lumi\PROCESSO.md' }))
}

if ($Tudo) {
  Passo '7. Extras: LivePortrait (personagem com rosto real) e clonador de voz'
  $lp = Join-Path $ferr 'liveportrait'
  if (-not (Test-Path $lp)) { git clone https://github.com/KwaiVGI/LivePortrait $lp }
  if (-not (Test-Path "$ferr\lp-venv")) { python -m venv "$ferr\lp-venv"; & "$ferr\lp-venv\Scripts\python.exe" -m pip install -q -r "$lp\requirements.txt" }
  if (-not (Test-Path "$lp\pretrained_weights")) { & "$ferr\lp-venv\Scripts\python.exe" -m pip install -q huggingface_hub; & "$ferr\lp-venv\Scripts\huggingface-cli.exe" download KwaiVGI/LivePortrait --local-dir "$lp\pretrained_weights" --exclude '*.git*' 'README.md' 'docs' }
  if (-not (Test-Path "$ferr\voz-clone-venv")) { winget install -e --id Python.Python.3.12 --silent; py -3.12 -m venv "$ferr\voz-clone-venv"; & "$ferr\voz-clone-venv\Scripts\python.exe" -m pip install -q 'torch==2.8.*' 'torchaudio==2.8.*' coqui-tts six }
  Write-Host '   Blender (opcional, modelos 3D): winget install BlenderFoundation.Blender'
}

Passo 'Falta fazer à mão (uma vez)'
Write-Host '- Login do Claude Code: rode  claude  , digite /login e escolha "Claude account with subscription" (não a "Console account").'
if (-not $Musica) { Write-Host '- Músicas novas da Lumi: rode  .\instalar.ps1 -Musica  (sem isso, os episódios reaproveitam músicas já feitas).' }
Write-Host "`nPronto. Use 'Fazer video Akylla.bat' e 'Fazer video Lumi.bat' nesta pasta. Guia: README.md" -ForegroundColor Green
