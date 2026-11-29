@echo off
rem The etude command that comes with the desktop app: the app's own engine, run by Papertail.exe in Node mode.
setlocal
set ELECTRON_RUN_AS_NODE=1
set PAPERTAIL_PROFILE=stable
set PAPERTAIL_CLI_NAME=etude
"%~dp0..\..\..\..\Papertail.exe" "%~dp0..\..\bin\etude.js" %*
