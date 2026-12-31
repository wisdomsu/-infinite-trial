"""Run with python -B tools/check_m1.py on Windows with Edge installed."""
import threading, shutil
from pathlib import Path
from browser_check import CheckHandler, run_page, test_folder
import main
from openpyxl import load_workbook

test = """
<script>
const timer=setInterval(async ()=>{
 if(!config)return
 clearInterval(timer)
 try{
 function check(v,msg){if(!v)throw Error(msg)}
 const original=config
 config=await (await fetch('changed.json')).json()
 const probe=new Fight(config,1)
 details(1)
 check($('info').textContent.includes('8（50% × 敏捷）') && $('info').textContent.includes('7 MP · 冷却 3 轮'),'edited details')
 $('sheet').close()
 probe.play('skill')
 check(probe.p.mp===83 && probe.p.ready===4 && probe.e.hp===103,'edited innate')
 config=original
 check(document.querySelectorAll('article').length===3,'roles')
 document.querySelector('.link').click()
 check($('sheet').open && $('info').textContent.includes('体质'),'details')
 $('sheet').close()
 document.querySelector('.primary').click()
 start(1)
 details(-1)
 check(!$('info').textContent.includes('敏捷') && $('info').textContent.includes('猛扑'),'enemy')
 $('sheet').close()
 details(1)
 check($('info').textContent.includes('3（20% × 敏捷）') && $('info').textContent.includes('12 点伤害') && !$('info').querySelector('.base').textContent.includes('×'),'bonus')
 check(!/身份|基准/.test($('info').textContent) && document.querySelectorAll('.move').length===3,'cards')
 $('sheet').close()
 const art=$('hero').querySelector('canvas.sprite')
 check(art.width===660 && $('hero').clientWidth>90,'art')
 check($('hero').offsetTop>$('guard').offsetTop && $('hero').offsetLeft<$('guard').offsetLeft,'stage')
 document.querySelector('.skill').click()
 check(document.querySelector('[data-state=cast]'),'skill pose')
 check(document.querySelector('.fx') && document.querySelector('.skill').disabled,'animation')
 await new Promise(done=>setTimeout(done,1800))
 check(!frames.length && !document.querySelector('.skill').disabled,'unlock')
 const events=[]
 const tied=new Fight(config,0,()=>.99,(actor,name,value,f)=>events.push([actor===f.p?'p':'e',f.n]))
 check(!tied.first && tied.p.hp===tied.p.maxHP && !events.length,'enemy waits on entry')
 tied.play('bad')
 tied.p.mp=0
 tied.play('skill')
 check(!events.length && tied.n===1,'invalid command does not advance')
 tied.play('punch')
 check(JSON.stringify(events)==='[["e",1],["p",1]]' && tied.n===2,'enemy first once')
 tied.p.hp=1
 tied.play('punch')
 check(events.length===3 && !tied.p.hp && events[2][1]===2,'lethal initiative')
 start(0)
 check(!frames.length && fight.p.hp===120 && !document.querySelector('.fx'),'idle on entry')
 fight.play('skill')
 check(fight.e.hp===96 && fight.p.mp===72,'smash')
 start(1)
 play('skill')
 check(fight.left===1 && fight.n===1 && fight.e.hp===108,'double')
 play('dodge')
 start(2)
 fight.p.hp=60
 fight.random=()=>.99
 play('skill')
 check(fight.p.hp===78 && fight.p.mp===80,'heal')
 const regenTest=new Fight(config,2,()=>.99)
 const hero=regenTest.p
 hero.maxHP=105;hero.hp=40
 regenTest.resolve(hero,regenTest.e,'skill')
 check(hero.hp===72 && healing(hero)===32,'heal rounds half up')
 hero.move=config.skills.find(s=>s.id===108)
 regenTest.e.hp=6
 regenTest.resolve(hero,regenTest.e,'skill')
 check(hero.hp===76,'drain rounds actual damage')
 check(recoverHP(hero,1.4)===1 && recoverHP(hero,100)===28 && hero.hp===105,'regen cap')
 const duel=new Fight(config,2,()=>.99)
 duel.play('dodge')
 check(!duel.p.dodge && duel.p.hp===88 && duel.logs.some(l=>l.includes('闪躲失败')),'failed dodge consumed')
 duel.random=()=>0
 duel.resolve(duel.e,duel.p,'punch')
 check(duel.p.hp===76,'no repeat dodge')
 let copy=structuredClone(config)
 copy.敌人[0].agi=16
 const order=[]
 const slow=new Fight(copy,0,()=>.99,(actor,name,value,f)=>order.push(actor===f.p?'p':'e'))
 check(!order.length,'fast enemy waits')
 slow.play('punch')
 check(order.join('')==='eep' && slow.n===2,'fast enemy double then player')
 copy.敌人[0].agi=8
 copy.skills.find(s=>s.id===302).rounds=2
 copy.角色[1].agi=24
 let f=new Fight(copy,1,()=>0)
 f.play('skill')
 check(f.left===2 && !f.canCast(f.p),'triple')
 f.play('dodge')
 f.play('punch')
 check(f.p.dodge && !f.canCast(f.p) && f.e.ready===4,'cooldown')
 for(let i=0;i<3;i++)f.play('punch')
 check(!f.p.dodge && f.canCast(f.p) && f.p.hp===84,'dodge')
 for(let i=0;i<3;i++){
   start(i)
   fight.random=()=>0
   for(let j=0;j<50&&!fight.over;j++)
     fight.play(fight.canCast(fight.p) && (i!==2||fight.p.hp<=70)?'skill':'punch')
   check(fight.over && fight.p.hp,'win '+i)
 }
 start(2)
 for(let i=0;i<20&&!fight.over;i++)fight.play('punch')
 check(!fight.p.hp,'loss')
 for(const win of [true,false]){
   start(1)
   if(win)fight.e.hp=1
   else{fight.p.hp=1;fight.left=1;fight.random=()=>.99}
   const who=win?'guard':'hero'
   play('punch')
   await new Promise(done=>setTimeout(done,win?1450:3150))
   check($(who).querySelector('[data-state=falling]') && frames.length,'fall '+who)
   await new Promise(done=>setTimeout(done,1100))
   check($(who).querySelector('[data-state=dead]') && !frames.length,'dead '+who)
 }
 start(2)
 check(!document.querySelector('[data-state=dead]'),'restart')
 document.title='PASS-M1'
 }catch(e){document.title='FAIL '+e}
 await fetch('/test-result',{method:'POST',body:document.title})
},50)
</script>
"""
with test_folder() as temp:
    folder=Path(temp)
    site=folder/'web'
    shutil.copytree(main.web,site)
    main.book=Path(shutil.copy(main.book,folder))
    main.out=site/'m1.json'
    for filename in ('skills.xlsx','item.xlsx','equipment.xlsx','stage.xlsx'):
        shutil.copy(main.root/'excel'/filename,folder)
    changed=load_workbook(folder/'skills.xlsx')
    sheet=changed.worksheets[0]
    row=next(c.row for c in sheet['A'] if c.value==302)
    for key,value in [('rounds',3),('cost',7),('speed',0.5)]:
        col=next(c.column for c in sheet[2] if c.value==key)
        sheet.cell(row,col).value=value
    changed.save(folder/'skills.xlsx')
    main.export(folder)
    shutil.copy(main.out,site/'changed.json')
    main.export()
    wb=load_workbook(main.book)
    wb['角色']['C3']=0
    wb.save(main.book)
    try:
        main.export()
    except ValueError:
        pass
    else:
        raise AssertionError('invalid agility accepted')
    with (site/'index.html').open('a',encoding='utf8') as page:
        page.write(test)
    with main.ThreadingHTTPServer(('127.0.0.1',0),main.partial(CheckHandler,directory=str(site))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        edge=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
        run_page(server,[edge,'--headless','--disable-gpu','--no-first-run',
            '--window-size=390,844','--user-data-dir='+str(folder/'profile'),'--virtual-time-budget=12000','--dump-dom',
            'http://127.0.0.1:'+str(server.server_port)],'PASS-M1')
        server.shutdown()
        print('PASS-M1')
