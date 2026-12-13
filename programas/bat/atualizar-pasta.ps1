<#
  ATUALIZAR ESTÚDIO (completo): deixa esta pasta igual ao GitHub e conserta o que estiver errado nela.
  Normalmente é chamado pelo "Atualizar estudio.bat". Direto (na raiz do estúdio):
      powershell -ExecutionPolicy Bypass -File programas\bat\atualizar-pasta.ps1            atualiza e conserta
      powershell -ExecutionPolicy Bypass -File programas\bat\atualizar-pasta.ps1 -Simular   só mostra o que faria

  O que ele faz, nesta ordem:
  0. Para se tiver produção rodando neste computador (não estraga um vídeo pela metade).
  1. Git, nos dois repositórios (estúdio e canais):
     - tudo o que só existe aqui (commits e arquivos mudados ou novos) vai antes para um ramo de BACKUP no GitHub;
     - os arquivos antigos ou fora do GitHub vão para a LIXEIRA;
     - baixa a versão atual (código, .bat, filas, regras, painel, textos de postagem).
  2. Estrutura: migra a estrutura antiga (canal\ -> canais\) e refaz os atalhos de pasta (junções) que o git não guarda.
  3. Programas: roda o instalar.ps1 (pula o que já está instalado); com -Musica se o ACE-Step ou os modelos faltarem.
  4. Conferência: login do Claude e "Verificar" dos três canais, com um resumo no fim.
  MP4 prontos, node_modules e .venv ficam (o git ignora de propósito).
#>
param([switch]$Simular)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName Microsoft.VisualBasic
function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Aviso($t) { Write-Host "   $t" -ForegroundColor Yellow }
# Saída do git, uma linha por item, sem os avisos de fim de linha (LF/CRLF). Use @(Git ...)[0] para a 1ª linha.
function Git([string]$repo, [string]$a) { cmd /c "git -C `"$repo`" $a 2>&1" | Where-Object { $_ -and $_ -notmatch '^warning:' } }
function Lixeira($caminho) {
  if (Test-Path -LiteralPath $caminho -PathType Container) { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($caminho, 'OnlyErrorDialogs', 'SendToRecycleBin') }
  elseif (Test-Path -LiteralPath $caminho) { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($caminho, 'OnlyErrorDialogs', 'SendToRecycleBin') }
}
$quando = Get-Date -Format 'yyyyMMdd-HHmm'
$maquina = ($env:COMPUTERNAME -replace '[^A-Za-z0-9-]', '').ToLower()
$resumo = New-Object System.Collections.Generic.List[string]
$pendencias = New-Object System.Collections.Generic.List[string]
if ($Simular) { Write-Host 'MODO SIMULAÇÃO: nada será enviado, apagado ou instalado.' -ForegroundColor Magenta }

# ---------- 0. Produção rodando? ----------
Passo '0. Conferindo se tem produção rodando neste computador'
$rodando = @()
foreach ($t in Get-ChildItem logs -Filter 'producao-*.trava' -ErrorAction SilentlyContinue) {
  $p = (Get-Content $t.FullName -ErrorAction SilentlyContinue | Select-Object -First 1) -as [int]
  if ($p -and (Get-Process -Id $p -ErrorAction SilentlyContinue)) { $rodando += $t.BaseName.Replace('producao-', '') }
}
if ($rodando) {
  Write-Host "   Tem produção rodando agora: $($rodando -join ', '). Atualizar agora estragaria o vídeo pela metade." -ForegroundColor Red
  if (-not $Simular) { Write-Host '   Espere terminar (ou feche a janela da produção) e rode de novo.' -ForegroundColor Red; exit 3 }
  Aviso '(simulação: continuo só para mostrar o resto)'
} else { Write-Host '   nenhuma' }

foreach ($c in 'git', 'node') { if (-not (Get-Command $c -ErrorAction SilentlyContinue)) { Write-Host "Falta o $c. Rode .\instalar.ps1 primeiro." -ForegroundColor Red; exit 1 } }
if (-not (Test-Path '.git')) { Write-Host "Esta pasta ($raiz) não é um clone do estúdio. Baixe de novo: git clone https://github.com/Tanattos18/estudio-video.git" -ForegroundColor Red; exit 1 }

# ---------- 1. Git ----------
if ((Test-Path 'canal\.git') -and -not (Test-Path 'canais')) {
  Passo '1. Estrutura antiga: canal\ vira canais\'
  if (-not $Simular) { Move-Item canal canais }
}
foreach ($repo in '.', 'canais') {
  $nome = if ($repo -eq '.') { 'estúdio' } else { 'canais' }
  if (-not (Test-Path "$repo\.git")) {
    Passo "1. $($nome): não existe aqui, baixando do GitHub"
    if (-not $Simular) { cmd /c "git clone -q https://github.com/Tanattos18/tik-tok_videos.git canais 2>&1" | Out-Host }
    $resumo.Add("$($nome): baixado do GitHub"); continue
  }
  Passo "1. $($nome): conferindo o git"
  $f = Git $repo 'fetch -q origin'
  if ($LASTEXITCODE) { Write-Host "   Sem acesso ao GitHub: $($f -join ' '). Nada foi mexido." -ForegroundColor Red; exit 1 }
  # Regra do usuário (24/11/2026): vídeo já postado sai das pastas. O que foi apagado em videos-prontos é de propósito:
  # o apagamento vai para o GitHub (não volta na atualização) e o outro notebook também fica limpo.
  if ($repo -eq '.') {
    $postados = @(Git $repo 'ls-files --deleted -- videos-prontos' | Where-Object { $_ -and $_ -notmatch '^(warning|fatal):' })
    if ($postados.Count) {
      Write-Host "   $($postados.Count) arquivo(s) de vídeos já postados foram apagados aqui: o apagamento vai para o GitHub"
      if (-not $Simular) {
        Git $repo 'add -u -- videos-prontos' | Out-Null
        $msg = Join-Path $env:TEMP 'estudio-postados-msg.txt'
        [IO.File]::WriteAllText($msg, "Remove vídeos já postados de videos-prontos ($env:COMPUTERNAME, $quando)", (New-Object Text.UTF8Encoding $false))
        Git $repo "commit -q --no-verify -F `"$msg`"" | Out-Null
        Git $repo 'pull -q --rebase origin main' | Out-Null
        $saida = Git $repo 'push -q origin HEAD:main'
        if ($LASTEXITCODE) { Write-Host "   Não consegui enviar o apagamento: $($saida -join ' '). Nada foi mexido." -ForegroundColor Red; exit 1 }
      }
      $resumo.Add("estúdio: $($postados.Count) arquivo(s) de vídeos postados apagados também no GitHub")
    }
  }
  $soAqui = @(Git $repo 'log --oneline origin/main..HEAD' | Where-Object { $_ })
  $mudados = @(Git $repo 'diff --name-only HEAD' | Where-Object { $_ -and $_ -notmatch '^(warning|fatal):' })
  $novos = @(Git $repo 'ls-files --others --exclude-standard' | Where-Object { $_ -and $_ -notmatch '^(warning|fatal):' })
  $lista = @($mudados + $novos | Sort-Object -Unique)
  $atras = @(Git $repo 'log --oneline HEAD..origin/main' | Where-Object { $_ }).Count
  Write-Host "   GitHub tem $atras atualização(ões) para baixar; aqui há $($soAqui.Count) commit(s) e $($lista.Count) arquivo(s) que não estão no GitHub"
  # Backup no GitHub de tudo o que só existe aqui (commits + arquivos mudados/novos), antes de apagar qualquer coisa
  if ($soAqui.Count -or $lista.Count) {
    $ramo = "backup-$maquina-$quando"
    Write-Host "   guardando no GitHub, no ramo $ramo"
    if (-not $Simular) {
      $atual = @(Git $repo 'rev-parse --abbrev-ref HEAD')[0]
      $antes = @(Git $repo 'rev-parse HEAD')[0]
      Git $repo "checkout -q -b $ramo" | Out-Null
      if ($lista.Count) {
        Git $repo 'add -A' | Out-Null
        $msg = Join-Path $env:TEMP 'estudio-backup-msg.txt'
        [IO.File]::WriteAllText($msg, "Backup automático antes de atualizar ($env:COMPUTERNAME, $quando)", (New-Object Text.UTF8Encoding $false))
        Git $repo "commit -q --no-verify -F `"$msg`"" | Out-Null
      }
      $saida = Git $repo "push -q origin $($ramo):refs/heads/$ramo"
      $falhou = $LASTEXITCODE
      # volta para o ramo de antes sem mexer nos arquivos (eles ainda vão para a Lixeira abaixo)
      Git $repo "reset -q --soft $antes" | Out-Null; Git $repo 'reset -q' | Out-Null
      Git $repo "symbolic-ref HEAD refs/heads/$atual" | Out-Null; Git $repo "branch -q -D $ramo" | Out-Null
      if ($falhou) { Write-Host "   Não consegui enviar o backup: $($saida -join ' '). Nada foi apagado." -ForegroundColor Red; exit 1 }
    }
    $resumo.Add("$($nome): backup do que só existia aqui no ramo $ramo do GitHub")
  }
  # Lixeira
  if ($lista.Count) {
    Write-Host "   para a Lixeira ($($lista.Count)):"
    $lista | Select-Object -First 25 | ForEach-Object { Write-Host "     - $_" }
    if ($lista.Count -gt 25) { Write-Host "     ... e mais $($lista.Count - 25)" }
    if (-not $Simular) { $base = (Resolve-Path $repo).Path; foreach ($x in $lista) { Lixeira (Join-Path $base $x) } }
    $resumo.Add("$($nome): $($lista.Count) arquivo(s) antigo(s) na Lixeira")
  }
  # Baixa o atualizado
  if (-not $Simular) {
    Git $repo 'checkout -q -f main' | Out-Null
    $saida = Git $repo 'reset -q --hard origin/main'
    if ($LASTEXITCODE) { Write-Host "   Falhou ao atualizar: $($saida -join ' ')" -ForegroundColor Red; exit 1 }
  }
  $ultimo = @(Git $repo 'log --oneline -1 origin/main')[0]
  Write-Host "   atualizado: $ultimo" -ForegroundColor Green
  $resumo.Add("$($nome): igual ao GitHub ($ultimo)")
}

# ---------- 2. Estrutura: atalhos de pasta (junções) que o git não guarda ----------
Passo '2. Conferindo a estrutura das pastas'
$juncoes = @(
  @('canais\porque\node_modules', 'canais\akylla\node_modules'),                # 'Por que?' (2D) usa o React do Akylla
  @('canais\tamanho\node_modules', 'canais\akylla\node_modules'),               # Tamanho usa o React do Akylla
  @('canais\suporte\node_modules', 'canais\akylla\node_modules'),               # Suporte de TI também (04/12/2026)
  @('projetos-avulsos\remotion\predio-timelapse\node_modules', 'canais\akylla\node_modules'),
  @('canais\arquivo\jogos\videos\vo-videogame\node_modules', 'canais\akylla\node_modules')  # piloto do canal de jogos (26/11/2026, arquivado)
)
foreach ($j in $juncoes) {
  if ((Test-Path $j[1]) -and -not (Test-Path $j[0]) -and (Test-Path (Split-Path $j[0] -Parent))) {
    Write-Host "   refazendo o atalho $($j[0])"
    if (-not $Simular) { cmd /c "mklink /J `"$($j[0])`" `"$($j[1])`"" | Out-Null }
  }
}
foreach ($d in 'logs', 'videos-prontos\akylla', 'videos-prontos\lumi', 'videos-prontos\tamanho', 'videos-prontos\suporte', 'videos-prontos\outros') {
  if (-not (Test-Path $d)) { Write-Host "   criando $d"; if (-not $Simular) { New-Item -ItemType Directory -Force $d | Out-Null } }
}
Write-Host '   ok'

# ---------- 3. Programas ----------
$ace = 'C:\estudio-video\acestep'
$musica = -not ((Test-Path "$ace\build\ace-synth.exe") -and (Test-Path "$ace\models\acestep-v15-turbo-Q8_0.gguf"))
Passo ("3. Programas: instalar.ps1" + $(if ($musica) { ' -Musica (o ACE-Step das músicas está faltando; baixa uns 3,4 GB)' } else { '' }))
if ($Simular) { Write-Host '   (simulação: não instalei)' }
else {
  $a = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', '.\instalar.ps1'); if ($musica) { $a += '-Musica' }
  & powershell @a
  if ($LASTEXITCODE) { $pendencias.Add('O instalar.ps1 avisou de um erro (veja acima).') }
}

# ---------- 4. Conferência ----------
Passo '4. Conferindo login do Claude e os três canais'
# (o login do Claude agora é conferido pelo -SoVerificar de cada canal, logo abaixo)
foreach ($canal in 'akylla', 'lumi', 'tamanho', 'suporte', 'porque') {
  $s = cmd /c "powershell -NoProfile -ExecutionPolicy Bypass -File canais\fazer-video.ps1 $canal -SoVerificar 2>&1"
  if ($s -match 'tudo certo') { Write-Host "   $($canal): tudo certo" }
  else { Aviso "$($canal): falta algo"; $s | Where-Object { $_ -match '^\s+- ' } | ForEach-Object { Aviso $_.Trim() }; $pendencias.Add("Canal $($canal): veja o que falta acima (Verificar estudio.bat).") }
}

# ---------- Resumo ----------
Passo 'Resumo'
$resumo | ForEach-Object { Write-Host "   - $_" }
if ($pendencias.Count) { Write-Host "`n   Falta fazer à mão:" -ForegroundColor Yellow; $pendencias | ForEach-Object { Aviso "- $_" } }
else { Write-Host "`n   Tudo pronto: pode usar os 'Fazer video ... .bat'." -ForegroundColor Green }
if ($resumo -match 'Lixeira') { Write-Host '   O que saiu está na Lixeira (e também no ramo de backup do GitHub).' }
