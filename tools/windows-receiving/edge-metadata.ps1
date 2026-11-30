param([string]$EdgePath = '')
$ErrorActionPreference = 'Stop'
$paths = if ($EdgePath) {
  @($EdgePath)
} else {
  @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
  )
}
$found = @($paths | Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object { (Resolve-Path -LiteralPath $_).Path } | Select-Object -Unique)
if ($found.Count -ne 1) { throw 'Supply one exact installed Microsoft Edge path' }
$file = Get-Item -LiteralPath $found[0]
$signature = Get-AuthenticodeSignature -LiteralPath $file.FullName
if ($file.VersionInfo.ProductName -ne 'Microsoft Edge' -or $signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation') {
  throw 'Installed product/signature does not verify Microsoft Edge'
}
$versionDirectory = $null
$versionDll = $null
if ($file.VersionInfo.ProductVersion -match '^([0-9]+\.[0-9]+\.[0-9]+\.[0-9]+)') {
  $versionDirectory = Join-Path (Split-Path -Parent $file.FullName) $Matches[1]
  $dll = Join-Path $versionDirectory 'msedge.dll'
  if (Test-Path -LiteralPath $dll) {
    $versionDll = [ordered]@{ path = $dll; sha256 = (Get-FileHash -LiteralPath $dll -Algorithm SHA256).Hash.ToLowerInvariant() }
  }
}
[ordered]@{
  path = $file.FullName
  product = $file.VersionInfo.ProductName
  fileVersion = $file.VersionInfo.FileVersion
  productVersion = $file.VersionInfo.ProductVersion
  signatureStatus = [string]$signature.Status
  signer = $signature.SignerCertificate.Subject
  versionDirectoryCandidate = $versionDirectory
  versionDllCandidate = $versionDll
} | ConvertTo-Json -Compress -Depth 4
