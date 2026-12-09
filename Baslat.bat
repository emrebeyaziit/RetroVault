@echo off
setlocal
set "RV_LAUNCHER=%~f0"
powershell.exe -NoLogo -NoProfile -Command "$s=[IO.File]::ReadAllText($env:RV_LAUNCHER); & ([scriptblock]::Create(($s -split '(?m)^:POWERSHELL\r?$',2)[1]))"
if errorlevel 1 pause
exit /b
:POWERSHELL
$ErrorActionPreference = 'Stop'
function Test-Port([int]$Port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $task = $client.ConnectAsync('localhost', $Port)
        return ($task.Wait(500) -and $client.Connected)
    } catch { return $false } finally { $client.Dispose() }
}
function Wait-Port([int]$Port, [string]$Name) {
    $until = (Get-Date).AddMinutes(3)
    while ((Get-Date) -lt $until) {
        if (Test-Port $Port) { return }
        Start-Sleep -Seconds 1
    }
    throw "$Name baslamadi. Acilan terminaldeki hata mesajini kontrol edin."
}
try {
    $root = Split-Path -Parent $env:RV_LAUNCHER
    $backend = Join-Path $root 'SourceCode\backend'
    $frontend = Join-Path $root 'SourceCode\frontend'
    $pgBin = 'C:\Program Files\PostgreSQL\18\bin'
    $pgCtl = Join-Path $pgBin 'pg_ctl.exe'
    $pgReady = Join-Path $pgBin 'pg_isready.exe'
    $pgData = Join-Path $env:LOCALAPPDATA 'RetroVaultPG18Data'
    $secretDir = Join-Path $env:LOCALAPPDATA 'RetroVaultLauncher'
    $secretFile = Join-Path $secretDir 'db-password.dat'
    if (!(Test-Path (Join-Path $backend 'mvnw.cmd')) -or !(Test-Path (Join-Path $frontend 'package.json'))) {
        throw 'Baslat.bat dosyasini SourceCode klasorunun yanina, RetroVault ana klasorune koyun.'
    }
    if (!(Test-Path $pgCtl) -or !(Test-Path $pgReady) -or !(Test-Path (Join-Path $pgData 'PG_VERSION'))) {
        throw 'PostgreSQL 18 veya RetroVaultPG18Data bulunamadi. Mevcut kurulum yolunu kontrol edin.'
    }
    Write-Host '[1/3] PostgreSQL kontrol ediliyor...'
    & $pgCtl -D $pgData status
    if ($LASTEXITCODE -ne 0) {
        if (Test-Port 5432) { throw '5432 portu baska bir sunucu tarafindan kullaniliyor olabilir.' }
        & $pgCtl -D $pgData -l (Join-Path $pgData 'server.log') -w start
        if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL baslatilamadi. server.log dosyasini kontrol edin.' }
    }
    & $pgReady -h localhost -p 5432
    if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL baglanti kabul etmiyor.' }
    Write-Host '[2/3] Backend kontrol ediliyor...'
    if (!(Test-Port 8080)) {
        $newSecret = !(Test-Path $secretFile)
        if ($newSecret) {
            $secure = Read-Host 'PostgreSQL sifreni gir (yalnizca ilk kullanimda)' -AsSecureString
            if ($secure.Length -eq 0) { throw 'Sifre bos olamaz.' }
        } else {
            $secure = (Get-Content -LiteralPath $secretFile -Raw).Trim() | ConvertTo-SecureString
        }
        $oldPassword = $env:DB_PASSWORD
        try {
            $env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password
            Start-Process -FilePath $env:ComSpec -WorkingDirectory $backend -ArgumentList '/d /k call mvnw.cmd spring-boot:run'
        } finally {
            if ($null -eq $oldPassword) { Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue }
            else { $env:DB_PASSWORD = $oldPassword }
        }
        Wait-Port 8080 'Backend'
        if ($newSecret) {
            New-Item -ItemType Directory -Force -Path $secretDir | Out-Null
            $secure | ConvertFrom-SecureString | Set-Content -LiteralPath $secretFile -Encoding ASCII
        }
    } else { Write-Host '8080 portu acik; ikinci backend baslatilmadi.' }
    Write-Host '[3/3] Frontend kontrol ediliyor...'
    if (!(Test-Port 5173)) {
        Start-Process -FilePath $env:ComSpec -WorkingDirectory $frontend -ArgumentList '/d /k npm run dev'
        Wait-Port 5173 'Frontend'
    } else { Write-Host '5173 portu acik; ikinci frontend baslatilmadi.' }
    Start-Process 'http://localhost:5173'
    Write-Host 'RetroVault adresi tarayicida acildi.'
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
