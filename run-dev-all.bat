@echo off
setlocal

set ROOT_DIR=D:\PROJECT\whatsapp-blast-upj

start "WB-UPJ Backend" cmd /k "cd /d %ROOT_DIR%\backend && npm.cmd run dev"
start "WB-UPJ Frontend" cmd /k "cd /d %ROOT_DIR%\frontend && npm.cmd run dev"

echo Backend and Frontend dev servers are starting in separate windows.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173

