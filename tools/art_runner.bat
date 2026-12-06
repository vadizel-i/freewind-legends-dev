@echo off
rem Art Runner - art queue for ChatGPT. Needs Chrome or Edge.
cd /d "%~dp0.."
start "Art Runner server" /min python tools\serve.py 8082
timeout /t 2 /nobreak >nul
start "" http://localhost:8082/tools/art_runner/
