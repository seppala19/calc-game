# Sets the version for a release, in version.js and in the ?v= links of the pages.
#   powershell -ExecutionPolicy Bypass -File .\bump-version.ps1 1.2.1
param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^\d+\.\d+\.\d+$')]
  [string]$Version
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)

foreach ($name in 'version.js', 'index.html', 'review.html', 'privacy.html') {
  $path = Join-Path $PSScriptRoot $name
  $text = [IO.File]::ReadAllText($path, $utf8)
  if ($name -eq 'version.js') {
    $text = $text -replace "APP_VERSION = '[^']*'", "APP_VERSION = '$Version'"
  } else {
    $text = $text -replace '\?v=\d+\.\d+\.\d+', "?v=$Version"
  }
  [IO.File]::WriteAllText($path, $text, $utf8)
}
Write-Output "Version set to $Version. Publish all the changed files together."
