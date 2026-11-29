@echo off
rem YouandMe backend launcher - double click to start
rem You will be asked for the MySQL root password (DB_PASSWORD)
cd /d %~dp0couple-server
set /p DBPASS=Enter MySQL root password (DB_PASSWORD):
if "%JWT_SECRET%"=="" set JWT_SECRET=amgy-zhea-youandme-2026-jwt-secret-key-change-in-prod-8848
if "%DB_USER%"=="" set DB_USER=root
echo Starting couple-server on http://localhost:8080 ...
java -jar target\couple-server-0.1.0.jar
pause
