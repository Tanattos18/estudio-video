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
echo   Posta no YouTube do Akylla na data do .txt (TikTok continua com voce).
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
set "PY=programas\voz\.venv\Scripts\python.exe"
if /i "%OP%"=="Y" "%PY%" canais\scripts\postar_youtube.py autorizar
if /i "%OP%"=="T" "%PY%" canais\scripts\postar_youtube.py enviar
if /i "%OP%"=="D" %PS% "programas\bat\agendar-agente.ps1" -Remover
echo.
pause
