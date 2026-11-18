@echo off
rem Confere se tudo esta instalado para os tres canais (nao gasta o plano).
title Verificar estudio
cd /d "%~dp0"
echo == Akylla
powershell -NoProfile -ExecutionPolicy Bypass -File "canais\fazer-video.ps1" akylla -SoVerificar
echo.
echo == Lumi
powershell -NoProfile -ExecutionPolicy Bypass -File "canais\fazer-video.ps1" lumi -SoVerificar
echo.
echo == Tamanho de Tudo
powershell -NoProfile -ExecutionPolicy Bypass -File "canais\fazer-video.ps1" tamanho -SoVerificar
echo.
pause
