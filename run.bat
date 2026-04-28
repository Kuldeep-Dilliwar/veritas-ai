@echo off
:: This batch file simply launches the run.ps1 PowerShell script 
:: so you can double click it or run it easily from the command prompt.

powershell -ExecutionPolicy Bypass -NoProfile -File "%~dp0run.ps1"
