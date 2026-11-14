@echo off
rem Abre o Painel de Videos. Deixe esta janela aberta enquanto usa o painel.
title Painel de Videos
cd /d "%~dp0"
where node >nul 2>&1 || ( echo [ERRO] Node nao encontrado: rode instalar.ps1 & pause & exit /b 1 )
start "" "http://127.0.0.1:4173"
node "programas\painel\servidor.mjs"
pause
