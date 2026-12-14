$ErrorActionPreference = 'Stop'

$jdkDir = Get-ChildItem "D:\Android\jdk" -Directory | Select-Object -First 1 -ExpandProperty FullName
if (-not $jdkDir) {
  throw "Portable JDK not found in D:\Android\jdk"
}

$env:JAVA_HOME = $jdkDir
$env:ANDROID_HOME = "D:\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

$initScript = "D:\Android\gradle\init-mirrors.gradle"
$gradleArgs = @("assembleRelease", "--no-daemon")
if (Test-Path $initScript) {
  $gradleArgs += @("--init-script", $initScript)
}

Push-Location (Join-Path $PSScriptRoot "android")
try {
  & .\gradlew.bat @gradleArgs
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
} finally {
  Pop-Location
}

$apkSource = Join-Path $PSScriptRoot "android\app\build\outputs\apk\release\app-release.apk"
$apkTarget = Join-Path $PSScriptRoot "SwipeBack-Studio-android.apk"
Copy-Item -Force $apkSource $apkTarget
Write-Host "APK built successfully: $apkTarget" -ForegroundColor Green
