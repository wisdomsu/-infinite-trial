"""Narrow layout, actual trial controls, no state edits."""
from check_art import main,run, test_folder,Path
from tempfile import TemporaryDirectory
folder=TemporaryDirectory()
tmp=folder.name
main.web=Path(tmp)
page=(main.root/'art/checks/chapter.html').read_text(encoding='utf8')
(main.web/'index.html').write_text(page,encoding='utf8')



setup="""
 await chapterReady
 check(chapterArt.size===28&&packs.size===4,'all graphics ready')
 check(!document.querySelector('[onclick*=exitTrial]'),'single path')
 document.body.style.cssText='width:390px;margin:0 auto;transform:translateZ(0);height:100dvh'
 const verifyPage=async n=>{
   const img=document.querySelector('.scene'+n+' img')
   if(!img.complete)await new Promise(resolve=>img.addEventListener('load',resolve,{once:true}))
   const scene=img.closest('.opening'),next=scene.querySelector('button')
   const finite=scene.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime))
   const fade=next.getAnimations().find(a=>a.effect.getTiming().delay>0)
   if(fade){
     const cue=Array.from(scene.querySelectorAll('.veil')).pop()||scene.querySelector('.introLines span:last-child')
     const anim=cue.getAnimations()[0]
     const {delay,duration}=anim.effect.getTiming()
     check(fade.effect.getTiming().delay===delay&&fade.effect.getTiming().duration===duration,'sync '+n)
     fade.pause()
     fade.currentTime=delay-1
     check(getComputedStyle(next).visibility==='hidden','early button '+n)
     next.click()
     check(scene.isConnected,'early click '+n)
     fade.currentTime=delay+duration/2
     check(getComputedStyle(next).visibility==='visible'&&+getComputedStyle(next).opacity>0,'together '+n)
     fade.play()
   }
   for(const a of finite)a.finish()
   await Promise.allSettled(finite.map(a=>a.finished))
   check(!next.disabled&&getComputedStyle(next).visibility==='visible','ready '+n)
   for(const line of scene.querySelectorAll('.introLines span')){
     check(line.offsetHeight<=Math.ceil(parseFloat(getComputedStyle(line).lineHeight)),'line break '+n)
   }
   check(img.naturalWidth>=1000&&img.naturalHeight>img.naturalWidth,'comic '+n)
 }
 await verifyPage(1)
 $('turnPage').click()
 await verifyPage(2)
 for(let n=3;n<=6;n++){
   $('turnPage').click()
   await verifyPage(n)
   check(document.querySelectorAll('.veil').length===[0,2,3,2][n-3],'cuts '+n)
   check(document.querySelector('.introLines').innerText.length>12,'caption '+n)
   if(n===3)check($('app').innerText.includes('038'),'identity')
 }
 check($('accept')&&!$('turnPage'),'six scenes')
 $('accept').click()
 check($('deploy')&&$('app').innerText.includes('医院')&&$('app').innerText.includes('北门'),'brief')
 $('deploy').click()
 await artReady
 check(config.item.every(o=>o.theme===config.chapter.theme)&&config.equipment.every(o=>o.theme===config.chapter.theme),'theme')
 check(!document.querySelector('#quick')&&!document.body.innerText.includes('跳过'),'no skip')
 instantTrial=true
 const practice=async()=>{
   document.querySelector('#coach .focusTarget').click()
   $('sheet').close()
   await new Promise(r=>setTimeout(r,100))
   document.querySelector('#coach .focusTarget').click()
 }
 const missBus=()=>{
   for(let n=0;n<3;n++){
     check($('busNext')&&trial.city.departure===n&&!document.querySelector('.dest'),'departure '+n)
     check(document.querySelector('.wardPanel img').naturalWidth===1024,'bus image')
     openPack();returnPack()
     $('busNext').click()
   }
   check(document.querySelector('.northGoal').innerText.includes('北门')&&!$('busNext'),'north goal')
 }
 const startRun=async i=>{
   document.querySelectorAll('.begin')[i].click()
   check(document.querySelector('.traveler'),'portrait')
   openPack();returnPack()
   check(['林岚','小满','赶上撤离车'].every(v=>$('app').innerText.includes(v))&&document.querySelector('.northGoal'),'clear goal')
   document.querySelectorAll('.path')[i===1?1:0].click()
   document.querySelectorAll('.path')[i%2].click()
   document.querySelector('.path').click()
   if(i===2){
     const before=fight.p.mp
     document.querySelector('#coach .focusTarget').click()
     $('sheet').close()
     await new Promise(r=>setTimeout(r,100))
     document.querySelector('#coach .focusTarget').click()
     check(fight.p.mp===before&&fight.n===1,'snack practice')
   }else await practice()
   document.querySelector('#guide button')?.click()
   while(!fight.over){
   if($('guide')?.innerText.includes('特殊状态'))$('guide').querySelector('button').click()
   document.querySelector('.punch').click()
 }
   check(document.querySelector('.trial-result')&&document.querySelector('.arena'),'reward overlay')
   check($('guide')?.querySelector('.compare'),'gear diagram')
   $('guide').querySelector('button').click()
   if(i===2){
     document.querySelector('.reward').click()
     check(document.querySelectorAll('#guide .compare>div').length>=2,'equip comparison')
     document.querySelector('#guide .primary').click()
     check(Object.keys(kit.gear).length===1,'quick equip')
     details(index)
     check($('rack')?.querySelector('button:enabled'),'gear visible')
     $('sheet').close()
   }
   else $('skip').click()
   missBus()
 }
"""
run('chapter-mission',setup.split(" $('deploy').click()")[0]+" check($('deploy').getBoundingClientRect().bottom<=document.querySelector('.trialBrief').getBoundingClientRect().bottom,'visible CTA')",470,844)
run('chapter-first',setup.split(" await verifyPage(1)")[0]+" await new Promise(r=>setTimeout(r,3000))",470,900)
run('chapter-comic',setup.split(" await verifyPage(1)")[0]+" await verifyPage(1); $('turnPage').click();"+ " await new Promise(r=>setTimeout(r,3400))",470,900)
run('chapter-city',setup+"""
 const ids=['train',...config.city.areas.map(a=>a.id)]
 check(ids.length===11,'all regions')
 await Promise.all(ids.map(id=>new Promise((resolve,reject)=>{
   cityPlate(id)
   const img=new Image()
   img.onload=()=>img.naturalWidth>=2048?resolve():reject(Error(id))
   img.onerror=()=>reject(Error(id))
   img.src=cityUrls.get(id)
 })))
 document.querySelector('.begin').click()
 for(let n=0;n<3;n++)document.querySelector('.path').click()
 await practice()
 for(const name of new Set(config.stages.flatMap(s=>s.pool))){
   check(enemyArt.get(name)?.naturalWidth===768,'enemy '+name)
 }
 check(document.querySelector('#guard canvas').dataset.enemy===fight.e.name,'enemy portrait')
 check(getComputedStyle(document.querySelector('.arena')).backgroundImage.includes(cityUrls.get('hospital')),'battle background')
""",470,850)
run('chapter-coach',setup+"""
 document.querySelectorAll('.begin')[2].click()
 for(let n=0;n<3;n++)document.querySelector('.path').click()
 const mp=fight.p.mp
 document.querySelector('#coach .focusTarget').click()
 $('sheet').close()
 await new Promise(r=>setTimeout(r,100))
 check(document.querySelector('#coach .focusTarget').innerText.includes('吃零食'),'heal lesson')
""",470,850)
run('chapter-identities',setup+"""
 check(document.title==='无限试炼'&&document.querySelectorAll('.begin').length===3,'game title and choices')
 check(!/属性|生命|法力|敏捷|技能|战利品|冷却/.test($('app').innerText),'no spoilers')
 check(config.角色.every(o=>$('app').innerText.includes(config.chapter['bio_'+o.name])),'backgrounds')
""",470,925)
run('chapter-bypass',setup+"""
 document.querySelector('.begin').click()
 document.querySelector('.path').click()
 document.querySelectorAll('.path')[1].click()
 document.querySelectorAll('.path')[1].click()
 check(trial.phase==='map'&&trial.wins===0&&trial.city.points===0,'bypass')
 missBus()
 openPack();returnPack()
 document.querySelector('.dest').click()
 $('engage').click()
 check($('coach')?.open,'first battle after bypass')
 await practice()
 while(!fight.over){
   if($('guide')?.innerText.includes('特殊状态'))$('guide').querySelector('button').click()
   document.querySelector('.punch').click()
 }
 check(trial.city.points===config.chapter.normalPoints&&trial.offers.every(o=>o.type),'delayed first reward')
 trialResult()
 check(trial.city.points===config.chapter.normalPoints,'no double points')
""",470,840)
run('chapter-speed',setup+"""
 document.body.removeAttribute('style')
 document.querySelectorAll('.begin')[1].click()
 document.querySelectorAll('.path')[1].click()
 check(opening.id==='phone','alternate intro')
 for(let n=0;n<2;n++)document.querySelector('.path').click()
 await practice()
 check(fight.left===1&&!$('guide'),'balanced start')
 fight.p.agi=2*fight.e.agi
 const roundBeforeExtra=fight.n
 fight.left=2
 teachTurns()
 check($('guide')?.open&&$('guide').innerText.includes('2 次'),'speed lesson')
 check(document.body.offsetWidth<=565&&document.body.scrollWidth<=document.body.offsetWidth,'desktop width')
 $('guide').querySelector('button').click()
 teachTurns()
 check(!$('guide'),'only once')
 document.querySelector('.punch').click()
 check(fight.left===1&&fight.n===roundBeforeExtra,'extra action')
""",1040,850)
run('chapter-intro',setup+"""
 document.querySelector('.begin').click()
 document.querySelector('.traveler .link').click()
 check($('sheet').open&&!$('rack'),'attributes without empty slots')
 $('sheet').close()
""",470,800)
run('chapter-loot',setup+"""
 document.querySelector('.begin').click()
 for(let n=0;n<3;n++)document.querySelector('.path').click()
 const mp=fight.p.mp
 document.querySelector('#coach .focusTarget').click()
 check($('sheet').open&&fight.n===1,'real details')
 $('sheet').close()
 await new Promise(r=>setTimeout(r,80))
 document.querySelector('#coach .focusTarget').click()
 check(fight.p.mp===mp-fight.p.move.cost&&!$('coach'),'first cast')
 while(!fight.over){
   if($('guide')?.innerText.includes('特殊状态'))$('guide').querySelector('button').click()
   document.querySelector('.punch').click()
 }
 const popup=document.querySelector('.trial-result')
 check(popup.scrollWidth<=popup.clientWidth&&popup.getBoundingClientRect().right<=document.body.getBoundingClientRect().right,'loot width '+[innerWidth,popup.scrollWidth,popup.clientWidth,popup.getBoundingClientRect().right])
 check(getComputedStyle(document.querySelector('.trial-result')).position==='fixed','overlay')
""",470,800)
run('chapter-map',setup+"""
 await startRun(0)
 check(trial.phase==='map'&&!$('local')&&document.querySelectorAll('.dest').length===2,'routes')
 openPack();check($('shelf')&&!$('advance'),'pack')
 returnPack()
 document.querySelectorAll('.dest')[1].click()
 const picks=$('pickA').innerText
 openPack();returnPack()
 check($('pickA').innerText===picks,'event preserved')
 $('pickA').click();openPack();returnPack();$('continue').click()
 check($('app').scrollWidth<=$('app').clientWidth,'width')
""",470,860)
run('chapter',setup+"""
 await startRun(2)
 Math.random=()=>.02
 document.querySelector('.dest').click()
 check(trial.phase==='warning'&&$('engage')&&!$('advance'),'warning')
 openPack();check(trial.phase==='warning','no late pack')
""",470,840)
run('chapter-routes',setup+"""
 for(let route=0;route<5;route++){
   const i=route%3
   await startRun(i)
   for(let step=0;step<config.journey.length;step++){
     check(trial.phase==='map'&&trial.city.step===step,'step '+step)
     if(step===6){
       check($('help')&&$('decline'),'rescue invitation')
       $(route===4?'decline':'help').click()
     }
     if(route===4&&step>=6)check(!/小满|林岚|营救乘客|救援广播亭/.test($('app').innerText),'declined '+step)
     const saved=Math.random
     Math.random=()=>[.01,.44,.97][i]
     const j=step===0?1:step===2?0:step===6?(route===2?1:0):step===10?(route===1?0:1):step===12?(route===0?0:1):(step+i)%2
     if(step===9&&route===0){
       turnCrank()
       check(trial.city.unlocked,'strength rescue')
     }
     const cards=document.querySelectorAll('.dest')
     if(step===2)check(cards[0].innerText.includes('值班室')===(i===1),'key gate')
     if(step<13)check(routeChoices(trial.city).filter(o=>typeof o.action==='number').length===1,'distinct routes')
     const card=cards[j]&&!cards[j].disabled?cards[j]:cards[cards.length-1]
     card.click()
     check(trial.city.step===step+1,'moved')
     if(trial.phase==='event')$(i===1?'pickB':'pickA').click()
     document.querySelector('#guide .link')?.click()
     document.querySelector('#guide button')?.click()
     if(trial.phase==='outcome')$('continue').click()
     if(trial.phase==='warning'){
       check(!$('shelf')&&$('engage'),'story before combat')
       $('engage').click()
       document.querySelector('#guide button')?.click()
       check(!$('coach'),'coach only once')
       check(fight.n===1&&!fight.over,'no auto action')
       fight.e.hp=1;fight.first=true
       document.querySelector('.punch').click()
       if($('skip')){
         if(trial.wins<=3){
           check($('guide')?.querySelector('.compare'),'illustrated')
           $('guide').querySelector('button').click()
           const items=trial.offers
           check(new Set(items).size===3&&items.every(o=>trial.wins===1?o.type:o.kind===(trial.wins===2?'技能书':'遗物')),'lesson '+trial.wins)
         }
         if(i===2&&trial.wins<=3){
           document.querySelector('.reward').click()
           document.querySelector('#guide button')?.click()
           check(trial.wins===2?kit.moves.length===2:kit.bag.some(b=>b.o.kind==='遗物'),'use lesson')
         }else $('skip').click()
       }
     }
     travelTo(step,0)
     check(trial.city.step===step+1,'no return')
     Math.random=saved
   }
   check(trial.phase==='complete'&&trial.wins>=2&&trial.city.points>0,'north gate')
   check(trial.city.ending===['solo','bus','child','silent','solo'][route]&&document.querySelector('.ending'),'ending '+route)
   const total=trial.city.points+config.chapter.clearPoints
   $('restart').click()
   check($('again')&&$('app').innerText.includes(total+' 积分'),'return to space')
   if(route<4)$('again').click()
 }
""",470,900)
