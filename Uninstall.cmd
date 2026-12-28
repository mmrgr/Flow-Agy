@echo off
setlocal
chcp 65001 >nul
set "DST=%USERPROFILE%\.gemini\config\plugins\flow-antigravity"
if exist "%DST%" (
  rmdir /S /Q "%DST%"
  echo Removed %DST%
) else (
  echo Not installed: %DST%
)
pause
