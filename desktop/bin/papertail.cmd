@echo off
rem The papertail command that comes with the desktop app.
setlocal
set ELECTRON_RUN_AS_NODE=1
set PAPERTAIL_PROFILE=stable
set PAPERTAIL_CLI_NAME=papertail
"%~dp0..\..\..\..\Papertail.exe" "%~dp0..\..\bin\etude.js" %*
