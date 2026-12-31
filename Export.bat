@echo off
cd /d "%~dp0"
set "exe=py -3"
py -3 -V >nul 2>&1 || set "exe=python"
%exe% -B tools/main.py --export
pause
