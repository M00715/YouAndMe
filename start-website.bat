@echo off
chcp 65001 >nul
cd /d "%~dp0XHBlogs"
echo ============================================
echo  Starting YouandMe website on 0.0.0.0:3000
echo  LAN access: http://<PC-IP>:3000 (phone on same Wi-Fi)
echo  Close this window to stop the server
echo ============================================
npm run dev -- -H 0.0.0.0
pause
