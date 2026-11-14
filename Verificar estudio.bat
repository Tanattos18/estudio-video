@echo off
rem Confere se tudo esta instalado para os dois canais (nao gasta o plano).
title Verificar estudio
cd /d "%~dp0"
echo == Akylla
powershell -NoProfile -ExecutionPolicy Bypass -File "canais\fazer-video.ps1" akylla -SoVerificar
echo.
echo == Lumi
powershell -NoProfile -ExecutionPolicy Bypass -File "canais\fazer-video.ps1" lumi -SoVerificar
echo.
pause
