@echo off
echo Verifying Azure CLI Installation...
echo.

REM Check if Azure CLI is installed
az --version
if %errorlevel% neq 0 (
    echo ERROR: Azure CLI is not installed or not in PATH
    echo Please install Azure CLI and restart terminal
    pause
    exit /b 1
)

echo.
echo Azure CLI is installed successfully!
echo.
echo Now run: az login
echo Then: az account show
echo.
pause

