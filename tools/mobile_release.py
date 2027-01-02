"""Build a standalone trial from exported web data. Keep developer modes local."""
import base64,re,zipfile
import main,trial_preview

def cut(s,start,end,replacement=''):
    a=s.index(start)
    return s[:a]+replacement+s[s.index(end,a):]

def build(chapter=False):
    s=trial_preview.bundle()
    s=cut(s,'let trialMode=false','function trialBrief()', 'const trialMode=true;let trial=null,instantTrial=false\n')
    s=s.replace('switchMode(true)','choose()').replace('单场测试的物品不会带入。','刷新网页将结束本局。')
    s=cut(s,"modeBar()+'<h1>选择初始身份", """+'<div class="roles">'""","'<h1>选择身份</h1>'+trialBrief()")
    s=cut(s,'${trialMode?`<button','</div></article>', '<button class="primary begin" onclick="newTrial(${i})">开始试炼 →</button>')
    s=cut(s,'function start(i){','function panel(')
    s=cut(s,'if(f.over)html+=trial?result:', '  else{','if(f.over)html+=result\n')
    s=cut(s,'function grant(i){','function summary(')
    s=cut(s,'    if(!inBag)action=', 'if(o.type){','    ')
    s=cut(s,'  const tabs=[','  const worn=', '  const head=campHeader(a,enemy)\n')
    s=cut(s,"  const bag=camp||tab","  const scroll=", "  const list=kit.bag.map((b,i)=>entry(b.o,i,true)),view='camp'\n")
    s=cut(s,"(camp?'<h3>本局背包","    '<div id=\"shelf\">'", """'<h3>本局背包 '+kit.bag.length+' / '+capacity+'</h3><p>点击已穿戴装备卸下 · 遗物随身生效</p>'+
""")
    s=s.replace('M3.9　/　连续试炼','生化末日　/　好友试玩').replace('正在连接试炼场…','正在载入角色与战场…')
    s=s.replace('</style>',"""
body{padding-bottom:calc(24px + env(safe-area-inset-bottom));touch-action:manipulation}
button{touch-action:manipulation}
@media(max-width:650px){
 header{padding:10px 0}h1{margin:10px 0 0;font-size:23px}
 .roles{gap:8px;margin-top:8px}.pad .primary{min-height:40px}
 .route{margin:8px 0}.quick{margin:3px 0;padding:5px 0}
 .pad h2{font-size:17px}.pad .link{padding:6px}.pad h3{font-size:14px}
 .grid .action{min-height:60px}
}
</style>""")
    assert all(x not in s for x in ['单场测试','免费领取','switchMode','grant(','start(index)','stock()'])
    if chapter:
        s=s.replace('正在载入角色与战场…', '''<div class="boot"><div class="bootMark" aria-hidden="true">◇</div>
    <small>无限试炼空间</small><h1>灰石市</h1>
    <progress max="100" value="0" aria-label="资源加载进度"></progress>
    <div class="row"><span role="status">正在载入试炼…</span><b>0%</b></div></div>''')
        assert '<main id="app"><div class="boot">' in s
        s=cut(s,'function exitTrial()', 'function rollRewards(')
        s=cut(s,"""${trial?'<button class="link" onclick="exitTrial()""", '</div>')
        s=s.replace('<button class="link" onclick="exitTrial()">退出试炼</button>', '')
        s=cut(s,'function trialBrief()', 'function route(position)')
        s=cut(s, "  $('app').innerHTML='<h1>选择身份", '  refreshActors()', '  showIdentities()\n')
        s=s.replace('生化末日　/　好友试玩','灰石市 · 北门撤离').replace(' MP',' 法力').replace('BOSS战斗','首领战斗')
        pages = ['data:image/png;base64,' + base64.b64encode(
            (main.web / 'art' / 'intro' / name).read_bytes()).decode('ascii')
            for name in ('page1.png', 'page2.png', 'P001-space.png',
                         'P002-worlds.png', 'P003-city.png', 'P004-descent.png',
                         'H001-ward.png', 'H002-departure.png')]
        enemies = {
            path.stem: 'data:image/png;base64,' + base64.b64encode(path.read_bytes()).decode('ascii')
            for path in (main.web / 'art' / 'enemies').glob('*.png')
        }
        city = {
            path.stem: base64.b64encode(path.read_bytes()).decode('ascii')
            for path in (main.web / 'art' / 'city').glob('*.jpg')
        }
        s=s.replace('</html>','<script>const enemyImages='+repr(enemies)+';const cityImages='+repr(city)+';const introPages='+repr(pages)+';'+'\n'+(main.web/'city-art.js').read_text(encoding='utf-8-sig')+'\n'+(main.web/'city-combat.js').read_text(encoding='utf8')+'\n'+(main.web/'city-motion.js').read_text(encoding='utf8')+'\n'+(main.web/'prologue.js').read_text(encoding='utf-8-sig')+'\nconst chapterReady=loadChapter()</script></html>')
        s=s.replace('artReady.then(()=>choose())','')
        s=re.sub(r'@media\(max-width:\d+px\)', '@media screen', s)
        s=s.replace('</style>',(main.web/'prologue.css').read_text(encoding='utf8')+'</style>')
        (main.root/'art/checks/chapter.html').write_text(s,encoding='utf8')
        return
    out=main.root/'mobile-trial/dist/index.html'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(s,encoding='utf8')
    with zipfile.ZipFile(main.root/'art/checks/mobile-trial.zip','w',zipfile.ZIP_DEFLATED) as z:
        z.write(out,'index.html')
if __name__=='__main__':
    import sys
    build("--chapter" in sys.argv)
