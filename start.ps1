# SmartScan - Windows Startup Script
# Double-click this file to start both backend and frontend

Write-Host "🏥 SmartScan - Starting Application..." -ForegroundColor Cyan
Write-Host ""

# Start Backend
Write-Host "📊 Starting Backend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; if (Test-Path 'venv\Scripts\Activate.ps1') { .\venv\Scripts\Activate.ps1 } else { Write-Host 'Creating virtual environment...' -ForegroundColor Yellow; python -m venv venv; .\venv\Scripts\Activate.ps1; pip install -r requirements.txt }; python app.py"

# Wait a bit for backend to start
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "💻 Starting Frontend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; if (!(Test-Path 'node_modules')) { Write-Host 'Installing dependencies...' -ForegroundColor Yellow; npm install }; npm run dev"

Write-Host ""
Write-Host "✅ SmartScan is starting!" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Login credentials:" -ForegroundColor Yellow
Write-Host "  Username: doctor1" -ForegroundColor White
Write-Host "  Password: pass123" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to open browser..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Open browser
Start-Process "http://localhost:3000"

Write-Host "Browser opened! Happy analyzing! 🎉" -ForegroundColor Green
