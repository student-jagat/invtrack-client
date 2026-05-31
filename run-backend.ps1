# ===========================================================================
# BACKEND API LAUNCHER SCRIPT (INVTRACK)
# Operating System: Windows (PowerShell)
# Description: Automates Python virtual environment setup, installs fastapi,
#              uvicorn, sqlalchemy, psycopg2, and boots the local API server.
# ===========================================================================

$ErrorActionPreference = "Stop"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "       LAUNCHING INVTRACK BACKEND API     " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Verify Python installation
Write-Host "[1/5] Checking Python installation..." -ForegroundColor Yellow
try {
    & python --version > $null 2>&1
} catch {
    Write-Error "Python is not installed or not added to your system PATH! Please install Python 3.8+ and try again."
}
Write-Host "[OK] Python is active." -ForegroundColor Green

# 2. Virtual environment setup
Write-Host "[2/5] Setting up virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment 'venv'..." -ForegroundColor DarkGray
    & python -m venv venv
}
Write-Host "[OK] Virtual environment ready." -ForegroundColor Green

# 3. Activation & installation
Write-Host "[3/5] Activating virtual environment & installing pip packages..." -ForegroundColor Yellow
# Activate for the scope of this script process
$env:PATH = "$(pwd)\venv\Scripts;" + $env:PATH

Write-Host "Upgrading pip..." -ForegroundColor DarkGray
& python -m pip install --upgrade pip > $null 2>&1

Write-Host "Installing dependencies: fastapi, uvicorn, sqlalchemy, psycopg2-binary, email-validator..." -ForegroundColor DarkGray
& pip install fastapi uvicorn sqlalchemy psycopg2-binary "pydantic[email]"

Write-Host "[OK] Dependencies installed successfully!" -ForegroundColor Green

# 4. Connection Guidance
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "          API HOST INFORMATION           " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "API Gateway Base:  http://localhost:8000" -ForegroundColor White
Write-Host "Interactive Docs:  http://localhost:8000/docs" -ForegroundColor White
Write-Host "JSON Schema Spec:  http://localhost:8000/openapi.json" -ForegroundColor White
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# 5. Starting Uvicorn Server
Write-Host "[5/5] Launching Uvicorn Development Server with hot-reload..." -ForegroundColor Yellow
& uvicorn app.main:app --reload --port 8000
