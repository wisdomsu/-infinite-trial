param([string[]]$Characters=@('worker','punk','otaku','zombie_guard'))
$ErrorActionPreference='Stop'
Push-Location (Join-Path $PSScriptRoot '..')
$old=[Environment]::CurrentDirectory
try {
 [Environment]::CurrentDirectory=(Get-Location).Path
 Add-Type -Path "$PSScriptRoot/ArtPack.cs" -ReferencedAssemblies System.Drawing,System.Core
 foreach($id in $Characters){[ArtPack]::Run($id)}
 if ($Characters -contains 'otaku') {
   Copy-Item -LiteralPath 'art/game_art_pack_v1/characters/otaku/portrait_crop_reference.png' -Destination 'web/art/hd/otaku/parts.png'
 }
 if ($Characters -contains 'punk') {
   Add-Type -Path "$PSScriptRoot/Slap.cs" -ReferencedAssemblies System.Drawing
   [Slap]::Build()
 }
} finally {
 [Environment]::CurrentDirectory=$old
 Pop-Location
}
