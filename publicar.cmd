@echo off
rem Copia la web a la carpeta "publicar" y la sube a Cloudflare Pages.
cd /d "%~dp0"
call "%~dp0preparar.cmd"
npx --yes wrangler pages deploy publicar --branch main
pause
