$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
function Read-WebText($file){Get-Content -LiteralPath (Join-Path $root "web/$file") -Raw -Encoding UTF8}
$game=Read-WebText 'game.js'
$sprites=Read-WebText 'sprites.js'
$source=$sprites.Substring(0,$sprites.IndexOf('const artReady'))+"const artReady=Promise.all(["
$ids='worker','punk','otaku','zombie_guard'
foreach($id in $ids){
  $n=[array]::IndexOf($ids,$id)
  $img=[Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root "web/art/hd/$id/portrait.png")))
  $clips=Read-WebText "art/hd/$id/frames.json"
  $parts='portrait'
  if($n -eq 2){
    $pieces=[Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root 'web/art/hd/otaku/parts.png')))
    $parts="await loadPNG('data:image/png;base64,$pieces')"
  }
  $source+="loadPNG('data:image/png;base64,$img').then(async portrait=>packs.set($n,{portrait,parts:$parts,clips:$clips,cell:320})),"
}
$source+="]);"+$sprites.Substring($sprites.IndexOf('function spriteFrame('))
foreach($name in 'combat','idle','rig','arms','armed-heroes','gamer','worker','guard','actors','skills-fx','arena','kit'){
  $source+="`n"+(Read-WebText "$name.js")
}
$source+="`n"+$game.Substring(0,$game.IndexOf('function details('))+$game.Substring($game.IndexOf('function panel('),$game.IndexOf('function draw(')-$game.IndexOf('function panel('))
$source+="`nconfig="+(Read-WebText 'm1.json')+";`n"+(Get-Content "$PSScriptRoot/arms-preview.js" -Encoding UTF8 -Raw)
@"
<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>三角色 · 武器与技能试演</title><style>$(Read-WebText 'style.css')
#app{margin:22px 0}button[aria-pressed=true]{background:#fad28b;color:#191e27}section button{display:none}button{margin:4px}label{display:inline-block;padding:8px}</style>
<header>◈ 轮回空间 <small>M2　/　动作验收</small></header>
<h1>三角色 · 武器与技能试演</h1><p>选择角色和武器，再点击任一技能播放。仅演示动作，忽略属性门槛，不消耗资源。</p>
<div style="margin-top:16px"><button data-role="0">搬砖大叔</button><button data-role="1">精神小妹</button><button data-role="2">宅男</button></div><div><button data-id="201">手枪</button><button data-id="202">刀剑</button><button data-id="203">法杖</button></div>
<main id="app">载入中…</main>
<button id="basic">普攻</button><button id="spell">火球术</button><label><input type="checkbox" id="slow"> 半速播放</label>
<p id="caption">选择下方 27 个技能之一，查看动作与特效。</p><div id="library"></div>
<style>#library{display:grid;grid-template-columns:repeat(auto-fit,minmax(225px,1fr));gap:10px;margin-top:14px}#library>div{padding:9px;background:#162233;border-radius:10px}#library button{font-size:14px;padding:6px 9px}#caption{margin-top:10px}h1{margin-top:10px}#app{margin:10px 0}</style>
<script>$source</script>
"@ | Set-Content (Join-Path $root 'art/checks/arms.html') -Encoding UTF8
