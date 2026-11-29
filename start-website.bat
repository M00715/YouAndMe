@echo off
chcp 65001 >nul
cd /d "%~dp0XHBlogs"
echo ============================================
echo  Starting YouandMe website on localhost:3000
echo  Close this window to stop the server
echo ============================================
npm run dev
pause
