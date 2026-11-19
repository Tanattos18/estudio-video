@echo off
rem Sobe para o YouTube, ja agendados, os Shorts dos proximos 7 dias da fila (canal DKS GAMES).
rem O YouTube publica sozinho as 12h e 19h. Logica: .claude\skills\postar-shorts\scripts\postar.py
setlocal EnableExtensions
cd /d "%~dp0"
title Postar shorts
set "PY=%USERPROFILE%\clipper-gta6\ambiente\Scripts\python.exe"
set "POSTAR=%CD%\.claude\skills\postar-shorts\scripts\postar.py"
if not exist "%PY%" (
  echo  [ERRO] O clipper nao esta instalado. Rode no PowerShell, nesta pasta:
  echo    powershell -ExecutionPolicy Bypass -File .claude\skills\clipper-gta6\instalar.ps1
  goto :fim
)
set "PYTHONUTF8=1"
chcp 65001 >nul
echo ============================================================
echo   POSTAR SHORTS  (canal DKS GAMES)
echo   Envia os Shorts dos proximos 7 dias, ja agendados: o YouTube
echo   publica sozinho as 12h e 19h. Nunca envia o mesmo corte 2 vezes.
echo   Na primeira vez abre o navegador para autorizar o canal.
echo ============================================================
git pull --ff-only -q >nul 2>&1 || echo  Aviso: nao deu para atualizar o git do estudio; sigo com o que esta aqui.
"%PY%" "%POSTAR%" enviar --real
:fim
echo.
pause
