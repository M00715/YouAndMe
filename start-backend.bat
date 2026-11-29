@echo off
rem YouandMe backend launcher - double click to start
rem DB_PASSWORD / JWT_SECRET are persisted as user-level environment variables
cd /d %~dp0couple-server
if "%DB_PASSWORD%"=="" (
    echo [!] DB_PASSWORD not found, please set it first:
    set /p DBPASS=Enter MySQL root password:
    set DB_PASSWORD=%DBPASS%
)
echo Starting couple-server on http://localhost:8080 ...
java -jar target\couple-server-0.1.0.jar
pause
