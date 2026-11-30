@echo off
setlocal
node "%~dp0scripts\update.mjs"
exit /b %ERRORLEVEL%
