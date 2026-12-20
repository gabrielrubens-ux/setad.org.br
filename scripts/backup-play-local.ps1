#requires -Version 5.1
<#
.SYNOPSIS
  Cria um .7z criptografado na pasta Downloads com backup local da Play (keystore e opcionalmente JSON da conta de serviço).

.DESCRIPTION
  - Não grava senha no disco nem no repositório.
  - Não envia nada para nuvem; após gerar, envie o .7z manualmente ao Google Drive (ou outro).
  - Não inclui android/keystore.properties (contém senhas em texto).

.EXAMPLE
  .\scripts\backup-play-local.ps1
  .\scripts\backup-play-local.ps1 -IncluirJsonContaServico
#>
param(
  [switch] $IncluirJsonContaServico
)

$ErrorActionPreference = "Stop"

function Obter-PastaDownloads {
  $reg = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders"
  $p = (Get-ItemProperty -Path $reg -Name "{374DE290-123F-4565-9164-39C4925E467B}" -ErrorAction SilentlyContinue)."{374DE290-123F-4565-9164-39C4925E467B}"
  if ($p) {
    return [Environment]::ExpandEnvironmentVariables($p)
  }
  return Join-Path $env:USERPROFILE "Downloads"
}

function Obter-Caminho7z {
  $cmd = Get-Command 7z.exe -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $candidatos = @(
    "${env:ProgramFiles}\7-Zip\7z.exe",
    "${env:ProgramFiles(x86)}\7-Zip\7z.exe"
  )
  foreach ($c in $candidatos) {
    if (Test-Path -LiteralPath $c) { return $c }
  }
  throw "7-Zip não encontrado. Instale: https://www.7-zip.org/ ou: winget install 7zip.7zip"
}

function Ler-SenhaConfirmada {
  $s1 = Read-Host "Senha do arquivo .7z (não fica salva no PC)" -AsSecureString
  $s2 = Read-Host "Repita a senha" -AsSecureString
  $b1 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s1)
  $b2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s2)
  try {
    $p1 = [Runtime.InteropServices.Marshal]::PtrToStringAuto($b1)
    $p2 = [Runtime.InteropServices.Marshal]::PtrToStringAuto($b2)
    if ($p1 -ne $p2) { throw "As senhas não coincidem." }
    if ([string]::IsNullOrWhiteSpace($p1)) { throw "Senha vazia não permitida." }
    return $p1
  }
  finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b1)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b2)
  }
}

function Resolver-Keystore {
  param([string] $RaizRepo)
  $props = Join-Path $RaizRepo "android\keystore.properties"
  $padrao = Join-Path $RaizRepo "setad-upload.jks"
  if (-not (Test-Path -LiteralPath $props)) {
    if (Test-Path -LiteralPath $padrao) { return (Resolve-Path -LiteralPath $padrao).Path }
    throw "Keystore não encontrado. Esperado: $padrao (ou android/keystore.properties com storeFile)."
  }
  $linhas = Get-Content -LiteralPath $props -Encoding UTF8
  $storeFile = $null
  $alias = $null
  foreach ($ln in $linhas) {
    if ($ln -match '^\s*storeFile\s*=\s*(.+)\s*$') { $storeFile = $Matches[1].Trim() }
    if ($ln -match '^\s*keyAlias\s*=\s*(.+)\s*$') { $alias = $Matches[1].Trim() }
  }
  if (-not $storeFile) {
    if (Test-Path -LiteralPath $padrao) { return (Resolve-Path -LiteralPath $padrao).Path }
    throw "storeFile ausente em android/keystore.properties e $padrao não existe."
  }
  $androidDir = Join-Path $RaizRepo "android"
  $caminho = Join-Path $androidDir $storeFile
  if (-not (Test-Path -LiteralPath $caminho)) {
    $caminho = Join-Path $RaizRepo $storeFile
  }
  if (-not (Test-Path -LiteralPath $caminho)) {
    throw "Keystore não encontrado em: $caminho"
  }
  return @{
    Caminho = (Resolve-Path -LiteralPath $caminho).Path
    Alias = $alias
  }
}

$raiz = Split-Path -Parent $PSScriptRoot
$downloads = Obter-PastaDownloads
if (-not (Test-Path -LiteralPath $downloads)) {
  New-Item -ItemType Directory -Path $downloads -Force | Out-Null
}

$ks = Resolver-Keystore -RaizRepo $raiz
$ksPath = if ($ks -is [hashtable]) { $ks.Caminho } else { $ks }
$keyAlias = if ($ks -is [hashtable]) { $ks.Alias } else { "(ver keystore.properties / cofre)" }

$jsonPath = Join-Path $raiz "secrets\play-service-account.json"
$arquivos = @(@{ Origem = $ksPath; Nome = "setad-upload.jks" })
if ($IncluirJsonContaServico) {
  if (-not (Test-Path -LiteralPath $jsonPath)) {
    Write-Warning "secrets/play-service-account.json não encontrado; backup só com keystore."
  }
  else {
    $arquivos += @{ Origem = $jsonPath; Nome = "play-service-account.json" }
  }
}

$data = Get-Date -Format "yyyy-MM-dd"
$nomeZip = "setad-play-backup-$data.7z"
$saida = Join-Path $downloads $nomeZip
if (Test-Path -LiteralPath $saida) {
  $i = 1
  do {
    $saida = Join-Path $downloads ("setad-play-backup-$data-" + $i + ".7z")
    $i++
  } while (Test-Path -LiteralPath $saida)
}

$temp = Join-Path ([System.IO.Path]::GetTempPath()) ("setad-play-backup-" + [guid]::NewGuid().ToString("n"))
New-Item -ItemType Directory -Path $temp -Force | Out-Null

try {
  foreach ($a in $arquivos) {
    Copy-Item -LiteralPath $a.Origem -Destination (Join-Path $temp $a.Nome) -Force
  }

  $leia = @(
    "Backup SETAD — Google Play (gerado em $(Get-Date -Format 'yyyy-MM-dd HH:mm'))"
    ""
    "Conteúdo: keystore de upload (.jks) e, se incluído, JSON da conta de serviço da API."
    "Pacote Android: org.setad.seminario"
    "Alias sugerido (confira no cofre): $keyAlias"
    ""
    "NÃO estão neste arquivo (guarde no cofre de senhas):"
    "  - storePassword / keyPassword do keystore"
    "  - android/keystore.properties"
    ""
    "Após extrair, coloque o .jks de volta na raiz do projeto (ou caminho do storeFile)."
    "JSON da conta de serviço: secrets/play-service-account.json (não commitar)."
  ) -join "`r`n"
  Set-Content -LiteralPath (Join-Path $temp "LEIAME-backup.txt") -Value $leia -Encoding UTF8

  $senha = Ler-SenhaConfirmada
  $exe7z = Obter-Caminho7z

  Write-Host "Gerando $saida ..."
  & $exe7z a -t7z -mhe=on -p$senha $saida "$temp\*" | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "7-Zip retornou código $LASTEXITCODE." }

  Write-Host ""
  Write-Host "Backup criado:" -ForegroundColor Green
  Write-Host "  $saida"
  Write-Host ""
  Write-Host "Próximo passo: envie este .7z ao Google Drive (ou outra nuvem). A senha fica só no seu cofre."
}
finally {
  if (Test-Path -LiteralPath $temp) {
    Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
  }
}