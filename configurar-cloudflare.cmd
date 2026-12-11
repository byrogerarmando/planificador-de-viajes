@echo off
rem Configura Cloudflare (base de datos + fotos) y publica. Solo la primera vez.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0configurar-cloudflare.ps1"
