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
  Write-Host "   baixando $(Split-Path $destino -Leaf)..."
  Invoke-WebRequest -Uri $url -OutFile "$destino.parcial" -UseBasicParsing
  Move-Item "$destino.parcial" $destino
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
$pastas = @('canal', 'canais\lumi', 'estudio') + (Get-ChildItem remotion -Directory | ForEach-Object { "remotion\$($_.Name)" })
foreach ($d in $pastas) {
  if ((Test-Path "$d\package.json") -and -not (Test-Path "$d\node_modules")) { Write-Host "   $d"; Push-Location $d; npm install --no-fund --no-audit --loglevel=error; Pop-Location }
}

Passo '4. Python: vozes (Edge e Piper) e legendas (Whisper)'
foreach ($p in @(@{ d = 'voz'; r = 'requisitos-voz.txt' }, @{ d = 'legendas'; r = 'requisitos-legendas.txt' })) {
  $venv = Join-Path $raiz "$($p.d)\.venv"
  if (-not (Test-Path "$venv\Scripts\python.exe")) { python -m venv $venv }
  & "$venv\Scripts\python.exe" -m pip install -q --upgrade pip
  & "$venv\Scripts\python.exe" -m pip install -q -r (Join-Path $raiz $p.r)
}
$hf = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR'
foreach ($v in 'faber', 'cadu', 'jeff') { foreach ($ext in '.onnx', '.onnx.json') { Baixar "$hf/$v/medium/pt_BR-$v-medium$ext" (Join-Path $raiz "programas\voz\vozes\pt_BR-$v-medium$ext") } }

Passo '5. Claude Code (o .bat usa para produzir os vídeos)'
if (-not (Tem 'claude')) { npm install -g @anthropic-ai/claude-code; Recarregar }

if ($Musica) {
  Passo '6. ACE-Step (músicas da Lumi): programas já compilados + modelos (~3,4 GB)'
  $ace = Join-Path $ferr 'acestep'
  New-Item -ItemType Directory -Force "$ace\build", "$ace\models" | Out-Null
  Copy-Item (Join-Path $raiz 'programas\acestep-build\*') "$ace\build" -Force
  # Os programas precisam do runtime do Visual C++ (grátis); se não abrirem, instala
  & "$ace\build\ace-synth.exe" --help *> $null
  if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne 1) { winget install -e --id Microsoft.VCRedist.2015+.x64 --silent --accept-source-agreements --accept-package-agreements }
  $gguf = 'https://huggingface.co/Serveurperso/ACE-Step-1.5-GGUF/resolve/main'
  foreach ($m in 'acestep-v15-turbo-Q8_0.gguf', 'Qwen3-Embedding-0.6B-Q8_0.gguf', 'vae-BF16.gguf') { Baixar "$gguf/$m" "$ace\models\$m" }
  Write-Host ("   ace-synth.exe: {0}" -f $(if (Test-Path "$ace\build\ace-synth.exe") { 'ok' } else { 'FALHOU: veja canais\lumi\PROCESSO.md' }))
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
