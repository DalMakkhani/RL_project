# Quick setup script for pre-trained models
# Run this if you already have trained model files

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Pre-trained Model Setup Script" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Create saved_models directory
$savedModelsDir = "backend\saved_models"
if (!(Test-Path $savedModelsDir)) {
    Write-Host "[SETUP] Creating saved_models directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $savedModelsDir -Force | Out-Null
    Write-Host "[OK] Directory created" -ForegroundColor Green
} else {
    Write-Host "[OK] saved_models directory exists" -ForegroundColor Green
}

Write-Host ""

# Check for cql_model.pt
if (Test-Path "$savedModelsDir\cql_model.pt") {
    Write-Host "[OK] cql_model.pt found!" -ForegroundColor Green
} else {
    Write-Host "[WARNING] cql_model.pt not found!" -ForegroundColor Yellow
    Write-Host "Please copy your cql_model.pt file to: $savedModelsDir" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "If you have the file in current directory, run:" -ForegroundColor Cyan
    Write-Host "  copy cql_model.pt $savedModelsDir\" -ForegroundColor White
    Write-Host ""
}

# Check for action files
$actionFiles = @(
    "actions.npy",
    "action2id.npy", 
    "clarifying_questions.npy",
    "final_categories.npy"
)

$missingFiles = @()
foreach ($file in $actionFiles) {
    if (Test-Path "$savedModelsDir\$file") {
        Write-Host "[OK] $file found" -ForegroundColor Green
    } else {
        Write-Host "[WARNING] $file not found" -ForegroundColor Yellow
        $missingFiles += $file
    }
}

Write-Host ""

if ($missingFiles.Count -gt 0) {
    Write-Host "================================================" -ForegroundColor Yellow
    Write-Host "Missing Action Files" -ForegroundColor Yellow
    Write-Host "================================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To generate missing files, run these steps in the notebook:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Open optimzed.ipynb" -ForegroundColor White
    Write-Host "2. Run Cell 1 (Load data)" -ForegroundColor White
    Write-Host "3. Run Cell 3 (Enumerate actions)" -ForegroundColor White
    Write-Host "4. Run this in a new cell:" -ForegroundColor White
    Write-Host ""
    Write-Host "import numpy as np" -ForegroundColor Gray
    Write-Host "import os" -ForegroundColor Gray
    Write-Host "os.makedirs('backend/saved_models', exist_ok=True)" -ForegroundColor Gray
    Write-Host "np.save('backend/saved_models/actions.npy', np.array(action_list, dtype=object))" -ForegroundColor Gray
    Write-Host "np.save('backend/saved_models/action2id.npy', action2id)" -ForegroundColor Gray
    Write-Host "np.save('backend/saved_models/clarifying_questions.npy', np.array(clarifying_questions, dtype=object))" -ForegroundColor Gray
    Write-Host "np.save('backend/saved_models/final_categories.npy', np.array(final_categories, dtype=object))" -ForegroundColor Gray
    Write-Host ""
    Write-Host "This takes only 2-3 minutes!" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "All Files Present!" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "You're ready to start the application:" -ForegroundColor Cyan
    Write-Host "  start.bat" -ForegroundColor White
    Write-Host ""
}

Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
