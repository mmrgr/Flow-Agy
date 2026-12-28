@echo off
setlocal
chcp 65001 >nul
set "SRC=%~dp0"
set "DST=%USERPROFILE%\.gemini\config\plugins\flow-antigravity"
if not exist "%DST%" mkdir "%DST%"
copy /Y "%SRC%plugin.json" "%DST%\" >nul
copy /Y "%SRC%mcp_config.json" "%DST%\" >nul
copy /Y "%SRC%hooks.json" "%DST%\" >nul
xcopy /E /I /Y "%SRC%dist" "%DST%\dist" >nul
xcopy /E /I /Y "%SRC%assets" "%DST%\assets" >nul
xcopy /E /I /Y "%SRC%skills" "%DST%\skills" >nul
echo Installed flow-antigravity to %DST%
echo Open the right side pane (+) -^> Flow, or restart Antigravity if it does not appear yet.
pause
