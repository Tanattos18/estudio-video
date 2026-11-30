@echo off
rem Motor comum dos atalhos "Fazer video ...". Uso: produzir.bat akylla ou lumi
rem Fica em programas\bat; os atalhos da raiz so chamam este arquivo com o nome do canal.
setlocal EnableExtensions
set "CANAL=%~1"
set "NOME=%~2"
cd /d "%~dp0..\.."
title Fazer video %NOME%
set "PS1=%CD%\canais\fazer-video.ps1"
if /i "%CANAL%"=="cortes" goto :cortes
if not exist "%PS1%" (
  echo.
  echo  [ERRO] Nao achei canais\fazer-video.ps1.
  echo  A pasta canais\ precisa existir. Rode instalar.ps1 de novo ou baixe o projeto pelo git.
  goto :fim
)
where powershell >nul 2>&1 || ( echo  [ERRO] PowerShell nao encontrado. & goto :fim )
echo ============================================================
echo   FAZER VIDEO %NOME%  (um por vez, nada e publicado)
echo   Videos e .txt de postagem: videos-prontos\%CANAL%\
echo   Se o limite do plano acabar, ele espera e continua sozinho.
echo   Pode fechar a janela: na proxima vez ele retoma de onde parou.
echo ============================================================
echo.
echo   1 a 10 = quantos videos fazer agora
echo   V      = so ver qual seria o proximo video (nao gasta o plano)
echo   C      = so conferir se os programas estao instalados
echo.
set "QTD="
set /p "QTD=Escolha (Enter = 1): "
if "%QTD%"=="" set "QTD=1"
if /i "%QTD%"=="V" ( powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" %CANAL% -SoDecidir & goto :fim )
if /i "%QTD%"=="C" ( powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" %CANAL% -SoVerificar & goto :fim )
set /a N=%QTD% 2>nul
if "%N%"=="" set N=0
if %N% LSS 1 ( echo  [ERRO] Digite um numero de 1 a 10, V ou C. & goto :fim )
if %N% GTR 10 ( echo  [ERRO] No maximo 10 por vez. & goto :fim )
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" %CANAL% -Quantidade %N%
set "RC=%ERRORLEVEL%"
echo.
if "%RC%"=="0" echo  Terminou. A pasta videos-prontos\%CANAL% foi aberta.
if "%RC%"=="1" echo  Parou sem terminar o video. O motivo esta acima e no log da pasta logs\.
if "%RC%"=="2" echo  Falta instalar algo (lista acima). Rode instalar.ps1 e tente de novo.
if "%RC%"=="3" echo  Ja tem outra janela produzindo este canal. Espere ela acabar.
if "%RC%"=="4" echo  Nada para fazer agora (motivo acima: fila vazia ou limite do teste atingido).
goto :fim

:cortes
echo  Canal de cortes (DKS GAMES) encerrado pelo usuario em 30/11/2026: nada e cortado nem postado.
goto :fim
rem Cortes de lives: motor em Python (canais\cortes\fazer_cortes.py) com o Python do clipper
set "PY=%USERPROFILE%\clipper-gta6\ambiente\Scripts\python.exe"
set "MOTOR=%CD%\canais\cortes\fazer_cortes.py"
if not exist "%MOTOR%" ( echo  [ERRO] Nao achei canais\cortes\fazer_cortes.py. Atualize o git dos canais. & goto :fim )
if not exist "%PY%" (
  echo  [ERRO] O clipper nao esta instalado. Rode no PowerShell, nesta pasta:
  echo    powershell -ExecutionPolicy Bypass -File .claude\skills\clipper-gta6\instalar.ps1
  goto :fim
)
set "PYTHONUTF8=1"
chcp 65001 >nul
echo ============================================================
echo   FAZER CORTES  (lives de games em PT-BR, nada e publicado)
echo   Pega a maior live do dia (GTA 6 primeiro), escuta inteira e
echo   corta TODOS os bons momentos dela em videos-prontos\cortes\
echo   Uma live longa leva horas. Pode fechar: na proxima vez ele retoma.
echo ============================================================
"%PY%" "%MOTOR%"
set "RC=%ERRORLEVEL%"
echo.
if "%RC%"=="0" echo  Terminou. A pasta videos-prontos\cortes foi aberta e os cortes estao na fila de postagem.
if "%RC%"=="1" echo  Parou sem terminar. O motivo esta acima e no log da pasta logs\. Rode de novo: ele retoma.
if "%RC%"=="2" echo  Falta instalar algo (lista acima).
if "%RC%"=="3" echo  Ja tem outra janela fazendo cortes. Espere ela acabar.
if "%RC%"=="4" echo  Nenhuma live nova em PT-BR passou nas politicas agora. Tente mais tarde.
:fim
echo.
pause
