$ErrorActionPreference = "Stop"

Write-Host "Starting Veritas AI Services..." -ForegroundColor Cyan

# List to keep track of running processes
$global:processes = @()

# Define a function to start a process and prefix its output
function Start-Service {
    param(
        [string]$Name,
        [string]$Command,
        [ConsoleColor]$Color
    )
    
    $processInfo = New-Object System.Diagnostics.ProcessStartInfo
    $processInfo.FileName = "cmd.exe"
    $processInfo.Arguments = "/c $Command"
    $processInfo.RedirectStandardOutput = $true
    $processInfo.RedirectStandardError = $true
    $processInfo.UseShellExecute = $false
    $processInfo.CreateNoWindow = $true
    
    # Add env variable for backend if needed
    if ($Name -eq "backend") {
        # $processInfo.EnvironmentVariables["TF_USE_LEGACY_KERAS"] = "1"
    }

    $process = New-Object System.Diagnostics.Process
    $process.StartInfo = $processInfo

    # Event handlers for output with prefix
    $outEvent = Register-ObjectEvent -InputObject $process -EventName OutputDataReceived -Action {
        $line = $Event.SourceEventArgs.Data
        if (![string]::IsNullOrWhiteSpace($line)) {
            # Use host to write colored prefix, then the line
            Write-Host "[$args[0]] " -NoNewline -ForegroundColor $args[1]
            Write-Host $line
        }
    } -MessageData @($Name, $Color)
    
    $errEvent = Register-ObjectEvent -InputObject $process -EventName ErrorDataReceived -Action {
        $line = $Event.SourceEventArgs.Data
        if (![string]::IsNullOrWhiteSpace($line)) {
            Write-Host "[$args[0]] " -NoNewline -ForegroundColor $args[1]
            Write-Host $line
        }
    } -MessageData @($Name, $Color)

    $process.Start() | Out-Null
    $process.BeginOutputReadLine()
    $process.BeginErrorReadLine()

    $global:processes += $process
}

# Start backend (Note: Windows uses \Scripts\ instead of /bin/ for venv)
$backendCmd = "call backend\venv\Scripts\activate.bat && python backend\server.py"
Start-Service -Name "backend" -Command $backendCmd -Color Blue

# Start frontend
$frontendCmd = "npx pnpm run dev"
Start-Service -Name "frontend" -Command $frontendCmd -Color Green

Write-Host "Services are running. Press Ctrl+C to stop." -ForegroundColor Cyan

# Wait infinitely until user presses Ctrl+C
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host "`nStopping all services..." -ForegroundColor Yellow
    foreach ($p in $global:processes) {
        if (!$p.HasExited) {
            # Kill process tree gracefully
            taskkill /F /T /PID $p.Id *>$null
        }
    }
}
