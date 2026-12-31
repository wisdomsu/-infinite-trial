"""M3.4 exercise real controls and damage without changing the live workbook."""
from check_art import run
from browser_check import test_folder
from pathlib import Path
import main, stage
from openpyxl import load_workbook
import json

with test_folder() as temp:
    path=Path(temp)/'stage.xlsx'
    wb=load_workbook(main.root/'excel/stage.xlsx')
    wb.active['A4']=99
    wb.save(path)
    try:
        stage.read(path,json.loads(main.out.read_text(encoding='utf8'))['敌人'])
    except ValueError:
        pass
    else:
        raise AssertionError('out-of-order stages accepted')

run('trial-selection',"""
 $('trial-mode').click()
 check(document.querySelectorAll('.begin').length===3 && !document.querySelector('.prepare'),'trial mode')
 check(config.stages.map(o=>o.kind).join()==='普通,普通,普通,精英,普通,普通,精英,BOSS','sequence')
""",940,960)

run('trial-pool',"""
 $('trial-mode').click();$('quick').click()
 document.querySelector('.begin').click()
 check(trial.routeEnemies[0]!==trial.routeEnemies[1],'avoid repeat')
 for(const [i,name] of trial.routeEnemies.entries()){
   check(config.stages[i].pool.includes(name),'valid pool')
   trial.position=i;enterStage()
   check(fight.e.name===name&&fight.e.details,'enemy binding')
   details(-1)
   check($('info').textContent.includes(fight.e.details),'description')
   $('sheet').close()
 }
""",940,960)
run('trial-clear',"""
 initKit(0);kit.gear[1]=config.equipment[0]
 $('trial-mode').click()
 $('quick').click()
 document.querySelector('.begin').click()
 check(!fight.p.basic,'sandbox isolated')
 for(let n=0;n<8;n++){
   check(trial.position===n && fight.n===1 && !fight.logs.some(x=>x.includes('伤害')),'entry '+n)
   check(fight.e.maxHP===(config.stages[n].kind==='普通'?40:120),'enemy hp')
   fight.first=true
   fight.e.hp=1 // isolate routing from balance until rewards are available
   for(let turn=0;turn<10&&!fight.over;turn++){
     document.querySelector(fight.canCast(fight.p)?'.skill':'.punch').click()
   }
   check(fight.over && fight.p.hp && trial.wins===n+1,'won '+n)
   draw()
   check(trial.wins===n+1,'repeat settlement')
   if(n<7){
     $('skip').click();$('advance').click();advanceTrial()
     check(trial.position===n+1,'double advance')
   }
 }
 check(trial.history.length===8&&document.querySelectorAll('#report tbody tr').length===8,'clear report')
 check(trial.history.every(b=>b.dealt===1&&b.rounds===1),'overkill excluded')
 check(!$('advance')&&trial.phase==='complete'&&$('restart'),'complete')
""",940,930)
run('trial-resources',"""
 $('trial-mode').click()
 $('quick').click()
 document.querySelector('.begin').click()
 fight.p.mp=32
 fight.e.hp=fight.e.maxHP=120 // longer fight to deplete mana
 const k=trial.kit
 for(let i=0;i<4;i++)document.querySelector('.skill').click()
 check(fight.p.mp===0,'spent mana')
 for(let i=0;i<10&&!fight.over;i++)document.querySelector('.punch').click()
 const {hp,maxHP,maxMP}=fight.p
 check(trial.phase==='won'&&hp>0&&hp<maxHP,'damaged')
 $('skip').click();$('advance').click()
 check(fight.p.hp===hp&&fight.p.mp===16&&fight.canCast(fight.p),'recover from zero')
 k.moves.push(config.skills.find(s=>s!==k.moves[0]))
 k.gear[2]={con:2,spi:2}
 k.bag.push({o:{kind:'遗物',atk:2},count:1})
 enterStage()
 check(fight.p.hp===hp&&fight.p.mp===16,'increase without refill')
 fight.p.dodge=true
 fight.p.ready=fight.p.extra[0].ready=999
 fight.e.hp=1
 fight.first=true
 document.querySelector('.punch').click()
 $('skip').click();$('advance').click()
 check(!fight.p.dodge&&fight.p.ready===1&&fight.p.extra[0].ready===1,'reset states')
 check(fight.p.gear[2]===k.gear[2]&&fight.p.sources.includes(k.bag[0].o)&&fight.p.extra[0].id===k.moves[1].id,'build')
 k.resources={hp:fight.p.maxHP,mp:fight.p.maxMP}
 const gear=k.gear[2]
 delete k.gear[2]
 clampResources(index,k)
 k.gear[2]=gear
 clampResources(index,k)
 check(k.resources.hp===maxHP&&k.resources.mp===maxMP,'no swap refill')
""",940,960)
run('trial-death',"""
 $('trial-mode').click()
 $('quick').click()
 document.querySelectorAll('.begin')[1].click()
 fight.e.hp=1
 for(let i=0;i<16&&!fight.over;i++)document.querySelector('.punch').click()
 check(trial.phase==='won','first win')
 $('skip').click();$('advance').click()
 fight.p.hp=1
 fight.random=()=>.99
 for(let i=0;i<3&&!fight.over;i++)document.querySelector('.punch').click()
 check(trial.history.length===2&&trial.history[1].taken===1&&$('report'),'failure report')
 check(trial.phase==='dead'&&!$('advance')&&trial.wins===1,'death')
 advanceTrial()
 check(trial.position===1,'no continuation')
 $('restart').click()
 check(!trial&&!fight,'reset')
 document.querySelectorAll('.begin')[2].click()
 check(fight.p.hp===fight.p.maxHP&&fight.p.mp===fight.p.maxMP,'fresh resources')
 check(trial.role===2&&trial.wins===0&&trial.position===0,'restart')
 document.body.style.cssText='width:390px;margin:0'
 check($('app').scrollWidth<=$('app').clientWidth,'mobile overflow')
""",520,1100)
run('trial-impact',"""
 $('trial-mode').click()
 document.querySelector('.begin').click()
 const hp=side=>document.querySelector('.'+side+' .meter').previousElementSibling.textContent
 const original=animateMove
 let seen=0
 animateMove=async frame=>{
   const side=frame.side==='hero'?'enemy':'ally'
   const victim=side==='enemy'?frame.e:frame.p
   const full='HP　'+victim.maxHP+' / '+victim.maxHP
   check(hp(side)===full,'early hp '+side)
   await original(frame,{frame:.44})
   check(hp(side)==='HP　'+victim.hp+' / '+victim.maxHP&&victim.hp<victim.maxHP,'impact '+side)
   seen++
 }
 fight.first=false
 fight.random=()=>.99
 document.querySelector('.skill').click()
 await new Promise(resolve=>setTimeout(resolve,1500))
 check(seen===2,'both impacts')
 const skill=config.skills.find(s=>s.hits===3&&choreography(s))
 const plan=choreography(skill)
 const frame={side:'hero',p:fight.p,e:{...fight.e,hp:0},name:skill.name,value:'−100',skill}
 const before=hp('enemy')
 await original(frame,{frame:(plan.hits[1]+1)/plan.length})
 check(hp('enemy')===before,'before total')
 await original(frame,{frame:(plan.hits[2]+1)/plan.length})
 check(hp('enemy').startsWith('HP　0 /')&&document.querySelector('.enemy .meter i').style.width==='0%','total')
""",940,960)
run('trial-rewards',"""
 $('trial-mode').click();$('quick').click()
 document.querySelector('.begin').click()
 for(let n=0;n<3;n++){
   if(n)fight.e.hp=1
   document.querySelector('.skill').click()
   if(!fight.over)document.querySelector('.skill').click()
   const cards=trial.offers.slice()
   check(cards.length===3&&cards[0].type&&(cards[1].ref||cards[1].kind==='遗物')&&['遗物','消耗品'].includes(cards[2].kind),'categories')
   draw();advanceTrial()
   check(cards.every((o,i)=>o===trial.offers[i])&&!$('advance'),'locked offers')
   if(n===1){
     document.body.style.cssText='width:390px;margin:0'
     check($('app').scrollWidth<=$('app').clientWidth,'phone')
     document.body.style.cssText=''
   }
   if(n===2){
     trial.offers[2]=cards[2]=config.item.find(o=>o.kind==='遗物'&&o!==cards[1])
     draw()
   }
   document.querySelectorAll('.reward')[n].click()
   claimReward(0)
   check(trial.kit.bag.length===n+1&&trial.kit.bag[n].o===cards[n],'single claim')
   $('advance').click()
 }
 check(fight.p.sources.includes(trial.kit.bag[2].o),'relic active')
 check(!rollRewards(trial.kit).includes(trial.kit.bag[2].o),'unique')
""",940,1030)
run('trial-camp',"""
 $('trial-mode').click();$('quick').click()
 document.querySelector('.begin').click()
 fight.e.hp=1
 document.querySelector('.skill').click()
 const before=[fight.p.hp,fight.p.mp]
 trial.offers[0]=config.equipment[0]
 document.querySelector('.reward').click()
 check(trial.phase==='camp'&&!$('app').textContent.includes('免费领取'),'camp isolated')
 check(document.querySelector('.intel').textContent.includes(trial.routeEnemies[1]),'scout')
 details(-1);check($('info').textContent.includes(trial.routeEnemies[1]),'next details');$('sheet').close()
 document.querySelector('#shelf button').click()
 check(preview(index).basic.id===201,'equipped')
 takeOff(1);equip(0,1)
 const book=config.item.find(o=>o.ref===104)
 put(book,trial.kit);workshop()
 document.querySelector('#shelf button').click()
 check(trial.kit.moves.length===2,'learn')
 $('advance').click()
 check(fight.p.basic.id===201&&fight.p.extra[0].id===104&&fight.canCast(fight.p,1),'loadout')
 check(fight.p.hp===before[0]&&fight.p.mp===before[1],'no refill')
 fight.e.hp=1;document.querySelector('.skill1').click()
 $('skip').click()
 check(trial.phase==='camp'&&trial.kit.moves.length===2,'skip camp')
""",940,1000)
run('trial-aid',"""
 $('trial-mode').click();$('quick').click()
 document.querySelector('.begin').click()
 fight.e.hp=1;fight.p.hp=85;fight.p.mp=62
 document.querySelector('.skill').click()
 const k=trial.kit
 const [hp,mp]=config.item.filter(o=>o.kind==='消耗品')
 let found=false
 for(let i=0;i<200;i++){
   const [g,b,r]=rollRewards(k),s=skillBy(b.ref)
   check(qualifies(config.角色[index],g)&&s&&qualifies(fight.p,s)&&!weaponWarning(fight.p,s)&&s.cost<=fight.p.mp,'usable rewards')
   if(r===hp)found=true
 }
 check(found,'aid drops')
 trial.offers[2]=hp;draw();document.querySelectorAll('.reward')[2].click()
 put(hp,k);put(hp,k);put(mp,k);workshop()
 check(k.bag[0].count===3,'stack')
 document.querySelector('#shelf button').click()
 check(k.resources.hp===115,'heal')
 useAid(0);useAid(0);useAid(1)
 check(trial.aid.hp===35&&trial.aid.mp===10,'aid actual')
 check(k.resources.hp===120&&k.resources.mp===80&&k.bag.length===1&&k.bag[0].count===1,'caps')
 $('advance').click()
 fight.p.hp=50;useAid(0)
 check(k.bag[0].count===1&&fight.p.hp===50,'battle blocked')
""",940,960)
run('trial-boss',"""
 $('trial-mode').click();$('quick').click()
 document.querySelector('.begin').click()
 for(const [pos,skill,hit] of [[3,'破门重撞',8],[6,'侵蚀撕咬',6],[7,'疾袭',11]]){
   trial.position=pos;enterStage()
   const e=fight.e
   check(e.move.name===skill&&e.move.details&&e.hp===120,'special enemy')
   e.hp=90
   const hp=fight.p.hp
   fight.resolve(e,fight.p,'skill')
   check(hp-fight.p.hp===hit&&e.hp===(pos===6?96:90)&&!fight.canCast(e),'effect '+skill)
   frames=[]
 }
 check(turns(fight.e,fight.p)===2,'boss actions')
 trial.position=6;enterStage();fight.e.hp=1
 document.querySelector('.skill').click();$('skip').click()
 check(document.querySelector('.intel').textContent.includes('连续行动'),'tutorial')
""",940,960)
run('trial-report',"""
 $('trial-mode').click();$('quick').click()
 document.querySelectorAll('.begin')[2].click()
 const k=trial.kit
 k.gear[1]=config.equipment[0]
 k.moves.push(skillBy(104))
 put(config.item.find(o=>o.kind==='遗物'&&o.str),k)
 enterStage()
 fight.first=true
 fight.e.agi=7;fight.left=1 // one action before regen
 fight.p.hp=fight.p.maxHP-5
 fight.p.mana=2;fight.p.regen=1
 fight.random=()=>.99
 document.querySelector('.skill').click()
 check(fight.stats.hp===6&&fight.stats.mp===2&&fight.stats.spent===20,'effective healing')
 fight.e.hp=2
 document.querySelector('.skill1').click()
 check(trial.history[0].dealt===2,'multihit')
 $('skip').click();$('advance').click()
 fight.p.hp=1;fight.first=false
 document.querySelector('.punch').click()
 draw()
 check(trial.history.length===2&&$('report').textContent.includes('三连点射'),'build and redraw')
 document.body.style.cssText='width:390px;margin:0 auto'
 check($('app').scrollWidth<=$('app').clientWidth,'mobile report')
 document.querySelector('.arena').style.display='none'
""",520,1160)
run('trial-mana',"""
 $('trial-mode').click();$('quick').click();document.querySelector('.begin').click()
 const k=trial.kit
 for(const id of [1210,1211])put(config.item.find(o=>o.id===id),k)
 enterStage()
 fight.p.mp=0;fight.e.hp=1
 document.querySelector('.punch').click()
 check(fight.p.mp===29&&trial.refund===26&&trial.history[0].mp===29,'hit and victory MP')
 draw()
 check(fight.p.mp===29&&k.resources.mp===29,'no duplicate refund')
 $('skip').click();$('advance').click()
 check(fight.p.mp===29,'carry')
 fight.p.mp=79;fight.e.hp=1
 document.querySelector('.punch').click()
 check(fight.p.mp===80&&trial.refund===0&&trial.history[1].mp===1,'cap')
""",940,1080)
run('trial-phone',"""
 $('trial-mode').click();$('quick').click()
 document.querySelector('.begin').click()
 document.querySelector('.skill').click()
 document.querySelector('.skill').click()
 document.body.style.cssText='width:390px;margin:0 auto'
 const cards=document.querySelectorAll('.reward')
 check(cards.length===3&&cards[1].offsetTop>cards[0].offsetTop,'stacked rewards')
 check($('app').scrollWidth<=$('app').clientWidth,'mobile rewards overflow')
 for(const el of document.querySelectorAll('header,#app > :not(.trial-result),footer'))el.style.display='none'
""",520,970)
run('trial-next',"""
 $('trial-mode').click()
 document.querySelector('.begin').click()
 fight.e.hp=1
 fight.first=false
 fight.random=()=>.99
 document.querySelector('.skill').click()
 check(!$('skip')&&!$('advance'),'wait for animation')
 await new Promise(resolve=>setTimeout(resolve,5100))
 check(!!$('skip')&&trial.wins===1,'after death animation')
""",940,1160)

from browser_check import CheckHandler,run_page
import threading
with test_folder() as tmp:
    site=Path(tmp)
    page=(main.root/'art/checks/trial.html').read_text(encoding='utf8')
    page+="""
<script>
window.onload=async()=>{
 try{
   await artReady
   if(!trialMode||packs.size!==4)throw Error('offline load')
   $('quick').click();document.querySelector('.begin').click()
   for(let i=0;i<10&&!fight.over;i++)document.querySelector(fight.canCast(fight.p)?'.skill':'.punch').click()
   $('skip').click();$('advance').click()
   if(trial.position!==1)throw Error('offline advance')
   document.title='PASS-OFFLINE'
 }catch(e){document.title='FAIL '+e}
 await fetch('/test-result',{method:'POST',body:document.title})
}
</script>"""
    (site/'index.html').write_text(page,encoding='utf8')
    with main.ThreadingHTTPServer(('127.0.0.1',0),main.partial(CheckHandler,directory=str(site))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        edge=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
        run_page(server,[edge,'--headless','--disable-gpu','--no-first-run','--user-data-dir='+str(site/'profile'),'--virtual-time-budget=10000','--dump-dom','http://127.0.0.1:'+str(server.server_port)],'PASS-OFFLINE')
        server.shutdown()
        print('PASS-OFFLINE')
