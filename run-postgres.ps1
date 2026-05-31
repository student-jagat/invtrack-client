# ===========================================================================
# POSTGRESQL DOCKER ORCHESTRATION SCRIPT (INVTRACK)
# Operating System: Windows (PowerShell)
# Description: Starts a local PostgreSQL 15 container, verifies its state,
#              and outputs connection details for DBeaver or Postbird.
# ===========================================================================

$ErrorActionPreference = "Stop"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "    STARTING INVTRACK POSTGRESQL CONTAINER" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Verify Docker is running
Write-Host "[1/4] Checking Docker status..." -ForegroundColor Yellow
try {
    & docker info > $null 2>&1
} catch {
    Write-Error "Docker Desktop is either not running or not installed! Please start Docker and try again."
}
Write-Host "[OK] Docker is active." -ForegroundColor Green

# 2. Cleanup old container instances if present
Write-Host "[2/4] Cleaning up existing 'invtrack-db' containers..." -ForegroundColor Yellow
$oldContainer = & docker ps -a --filter "name=invtrack-db" --format "{{.ID}}"
if ($oldContainer) {
    Write-Host "Removing previous container instance ($oldContainer)..." -ForegroundColor DarkGray
    & docker stop invtrack-db > $null 2>&1
    & docker rm invtrack-db > $null 2>&1
}
Write-Host "[OK] Cleanup completed." -ForegroundColor Green

# 3. Pull and run postgres:15-alpine
Write-Host "[3/4] Launching PostgreSQL container..." -ForegroundColor Yellow
$containerId = & docker run --name invtrack-db -e POSTGRES_DB=invtrack -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=adminpassword -p 5432:5432 -d postgres:15-alpine

Write-Host "[OK] Container launched successfully!" -ForegroundColor Green
Write-Host "ID: $containerId" -ForegroundColor DarkGray

# 4. Connection Guidance
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "          CONNECTION PROTOCOLS           " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Host:            localhost" -ForegroundColor White
Write-Host "Port:            5432" -ForegroundColor White
Write-Host "Database Name:   invtrack" -ForegroundColor White
Write-Host "Username:        postgres" -ForegroundColor White
Write-Host "Password:        adminpassword" -ForegroundColor White
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To initialize your schema and seed data manually:" -ForegroundColor Yellow
Write-Host "1. Open DBeaver or Postbird." -ForegroundColor DarkGray
Write-Host "2. Create a new PostgreSQL connection with the credentials above." -ForegroundColor DarkGray
Write-Host "3. Open and execute the statements inside 'database/schema.sql' to create tables." -ForegroundColor DarkGray
Write-Host "4. Open and execute 'database/seed.sql' to insert mockup catalog items." -ForegroundColor DarkGray
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
