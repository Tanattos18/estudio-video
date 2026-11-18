@echo off
rem Deixa esta pasta igual ao GitHub: commits locais vao para um ramo de backup, o antigo vai para a Lixeira,
rem baixa o atualizado (codigo, .bat, filas) e roda o instalar.ps1. MP4 prontos, node_modules e .venv ficam.
title Atualizar estudio
cd /d "%~dp0"
git fetch -q origin
git checkout -q origin/main -- programas/bat/atualizar-pasta.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File "programas\bat\atualizar-pasta.ps1"
echo.
pause
