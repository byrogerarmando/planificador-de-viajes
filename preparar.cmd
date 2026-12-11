@echo off
rem Copia los archivos de la web (raíz del proyecto) a la carpeta "publicar".
rem _worker.js y _headers viven solo en "publicar".
cd /d "%~dp0"
for %%f in (index.html app.js styles.css data.js sw.js icon.svg manifest.webmanifest) do copy /y "%%f" "publicar\%%f" >nul
robocopy assets publicar\assets /mir /njh /njs /nfl /ndl >nul
exit /b 0
