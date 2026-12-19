@echo off
title V MEDIA - Local Preview Server
cd /d "%~dp0"
echo Starting V MEDIA at http://127.0.0.1:8000 ...
echo Keep this window open while previewing the site. Press Ctrl+C to stop.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:8000/index.html#ticket-pocket-youtube"
python -m http.server 8000 --bind 127.0.0.1
