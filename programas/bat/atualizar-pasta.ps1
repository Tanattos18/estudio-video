<#
  Deixa esta pasta do estúdio igual ao GitHub (estudio-video + canais/tik-tok_videos), sem perder nada:
  1. Confere o git: commits que só existem aqui sobem para um ramo de backup no GitHub (backup-AAAAMMDD-HHMM).
  2. Arquivos mudados ou que não estão no GitHub vão para a LIXEIRA (dá para recuperar).
  3. Baixa a versão atual (git reset para origin/main) e roda o instalar.ps1 (migra a estrutura antiga e instala o que falta).
  MP4 prontos, node_modules e .venv ficam (o git ignora esses arquivos de propósito).
  Uso (na raiz do estúdio): powershell -ExecutionPolicy Bypass -File programas\bat\atualizar-pasta.ps1
#>
$ErrorActionPreference = 'Stop'
$raiz = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName Microsoft.VisualBasic
function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
# A vírgula impede o PowerShell de desmanchar a lista de 1 item numa string (mostrava só a 1ª letra do commit)
function Git([string]$repo, [string]$args2) { $s = cmd /c "git -C `"$repo`" $args2 2>&1"; return ,@($s) }
function Lixeira($caminho) {
  if (Test-Path -LiteralPath $caminho -PathType Container) { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($caminho, 'OnlyErrorDialogs', 'SendToRecycleBin') }
  elseif (Test-Path -LiteralPath $caminho) { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($caminho, 'OnlyErrorDialogs', 'SendToRecycleBin') }
}
$quando = Get-Date -Format 'yyyyMMdd-HHmm'
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Write-Host 'Git não está instalado.' -ForegroundColor Red; exit 1 }
if (-not (Test-Path '.git')) { Write-Host "Esta pasta ($raiz) não é um clone do git do estúdio. Clone de novo: git clone https://github.com/Tanattos18/estudio-video.git" -ForegroundColor Red; exit 1 }

# Estrutura antiga: o repositório dos canais se chamava canal\
if ((Test-Path 'canal\.git') -and -not (Test-Path 'canais')) { Passo 'Estrutura antiga: canal\ vira canais\'; Move-Item canal canais }

foreach ($repo in '.', 'canais') {
  $nome = if ($repo -eq '.') { 'estúdio' } else { 'canais' }
  if (-not (Test-Path "$repo\.git")) {
    Passo "$($nome): não existe aqui, baixando do GitHub"
    cmd /c "git clone -q https://github.com/Tanattos18/tik-tok_videos.git canais 2>&1" | Out-Host
    continue
  }
  Passo "$($nome): conferindo o git"
  Git $repo 'fetch -q origin' | Out-Null
  # 1. Commits que só existem neste computador: guarda num ramo de backup no GitHub antes de qualquer coisa
  $soAqui = Git $repo 'log --oneline origin/main..HEAD'
  if ($soAqui -and $soAqui[0]) {
    Write-Host "   $($soAqui.Count) commit(s) só neste computador; guardando no GitHub no ramo backup-$quando"
    $saida = Git $repo "push -q origin HEAD:refs/heads/backup-$quando"
    if ($LASTEXITCODE) { Write-Host "   Não consegui enviar o backup: $saida. Nada foi apagado." -ForegroundColor Red; exit 1 }
  }
  # 2. Mudanças e arquivos que não estão no GitHub: para a Lixeira (os ignorados de propósito ficam)
  $mudados = Git $repo 'diff --name-only HEAD'
  $novos = Git $repo 'ls-files --others --exclude-standard'
  $lista = @($mudados + $novos | Where-Object { $_ -and $_ -notmatch '^(warning|fatal):' } | Sort-Object -Unique)
  if ($lista.Count) {
    Write-Host "   $($lista.Count) arquivo(s) antigo(s) ou fora do GitHub vão para a Lixeira:"
    $lista | Select-Object -First 30 | ForEach-Object { Write-Host "     - $_" }
    if ($lista.Count -gt 30) { Write-Host "     ... e mais $($lista.Count - 30)" }
    foreach ($f in $lista) { Lixeira (Join-Path (Resolve-Path $repo) $f) }
  } else { Write-Host '   nada mudado aqui' }
  # 3. Baixa o atualizado
  Git $repo 'checkout -q main' | Out-Null
  $saida = Git $repo 'reset -q --hard origin/main'
  if ($LASTEXITCODE) { Write-Host "   Falhou ao atualizar: $saida" -ForegroundColor Red; exit 1 }
  Write-Host "   atualizado: $((Git $repo 'log --oneline -1')[0])" -ForegroundColor Green
}

Passo 'Instalando o que falta e migrando a estrutura (instalar.ps1)'
powershell -NoProfile -ExecutionPolicy Bypass -File .\instalar.ps1
Passo 'Pronto. Abra "Verificar estudio.bat" para conferir os programas. O que saiu está na Lixeira.'
