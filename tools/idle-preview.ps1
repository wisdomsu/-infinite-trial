# Package only the assets drawn by the HD battle renderer.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$web = Join-Path $root 'web'
$page = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'idle-preview.html') -Raw -Encoding UTF8
function Get-PreviewPng($file) {
  'data:image/png;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($file))
}
$frames = foreach ($id in 'worker','punk','otaku','zombie_guard') {
  $dir = Join-Path $web "art/hd/$id"
  $file = switch ($id) {
    'otaku' { 'parts.png' }
    'punk' { 'actions.png' }
    default { 'portrait.png' }
  }
  @{
    image = Get-PreviewPng (Join-Path $dir $file)
    portrait = if ($id -eq "otaku") { Get-PreviewPng (Join-Path $dir "portrait.png") }
    clips = Get-Content -Raw (Join-Path $dir 'frames.json') | ConvertFrom-Json
    slap = if ($id -eq 'punk') { Get-PreviewPng (Join-Path $dir 'slap.png') }
  }
}
$page = $page.Replace('/*frames*/',($frames | ConvertTo-Json -Depth 5 -Compress))
foreach ($name in 'idle','worker','rig','gamer','guard') {
  $page = $page.Replace("/*$name*/",(Get-Content (Join-Path $web "$name.js") -Raw -Encoding UTF8))
}
$renderer = Get-Content (Join-Path $web 'sprites.js') -Raw -Encoding UTF8
$page = $page.Replace('/*render*/',$renderer.Substring($renderer.IndexOf('function spriteFrame(')))
Set-Content -LiteralPath (Join-Path $root 'art/checks/idle.html') -Value $page -Encoding UTF8
