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
$ferr = 'C:\estudio-video'   # fora do AppData (o app do Claude virtualiza o AppData) e sem acento
if ($Tudo) { $Musica = $true }
function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }

# ---- 0. Migração da estrutura antiga (antes de 14/11/2026: canal\, renders\, voz\ na raiz...) ----
# O git já moveu os arquivos dele; aqui vão as pastas que ficam fora do git (ambientes, pacotes, vídeos).
function Mover($de, $para) {
  if ((Test-Path $de) -and -not (Test-Path $para)) {
    New-Item -ItemType Directory -Force (Split-Path $para) | Out-Null
    Move-Item $de $para; Write-Host "   movido: $de -> $para"
  }
}
if ((Test-Path 'canal\.git') -and -not (Test-Path 'canais')) { Passo '0. Estrutura antiga encontrada: organizando'; Move-Item canal canais }
Mover 'canais\node_modules' 'canais\akylla\node_modules'
foreach ($p in 'voz', 'legendas') { Mover "$p\.venv" "programas\$p\.venv" }
Mover 'voz\vozes' 'programas\voz\vozes'
Mover 'estudio\node_modules' 'programas\hyperframes\node_modules'
if (Test-Path 'remotion') { foreach ($d in Get-ChildItem remotion -Directory) { Mover "$($d.FullName)\node_modules" "projetos-avulsos\remotion\$($d.Name)\node_modules" } }
foreach ($velha in 'renders', 'canais\renders') {
  if (Test-Path $velha) {
    foreach ($f in Get-ChildItem $velha -File -Recurse) {
      $n = $f.Name
      $destino = if ($n -like 'lumi-*' -or $f.FullName -match 'canal-lumi') { 'videos-prontos\lumi' } elseif ($velha -eq 'canais\renders' -or $f.FullName -match 'akylla-studio') { 'videos-prontos\akylla' } else { 'videos-prontos\outros' }
      New-Item -ItemType Directory -Force $destino | Out-Null
      if (-not (Test-Path "$destino\$n")) { Move-Item $f.FullName "$destino\$n" }
    }
  }
}
# Pastas antigas que sobraram vazias (ou só com lixo de cache) vão para a Lixeira
Add-Type -AssemblyName Microsoft.VisualBasic
foreach ($velha in 'renders', 'canais\renders', 'voz', 'legendas', 'voz-clone', 'estudio', 'painel', 'remotion', 'projetos', 'edicao', 'assets', 'temas', 'prompts', 'ferramentas') {
  if ((Test-Path $velha) -and -not (Get-ChildItem $velha -File -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '__pycache__|\.cache' })) {
    [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory((Resolve-Path $velha).Path, 'OnlyErrorDialogs', 'SendToRecycleBin')
  }
}
New-Item -ItemType Directory -Force $ferr, 'videos-prontos\akylla', 'videos-prontos\lumi', 'videos-prontos\tamanho', 'videos-prontos\outros', 'logs' | Out-Null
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

Passo '2. Repositório dos canais (Akylla + Lumi) em canais\'
if (-not (Test-Path (Join-Path $raiz 'canais\.git'))) { git clone https://github.com/Tanattos18/tik-tok_videos canais } else { cmd /c "git -C canais pull --ff-only 2>&1" }
# Depois do pull a estrutura nova dos canais (akylla\) existe: os pacotes antigos da raiz de canais\ vão para lá
Mover 'canais\node_modules' 'canais\akylla\node_modules'

Passo '3. Pacotes de vídeo (npm install) - leva alguns minutos'
$pastas = @('canais\akylla', 'canais\lumi', 'programas\hyperframes') + (Get-ChildItem projetos-avulsos\remotion -Directory | ForEach-Object { "projetos-avulsos\remotion\$($_.Name)" })
# Tamanho de Tudo usa os pacotes do Akylla por um atalho (junção): um React só e as peças 3D de canais\akylla\base
$pastas = $pastas | Where-Object { $_ -ne 'canais\tamanho' }
foreach ($d in $pastas) {
  if ((Test-Path "$d\package.json") -and -not (Test-Path "$d\node_modules")) { Write-Host "   $d"; Push-Location $d; npm install --no-fund --no-audit --loglevel=error; Pop-Location }
}

if ((Test-Path 'canais\akylla\node_modules') -and (Test-Path 'canais\tamanho') -and -not (Test-Path 'canais\tamanho\node_modules')) { cmd /c mklink /J "canais\tamanho\node_modules" "canais\akylla\node_modules" | Out-Null; Write-Host '   canais\tamanho: atalho para os pacotes do Akylla' }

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
foreach ($p in @(@{ d = 'programas\voz'; r = 'programas\requisitos-voz.txt' }, @{ d = 'programas\legendas'; r = 'programas\requisitos-legendas.txt' })) {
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
foreach ($v in 'faber', 'cadu', 'jeff') { foreach ($ext in '.onnx', '.onnx.json') { Baixar "$hf/$v/medium/pt_BR-$v-medium$ext" (Join-Path $raiz "programas\voz\vozes\pt_BR-$v-medium$ext") } }

Passo '5. Claude Code (o .bat usa para produzir os vídeos)'
if (-not (Tem 'claude')) { npm install -g @anthropic-ai/claude-code; Recarregar }

if ($Musica) {
  Passo '6. ACE-Step (músicas da Lumi): programas já compilados + modelos (~3,4 GB)'
  $ace = Join-Path $ferr 'acestep'
  New-Item -ItemType Directory -Force "$ace\build", "$ace\models" | Out-Null
  Copy-Item (Join-Path $raiz 'programas\acestep-build\*') "$ace\build" -Force
  # Os programas precisam do runtime do Visual C++ (grátis); se não abrirem, instala.
  # O ace-synth.exe escreve o help no stderr: com EAP=Stop o PowerShell 5.1 interrompia o script aqui.
  $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  & "$ace\build\ace-synth.exe" --help 2>&1 | Out-Null
  $ErrorActionPreference = $eap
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
Write-Host "`nPronto. Rode 'Verificar estudio.bat' e depois use os 'Fazer video ... .bat'. Guia: README.md" -ForegroundColor Green
