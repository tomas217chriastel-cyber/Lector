@echo off
rem One-time setup for the Lector desktop app (the Multiflow way: runs from this folder).
rem Installs what it needs, builds the app, puts a Lector shortcut with its icon on the desktop and opens it.
rem Needs Node.js 20 or newer (https://nodejs.org). Run it again any time to repair or rebuild.
title Lector setup
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org and run this again. & pause & exit /b 1)
echo [1/4] Installing the app's packages...
call npm install --no-audit --no-fund || goto :fail
echo [2/4] Building Lector...
call npm run build || goto :fail
echo [3/4] Installing the desktop window (Electron)...
pushd desktop
call npm install --no-audit --no-fund || (popd & goto :fail)
rem newer npm skips install scripts, so fetch the Electron program directly when it is missing
if not exist node_modules\electron\dist\electron.exe call node node_modules\electron\install.js || (popd & goto :fail)
popd
echo [4/4] Adding the desktop shortcut...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d = [Environment]::GetFolderPath('Desktop'); $s = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d 'Lector.lnk')); $s.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'; $s.Arguments = '\"%~dp0Lector.vbs\"'; $s.WorkingDirectory = '%~dp0'; $s.IconLocation = '%~dp0desktop\icon.ico,0'; $s.Description = 'Lector'; $s.Save()"
echo.
echo Done. Lector is on your desktop. Opening it now...
start "" wscript.exe "%~dp0Lector.vbs"
timeout /t 3 >nul
exit /b 0
:fail
echo.
echo Setup stopped because of the error above.
pause
exit /b 1
