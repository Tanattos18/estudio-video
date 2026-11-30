@echo off
rem Agente diario: produz sozinho os videos do dia (Akylla, Tamanho, Lumi), um por vez, e deixa um relatorio em logs\.
rem Logica: programas\bat\agente.ps1 e agendar-agente.ps1. O plano fica em canais\producao\config.json (campo "agente").
setlocal EnableExtensions
cd /d "%~dp0"
title Agente diario do estudio
chcp 65001 >nul
echo ============================================================
echo   AGENTE DIARIO  (Akylla, Tamanho de Tudo e Lumi)
echo   Faz os videos do dia um por vez e deixa um relatorio.
echo   Nada e publicado: voce posta pelo .txt ao lado de cada MP4.
echo ============================================================
echo.
echo   A = agendar para rodar sozinho todo dia (hora no config.json)
echo   R = rodar o plano de hoje agora
echo   V = ver o que ele faria hoje (nao gasta o plano)
echo   S = status (proxima vez e ultimo relatorio)
echo   D = desligar o agendamento
echo.
set "OP="
set /p "OP=Escolha: "
set "PS=powershell -NoProfile -ExecutionPolicy Bypass -File"
if /i "%OP%"=="A" %PS% "programas\bat\agendar-agente.ps1"
if /i "%OP%"=="R" %PS% "programas\bat\agente.ps1"
if /i "%OP%"=="V" %PS% "programas\bat\agente.ps1" -Simular
if /i "%OP%"=="S" %PS% "programas\bat\agendar-agente.ps1" -Status
if /i "%OP%"=="D" %PS% "programas\bat\agendar-agente.ps1" -Remover
echo.
pause
