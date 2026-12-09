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
:fim
echo.
pause
