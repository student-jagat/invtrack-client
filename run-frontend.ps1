# ===========================================================================
# FRONTEND VITE + REACT LAUNCHER SCRIPT (INVTRACK)
# Operating System: Windows (PowerShell)
# Description: Installs npm node_modules, launches the hot-reload Vite
#              React server on port 3000, and verifies configuration.
# ===========================================================================

$ErrorActionPreference = "Stop"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "      LAUNCHING INVTRACK REACT APP        " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Verify Node.js is installed
Write-Host "[1/3] Checking Node.js installation..." -ForegroundColor Yellow
try {
    & node.exe --version > $null 2>&1
} catch {
    Write-Error "Node.js is not installed or not added to your system PATH! Please install Node.js (LTS) and try again."
}
Write-Host "[OK] Node.js is active." -ForegroundColor Green

# 2. Package installation
Write-Host "[2/3] Checking dependencies & running npm install..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing packages (react, react-dom, react-router-dom, lucide-react, vite)..." -ForegroundColor DarkGray
    & npm.cmd install
} else {
    Write-Host "node_modules folder already exists. Skipping bulk installation." -ForegroundColor DarkGray
}
Write-Host "[OK] Dependencies ready." -ForegroundColor Green

# 3. Booting Vite Dev Server
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "        FRONTEND PORT INFORMATION        " -ForegroundColor Cyan
# =========================================
Write-Host "React Gateway:  http://localhost:3000" -ForegroundColor White
Write-Host "Connected API:  http://localhost:8000" -ForegroundColor White
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[3/3] Starting Vite + React development server..." -ForegroundColor Yellow
# Run Vite directly using node on the local script path to bypass Windows Command Prompt 
# unquoted path parsing errors caused by spaces and ampersands (&) in the workspace folder name!
& node node_modules/vite/bin/vite.js
