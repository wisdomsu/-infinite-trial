// Local M4 preview. Resolve the opening before the first Fight is created.
let opening=null
function openChapter(i){
  if(trial)return
  opening={role:i}
  newTrial(i,null,true)
  index=i
  kit=trial.kit
  scene('start')
}
function pathButton(o,j){
  const a=config.角色[opening.role]
  const ok=qualifies(a,o)
  const hint=Object.entries(o.need).map(([k,n])=>labels[k]+' '+a[k]+' / '+n).join(' · ')
  return `<button class="path" ${ok?'':'disabled'} onclick="follow('${o.id}',${j})"><small>0${j+1}</small>　${esc(o.choice)}${ok?'　→':''}
    ${hint?`<span>${hint}　${ok?'可侦察':'属性不足'}</span>`:''}</button>`
}
function scene(id){
  const rows=config.prologue.filter(r=>r.id===id)
  opening.id=id
  const r=rows[0]
  trial.phase=rows.some(o=>o.enemy)?'warning':'opening'
  paintRegion('hospital')
  document.documentElement.dataset.beat=id
  storyPage('市立医院',r.title,r.text,rows.map(pathButton).join(''))
}
function storyPage(location,title,text,options){
  const a=preview(index),c=trial.city
  const bar=(label,v,max)=>`<div class="vital"><i style="width:${100*v/max}%"></i><b>${label}　${v} / ${max}</b></div>`
  const clues=[c.step<7?(c.clue==='glass'?'手电':c.clue==='phone'?'对讲机':''):'',c.flags.has('key')?'库房钥匙':'',c.unlocked?'应急窗已开':'',c.code?'通行卡':''].filter(Boolean)
  $('app').innerHTML=`<section class="chapter journey">
    <div class="traveler"><button onclick="details(index)" aria-label="查看属性">${portrait(index)}</button>
    <div><b>${esc(a.name)}</b>　<small>敏捷 ${a.agi}</small>${bar('生命',a.hp,a.maxHP)}${bar('法力',a.mp,a.maxMP)}</div>
    <button class="link" onclick="details(index)">◈<br>属性</button>
    ${trial.phase==='warning'?'':'<button class="link" onclick="openPack()">▣<br>背包</button>'}</div>
    <div class="northGoal">${opening||atBus(c)&&c.departure<2?'当前目标　赶上撤离车':'主线　活着穿过北门'}${c.help&&c.step<13?'<small>支线　营救乘客</small>':''}</div>
    ${storyFrame(location)}
    <div class="story"><small>${clues.join('　·　')||'灰石市'}　·　${c.points} 积分　${effects()}</small>
    <h1>${esc(title)}</h1><p>${esc(text)}</p>${options}</div>
    </section>`
  const strip=$('app').querySelector('.wardPanel')
  if(strip){
    const img=chapterArt.get(introPages[introScenes.length+Number(strip.dataset.sheet)])
    img.alt=strip.dataset.alt
    strip.appendChild(img)
  }
  refreshActors()
  window.scrollTo(0,0)
}
function follow(id,j){
  if(opening?.id!==id)return
  const r=config.prologue.filter(o=>o.id===id)[j]
  if(!r||!qualifies(config.角色[opening.role],r))return
  if(id==='start')trial.city.clue=r.next
  if(r.next==='bypass'){
    delete document.documentElement.dataset.beat
    opening=null
    trial.position=-1
    return showCity()
  }
  if(r.next!=='fight')return scene(r.next)
  delete document.documentElement.dataset.beat
  opening=null
  trial.routeEnemies[0]=r.enemy
  trial.phase='battle'
  window.scrollTo(0,0)
  enterStage()
}

const area=id=>config.city.areas.find(a=>a.id===id)
function initCity(){
  paintRegion('hospital')
  trial.kit.effects=[]
  trial.city={points:0,shown:new Set(),here:'hospital',path:['市立医院'],events:new Map(),flags:new Set(),step:0,departure:0}
}
function cityStage(pos){
  const c=trial.city
  const a=area(c.here)
  return {...config.stages[(c.template||a.stage)-1],id:pos+1}
}
function cityHeading(){
  return '<p>胜利 +'+fightPoints(trial.city.template||1)+' 积分　·　已获 '+trial.city.points+'　'+effects()+'</p><div class="trial-head">灰石市　/　'+esc(trial.city.path.at(-1))+'　·　'+cityStage(trial.position).kind+'</div>'
}
function travelTo(step,j){
  const c=trial.city
  if(trial.phase!=='map'||step!==c.step||atBus(c)||needsAnswer(c))return
  const dest=routeChoices(c)[j]
  if(dest?.action==="armory"&&!c.flags.has("key"))return
  if(!dest)return
  c.step++
  c.echo=''
  const q=config.chapter
  if(c.step===7&&c.help){
    c.unlocked=c.clue===(j?'glass':'phone')
    c.echo=q[c.unlocked?c.clue:'miss']
  }
  if(c.step===11&&c.help&&!j){c.code=true;c.echo=q.code}
  if(c.step===13)c.broadcast=c.help&&!!j
  if(c.step===14)c.ending=!c.broadcast?'solo':c.code?'bus':c.unlocked?'child':'silent'
  c.here=dest.region
  c.dest=dest
  c.path.push(dest.place)
  paintRegion(c.here)
  if(typeof dest.action==='number')return warningScene(dest.action,dest.place,dest.story)
  trial.phase='explore'
  c.visiting=c.here
  searchScene(dest.action)
}
function warningScene(template,title,story){
  const c=trial.city
  trial.phase='warning'
  c.template=template
  const stage=config.stages[template-1]
  const enemy=stage.pool[Math.floor(Math.random()*stage.pool.length)]
  trial.routeEnemies[trial.position+1]=enemy
  const foe=unit(config,config.敌人.find(o=>o.name===enemy))
  const warning=turns(foe,preview(index))>1?' · 敌方每轮连续行动 '+turns(foe,preview(index))+' 次':''
  storyPage(area(c.here).name,title,story,`<h3>${stage.kind==='BOSS'?'首领':stage.kind}遭遇 · ${esc(enemy)}${warning}</h3>
    <button class="primary path" id="engage" onclick="engage()">迎战 →</button>`)
}
function engage(){
  if(trial.phase!=='warning')return
  trial.position++
  trial.phase='battle'
  window.scrollTo(0,0)
  enterStage()
}
function effects(){
  return trial.kit.effects.map(x=>esc(x.name)+' · '+labels[x.stat]+(x.delta>0?' +':' ')+x.delta).join('　')
}
function packHeader(a){
  return `<div class="row"><h2>探索整备</h2><button class="link" onclick="returnPack()">返回探索</button></div><p>生命 ${a.hp}/${a.maxHP}　法力 ${a.mp}/${a.maxMP}</p>
    <p>物攻 ${a.atk}　法攻 ${a.magic}　敏捷 ${a.agi}</p><p>${effects()}</p>
    <button class="link" onclick="details(index)">◈<br>属性与技能</button><p>点击已穿戴装备卸下。技能估算以巡卫为参考。</p>`
}
function openPack(){
  if(!['map','opening','event','outcome'].includes(trial.phase))return
  trial.resume=trial.phase
  trial.phase='camp'
  workshop()
  window.scrollTo(0,0)
}
function returnPack(){
  const c=trial.city
  if(trial.resume==='opening')return scene(opening.id)
  if(trial.resume==='event'){
    trial.phase='explore'
    return searchScene(c.active)
  }
  if(trial.resume==='outcome'){
    trial.phase='outcome'
    return showOutcome()
  }
  showCity()
}
function backdrop(id){
  return `<div class="location bg-${id}"><b>${esc(area(id).name)}</b></div>`
}
const needsAnswer=c=>c.step===6&&c.help===undefined
function answerRescue(help){
  const c=trial.city
  if(trial.phase!=='map'||!needsAnswer(c))return
  c.help=help
  showCity()
}
const departureBeats=[
  ['busWait','还差两步','伸手抓住林岚'],
  ['busCrash','横冲而来的救护车','避开火焰'],
  ['busGone','北门见','沿黄色箭头出发']
]
function atBus(c){
  return !opening&&trial.phase==='map'&&c.step===0&&c.departure<departureBeats.length
}
function leaveHospital(beat){
  const c=trial.city
  if(!atBus(c)||c.departure!==beat)return
  c.departure++
  showCity()
}
function showCity(){
  const c=trial.city,a=preview(index)
  trial.phase='map'
  if(atBus(c)){
    const [key,title,action]=departureBeats[c.departure]
    return storyPage('市立医院',title,config.chapter[key],
      `<button id="busNext" class="primary path" onclick="leaveHospital(${c.departure})">${action}　→</button>`)
  }
  if(needsAnswer(c))return storyPage(c.path.at(-1),'求救广播',config.chapter.rescue,
    '<button class="path" id="help" onclick="answerRescue(true)">回应林岚，沿途设法救人</button><button class="path" id="decline" onclick="answerRescue(false)">关掉广播，只管自己撤离</button>')
  const options=routeChoices(c)
  const routes=options.map((d,j)=>{
    const locked=d.action==='armory'&&!c.flags.has('key')
    const kind=typeof d.action==='number'?config.stages[d.action-1].kind.replace('BOSS','首领')+'战 · +'+fightPoints(d.action)+' 分':d.action==='armory'?'开启武器库':d.action==='interview'?'线索或急救包':'？未知遭遇'
    return `<div class="twig"><button class="dest" data-go="${d.region}" onclick="travelTo(${c.step},${j})" ${locked?'disabled':''}>
      ${backdrop(d.region)}<strong>${esc(d.place)}</strong><small>${kind} →</small><p>${esc(d.hint)}</p></button></div>`
  }).join('')
  const required=config.chapter.crankStrength
  const crank=c.step===9&&c.help&&!c.unlocked?`<p>救护站的远程解锁杆锈死了。扳动它，就能替小满打开车尾应急窗。</p><button class="path" onclick="turnCrank()" ${a.str<required?'disabled':''}>扳动车尾备用开关 · 力量 ${a.str} / ${required}</button>`:''
  const memory=!c.help?'':c.step===6?(c.clue==='glass'?'你有手电。上小区楼顶，就能给小满照亮车尾的开窗拉环。':'带对讲机去站长值班室，接上中继台就能教小满开窗。'):c.step===10?'林岚喊道：“样品转运室有通行卡！带到广播亭，就能打开整辆车的门。”':''
  const plan=c.help&&c.step===12?(c.code?'去广播亭刷卡，能救出全车人。':c.unlocked?'去广播亭指引小满钻出应急窗，只能救她一个。':'你没有通行卡，应急窗也没开。只靠喊话，恐怕救不了人。'):''
  const final=c.step===13&&c.broadcast?(c.code?'你插入通行卡。广场上传来车门解锁的声音。':c.unlocked?'“小满，往车尾走！我在窗外接你！”':'你呼叫了三遍，频道里只有杂音。'):''
  storyPage(c.path.at(-1),['沿黄箭头北上','穿过街区','寻找物资','沿路北上','绕过路障','突破封锁线','前往天桥','渡河','抵达北岸','穿过消杀区','接近广场','穿过车队','最后的岔路','冲出北门'][c.step],
    [c.echo,options[0].departure,memory,plan,final].filter(Boolean).join('\n'),`${crank}<div class="fork">${routes}</div>`)
  for(const el of document.querySelectorAll('.dest'))el.style.setProperty('--place',cityPlate(el.dataset.go))
  window.scrollTo(0,0)
}
function searchScene(key){
  const c=trial.city,s=config.scenes.find(o=>o.id===key)
  if(trial.phase!=='explore'||!s||s.region!==c.visiting||c.events.get(key)?.done||(s.requires&&!c.flags.has(s.requires)))return
  if(!c.events.has(key)){
    let roll=Math.random()*s.events.reduce((sum,o)=>sum+o.weight,0)
    c.events.set(key,{event:s.events.find(o=>(roll-=o.weight)<0)})
  }
  const r=c.events.get(key).event
  trial.phase='event'
  c.active=key
  window.scrollTo(0,0)
  if(r.a==="自动")return resolveEvent("resultA")
  storyPage(c.path.at(-1),r.title,r.text,`<div class="pickrow">${optionCard(r,'A')}${optionCard(r,'B')}</div><p id="eventNote"></p>`)
}
function showOutcome(){
  const c=trial.city,r=c.events.get(c.active).event
  storyPage(c.path.at(-1),r.title,r.text,c.result+'<button class="path" id="continue" onclick="showCity()">继续前进 →</button>')
}
function resolveEvent(which){
  if(trial.phase!=='event'||!['resultA','resultB'].includes(which))return
  const c=trial.city,record=c.events.get(c.active)
  if(record.done)return
  const [kind,v]=record.event[which].split(':')

  const r=record.event
  if(kind==='ambush'){
    Object.assign(record,{done:true,note:'已遭遇敌人'})
    const template=area(c.here).stage
    return warningScene(template,c.path.at(-1),r.text)
  }
  let received
  let note='已放弃',icon='skip',bonus=''
  const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
  if(kind==='flag'){
    icon='flag:key'
    c.flags.add(v)
    note='已取得武器库钥匙'
  }else if(kind==='random'&&v==='state'){
    const x=pick(config.conditions)
    icon=x.delta>0?'up':'down'
    trial.kit.effects.push(x)
    note=esc(x.name)+' · '+labels[x.stat]+(x.delta>0?' +':' ')+x.delta+'（下一场战斗）'
  }else if(kind!=='skip'){
    const k=trial.kit
    let o
    if(kind==='random'){
      const pool=v==='gear'?config.equipment:v==='book'?config.item.filter(b=>b.ref&&!k.moves.includes(skillBy(b.ref))):config.item.filter(b=>b.kind==='遗物'&&!k.bag.some(x=>x.o===b))
      o=record[which]??=freshDrop(pool,k)||config.item.find(b=>b.id===1301)
    }else o=(kind==='gear'?config.equipment:config.item).find(o=>o.id===Number(v))
    if(!put(o,k)){
      record[which]=o
      record.done=true
      trial.phase='outcome'
      c.result='<p>背包已满或已有该遗物，未能收下。</p>'
      showOutcome()
      return
    }
    c.shown.add(o.id)
    received=o
    icon=o
    bonus=attrs(o)||o.details
    note='已收下'+titleOf(o)
  }
  Object.assign(record,{done:true,note})
  trial.phase='outcome'
  c.result=`<div class="find">${symbol(icon)}<h3>${esc(note)}</h3><small>${esc(bonus)}</small></div>`
  showOutcome()
  offerUse(received)
}

function lessonOffers(k,books,relics){
  const a=preview(index)
  const pool=[null,config.equipment,books,relics][trial.wins]
  function rank(o){
    const s=o.ref&&skillBy(o.ref)
    const owned=k.bag.some(b=>b.o===o)||Object.values(k.gear).includes(o)
    return Number(owned)+Number(trial.city.shown.has(o.id))+(o.type&&!qualifies(config.角色[index],o)?10:0)+
      (s?(!qualifies(a,s)?10:weaponWarning(a,s)?6:a.mp<s.cost?3:0):0)
  }
  return pool.map(o=>({o,r:rank(o),tie:Math.random()}))
    .sort((x,y)=>x.r-y.r||x.tie-y.tie).slice(0,3).map(x=>x.o)
}
function lessonText(){
  const text=[null,'装备穿上才生效。领取后可立即穿戴，也可在探索时打开背包换装。武器会替换普通攻击。',
    '学习会消耗技能书。战斗时点击技能施放，注意法力与冷却。四格满后再学习，需要永久遗忘一项。',
    '遗物放在背包里就会生效，无需穿戴，也不占技能位。丢弃后效果消失。'][trial.wins]
  trial.city.lesson=text
  return text?'<button class="link" id="lesson" onclick="showLesson()">查看'+['','装备','技能','遗物'][trial.wins]+'教学</button>':''
}
function promptCard(title,desc,visual=''){
  const d=document.createElement('dialog')
  d.id='guide'
  d.innerHTML='<h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p>'
  d.querySelector('h2').insertAdjacentHTML('afterend',visual)
  d.addEventListener('close',()=>d.remove(),{once:true})
  document.body.append(d)
  const action=(label,fn,primary=false)=>{
    const b=document.createElement('button')
    b.className=primary?'primary':'link'
    b.textContent=label
    b.onclick=()=>{d.remove();fn?.()}
    d.append(b)
  }
  d.showModal()
  return action
}
function teachTurns(){
  const n=turns(fight.p,fight.e)
  if(n<2||trial.city.taughtTurns)return
  trial.city.taughtTurns=true
  promptCard('你可以连续行动 '+n+' 次','你的敏捷 '+fight.p.agi+'，对手 '+fight.e.agi+'。敏捷达到对手的几倍，每轮就能连续行动几次。每次都可以重新选招，冷却和恢复每轮只结算一次。',diagram('我方 × '+n,'敌方 × 1','up','ambush'))('知道了',null,true)
}
function offerUse(o){
  if(!o)return
  const first=!trial.city.seen?.has(o.kind)
  ;(trial.city.seen??=new Set()).add(o.kind)
  if(o.kind==='遗物'&&first){
    promptCard('遗物已生效 · '+titleOf(o),(attrs(o)||o.details)+'。随身携带即可生效，无需穿戴。')('继续探索',null,true)
    return
  }
  if(!o.type&&!o.ref)return
  const a=preview(index),s=o.ref&&skillBy(o.ref)
  const i=kit.bag.findIndex(b=>b.o===o)
  const blocked=s?kit.moves.includes(s)?'已经学会':!qualifies(a,s)?'属性不足':'':!qualifies(config.角色[index],o)?'基础属性不足':''
  const info=s?s.details+' · '+need(s):attrs(o)+' · '+need(o)
  const oldSlots=o.type?(slotOf(o)===8?[8,9]:[slotOf(o)]):[]
  const compare=(name,item)=>'<div>'+name+(item?symbol(item)+'<b>'+esc(titleOf(item))+'</b><small>'+esc([attrs(item),item.basic?skillBy(item.basic).name+' · '+skillBy(item.basic).trait:''].filter(Boolean).join(' · '))+'</small>':'<b>空位</b>')+'</div>'
  const visual=o.type?'<div class="compare">'+oldSlots.map(j=>compare('当前'+slots[j]+(j>=8?j-7:''),kit.gear[j])).join('')+compare('新装备',o)+'</div>':diagram('技能书','主动技能',o,'ambush')
  const action=promptCard(titleOf(o),(s?info+'。':need(o)+'。')+(blocked?blocked+'，已存入背包。':s?'学习会消耗这本书。'+(weaponWarning(a,s)||''):'穿戴后生效，换下的装备放回背包。'),visual)
  const refresh=()=>trial.phase==='outcome'?showOutcome():showCity()
  if(!blocked){
    if(s){
      if(kit.moves.length===4)kit.moves.forEach((m,j)=>action('遗忘「'+m.name+'」并学习',()=>learn(i,j,refresh)))
      else action('立即学习',()=>learn(i,undefined,refresh),true)
    }else{
      const pos=slotOf(o)
      const places=pos===8?[8,9]:[pos]
      for(const j of places){
        const old=kit.gear[j]
        action(old?'替换「'+titleOf(old)+'」':'立即穿戴'+(pos===8?' · 首饰 '+(j-7):''),()=>equip(i,j,refresh),!old)
      }
    }
  }
  action(blocked?'知道了':'先放入背包')
}


const enemyArt=new Map()
function configureChapter(){
  configureMoves()
  const q=config.chapter
  config.equipment=config.equipment.filter(o=>o.theme===q.theme)
  config.item=config.item.filter(o=>o.theme===q.theme&&(!o.ref||skillBy(o.ref).theme===q.theme))
  config.规则[0].victoryMP=q.refund
  config.角色[1].agi=q.agi
  for(const [name,agi] of [['滞行感染者',q.slow],['饥饿病患',q.patient]])config.敌人.find(o=>o.name===name).agi=agi
  for(const s of config.stages)s.hp=q['hp'+s.id]
  for(const s of config.skills)if(s.id>=104&&s.id<=136)s.cost=Math.round(s.cost*q.costPercent/100)
  ;[q.heavy,q.slap,q.snack].forEach((v,i)=>skillBy(301+i).cost=v)
  Object.assign(skillBy(201),{attackrate:q.gunAtk,speed:q.gunSpeed,trait:'敏捷加成',details:'快速射击，主要依靠敏捷提高伤害。'})
  Object.assign(skillBy(202),{attackrate:q.bladeAtk,pierce:q.bladePierce,trait:'穿甲 '+q.bladePierce,details:'重斩敌人，穿透部分物理防御。'})
  Object.assign(skillBy(203),{magicrate:q.magicRate,onHitMP:q.magicMP,trait:'回蓝 '+q.magicMP,details:'魔弹命中时恢复 '+q.magicMP+' 点法力。'})
}
function endingPanel(title){
  const c=trial.city
  const [name,text]=c.ending&&fight.p.hp?config.chapter[c.ending].split('｜'):['信号中断','你倒在了'+c.path.at(-1)+'。北门在远处缓缓合拢。']
  return '<section class="trial-result ending"><div class="location"><b>'+title+' · '+trial.wins+' 胜</b></div><h1>'+esc(name)+'</h1><p>'+esc(text)+'</p>'+settlement(c)+'<button class="primary" id="restart" onclick="returnSpace()">'+(fight.p.hp?'返回无限试炼空间':'重新开始')+'</button><details><summary>查看本局战绩与构筑</summary>'+trialReport()+'</details></section>'
}


function diagram(a,b,x,y){
  return '<div class="compare"><div>'+symbol(x)+'<b>'+a+'</b></div>➜<div>'+symbol(y)+'<b>'+b+'</b></div></div>'
}
function showLesson(auto=false){
  const {city:c,wins:n,offers}=trial
  if(!c.lesson||!offers||(auto&&c.seenWin===n))return
  c.seenWin=n
  const art=[null,['放入背包','穿上装备',offers[0],'random:gear'],['消耗技能书','加入技能栏',offers[0],'ambush'],['放入背包','持续生效','random:relic','up']][n]
  promptCard(['','换上第一件装备','学习新招式','随身遗物'][n],c.lesson,diagram(...art))('选择战利品',null,true)
}


function routeChoices(c){
  return config.journey[c.step].map(d=>!c.help&&d.place==='救援广播亭'?
    {...d,place:'北门岗亭',hint:'正面突围，夺取物资',story:'岗亭里的警报突然响起。感染者循声扑向岗亭，堵住了你面前的路。'}:
    !c.help&&d.place==='样品转运室'?{...d,story:'你刚跨过调度台，一只戴着厚手套的巨掌就砸碎了桌面。'}:
    d.action==='armory'&&!c.flags.has('key')?
    {...d,place:'警局值班室',action:'police',hint:'库门上锁，翻找值班室',story:'一束手电光从门下扫过。门内有人压低声音问你是谁。'}:d)
}
function freshDrop(pool,k){
  const weight=o=>Number(trial.city.shown.has(o.id))+2*Number(k.bag.some(b=>b.o===o)||Object.values(k.gear).includes(o))
  const best=Math.min(...pool.map(weight))
  const candidates=pool.filter(o=>weight(o)===best)
  return candidates[Math.floor(Math.random()*candidates.length)]
}
function fightPoints(template){
  const q=config.chapter
  return ({普通:q.normalPoints,精英:q.elitePoints,BOSS:q.bossPoints})[config.stages[template-1].kind]
}
function settlement(c){
  return fight.p.hp?'<p class="score">首领 +'+c.gain+' 已计入战斗积分 '+c.points+'<br>完成试炼 +'+config.chapter.clearPoints+'　合计 '+(c.points+config.chapter.clearPoints)+' 积分</p>':'<p>试炼失败，本局积分未带回。</p>'
}
function returnSpace(){
  if(trial.phase==='dead')return choose()
  if(trial.phase!=='complete')return
  trial.phase='returned'
  $('app').innerHTML='<section class="comic returned">'+portal()+'<small>第 01 世界　／　灰石市</small><h1>已返回无限试炼空间</h1><p>腕带化为一道白光。脚下的圆环重新亮起，灰石市的雨声渐渐远去。</p><p class="score">本次带回 '+(trial.city.points+config.chapter.clearPoints)+' 积分</p><small>试玩版仅展示本次结算，暂不保存积分。</small><button class="primary" id="again" onclick="choose()">重新挑战灰石市</button></section>'
  window.scrollTo(0,0)
}
function portal(){
  return `<svg class="void" viewBox="0 0 600 320" aria-hidden="true">
  <defs><radialGradient id="soul"><stop stop-color="#faffee"/><stop offset=".2" stop-color="#77ffe4"/><stop offset="1" stop-color="#183452" stop-opacity="0"/></radialGradient></defs>
  <path fill="#0a1423" d="M0 0H600V320H0Z"/>
  <circle cx="300" cy="124" r="213" fill="url(#soul)"/>
  ${Array.from({length:46},(_,i)=>`<circle cx="${i*193%599}" cy="${i*i*47%284}" r="${1+i%3}" fill="#92ffe6" opacity=".5"/>`).join('')}
  <g fill="none" stroke="#bdffef"><circle cx="300" cy="123" r="83"/><circle class="orbit" cx="300" cy="123" r="98" stroke-width="8" stroke-dasharray="2 11 1 6 28 4"/>
  <path d="M0 228H600M0 268H600M300 228L24 320M300 228L576 320" opacity=".45"/>
  <ellipse cx="300" cy="273" rx="208" ry="33"/><ellipse cx="300" cy="273" rx="184" ry="28" stroke-dasharray="16 6" stroke-width="4"/></g>
  <circle cx="300" cy="123" r="42" fill="#ecfff5"/>
  <g fill="#040d18"><circle cx="300" cy="176" r="12"/><path d="M284 189L297 184L316 190L325 231L318 232L312 207L311 235L316 275H305L299 235L292 275H281L288 232L287 207L279 233L273 229Z"/></g></svg>`
}
function showIdentities(){
  $('app').innerHTML=`<div class="identities">
    <h1>选择身份</h1>
    ${config.角色.map((row,i)=>`<article>
      ${portrait(i)}
      <div class="life"><h2>${esc(row.name)}</h2>
        <p>${esc(config.chapter['bio_'+row.name])}</p>
        <button class="begin" onclick="openChapter(${i})" aria-label="选择${esc(row.name)}">以此身份进入　→</button>
      </div></article>`).join('')}
  </div>`
  window.scrollTo(0,0)
}

function teachBattle(){
  const c=trial.city
  if(c.taughtBattle)return teachTurns()
  c.taughtBattle=true
  function step(second){
    const target=document.querySelector(second?'.action.skill':'.ally button')
    if(!target||target.disabled)return teachTurns()
    const d=document.createElement('dialog')
    d.id='coach'
    const heal=second&&fight.p.move.heal&&fight.p.hp===fight.p.maxHP
    const note=second?(heal?'点亮的技能可以直接施放。你现在满血，点一下练习，不消耗法力。':
      '点击下方高亮技能立即出招，消耗 '+fight.p.move.cost+' 点法力。冷却结束后可再次使用。'):
      '点击自己的「详情」，查看属性、装备和技能。关闭面板后继续。'
    d.innerHTML='<div class="coachTip"><b>'+(second?'2 / 2　施放技能':'1 / 2　查看属性')+'</b><p>'+note+'</p></div>'
    const button=target.cloneNode(true)
    button.removeAttribute('onclick')
    button.classList.add('focusTarget')
    d.append(button)
    const place=()=>{
      const r=target.getBoundingClientRect(),tip=d.firstElementChild
      Object.assign(button.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
      tip.style.top=(r.top>tip.offsetHeight+22?r.top-tip.offsetHeight-16:r.bottom+16)+'px'
    }
    const finish=()=>{
      window.removeEventListener('resize',place)
      d.close()
      d.remove()
    }
    d.oncancel=e=>e.preventDefault()
    button.onclick=()=>{
      finish()
      if(second){
        if(!heal)target.click()
        if(!fight.over)teachTurns()
      }else{
        $('sheet').addEventListener('close',()=>{if(trial?.city===c)step(true)},{once:true})
        target.click()
      }
    }
    target.scrollIntoView({block:'center',behavior:'instant'})
    document.body.append(d)
    d.showModal()
    window.addEventListener('resize',place)
    place()
    button.focus({preventScroll:true})
  }
  step(false)
}

function showBrief(){
  $('app').innerHTML=`<section class="trialBrief">
    <header><small>首次试炼　／　灰石市</small><h1>活着穿过北门</h1></header>
    <p>三天前，灰石市爆发感染。军方已封锁全城。最后一班撤离车即将从市立医院发车。</p>
    <p>清除行动即将开始。北门是唯一的出口。</p>
    <strong>通关奖励　＋${config.chapter.clearPoints} 积分</strong>
    <button class="primary" id="deploy" onclick="enterIdentity(this)">接受试炼　→　选择身份</button></section>`
  document.querySelector('.trialBrief').style.setProperty('--place',cityPlate('gate'))
  window.scrollTo(0,0)
}
async function enterIdentity(button){
  button.disabled=true
  button.textContent='正在载入角色…'
  await artReady
  if(button.isConnected)choose()
}
// Each cut gives the left and right height of a diagonal gutter in percent.
const introScenes=[
  ['末班地铁','末班地铁遇到塌方，列车脱轨。','',[[32.3,25.5],[64.4,57.2]],'passing signal sparks'],
  ['苏醒','玻璃碎片映出无限试炼空间，腕带编号 038。','',[[28.5,23],[66.4,63]],'reflection orb'],
  ['无限试炼空间','白色光球悬在圆形金属平台上。',null,[],'coreLight'],
  ['第二次生命','腕带上的 038 亮起。三块碎片中浮现三个世界。','「通过试炼，获得积分。」\n「可兑换装备、技能及血统。」',[[27.3,18.3],[68.8,62.8]],'relicLight'],
  ['灰石市','大火吞没街道。黄色撤离车穿过浓烟。','“北门即将关闭！末班车即将发车！\n请立即前往市立医院上车！”',[[23.8,18.4],[43.2,38.3],[73.8,71.2]],'beacon'],
  ['投放','平台打开，视野穿过云层，落向医院门前的黄色大巴。','「试炼区域：灰石市。」\n「投放地点：市立医院。」',[[28.2,24.4],[65.6,61.1]],'riftLight']
]
function spaceIntro(page=0){
  const [title,alt,caption,cuts,fx]=introScenes[page]
  const last=page===introScenes.length-1
  const lines=caption??config.chapter.brief
  const panels=cuts.map(([left,right],i)=>{
    const [bottom,end]=cuts[i+1]||[100,100]
    const delay=page<2?[1,2.12][i]:1.35+i*1.55
    return `<i class="veil" style="animation-delay:${delay}s;clip-path:polygon(0 ${left}%,100% ${right}%,100% ${end}%,0 ${bottom}%)"></i>`
  }).join('')
  $('app').innerHTML=`<section class="opening ${lines?'narrated':''}">
    <div class="row"><small>序章　${page+1} / ${introScenes.length}</small><b>${esc(title)}</b></div>
    <div class="pageArt scene${page+1}">
      <img alt="">
      ${panels}
      ${fx.split(' ').map(name=>`<i class="${name}"></i>`).join('')}
    </div>
    ${lines?`<div class="introLines" aria-live="polite">${lines.split('\n').map(line=>'<span>'+esc(line)+'</span>').join('')}</div>`:''}
    <button class="primary" id="${last?'accept':'turnPage'}" onclick="if(getComputedStyle(this).visibility!=='visible')return;${last?'showBrief()':'spaceIntro('+(page+1)+')'}">${last?'查看试炼任务　→':'翻页　→'}</button>
  </section>`
  const image=chapterArt.get(introPages[page])
  image.alt=alt
  $('app').querySelector('.pageArt img').replaceWith(image)
  image.parentElement.classList.add('playing')
  const scene=image.closest('.opening')
  const next=scene.querySelector('button')
  // Match the last panel, or the final caption on the single illustration.
  const cue=Array.from(scene.querySelectorAll('.veil')).pop()||scene.querySelector('.introLines span:last-child')
  const reveal=cue?.getAnimations().find(a=>['unveil','rollIn'].includes(a.animationName))
  if(reveal){
    const {delay,duration}=reveal.effect.getTiming()
    const fade=next.animate([{opacity:0,visibility:'hidden'},{opacity:1,visibility:'visible'}],
      {delay,duration,easing:'ease',fill:'backwards'})
    if(reveal.startTime!==null)fade.startTime=reveal.startTime
  }
  window.scrollTo(0,0)
}

// Keep loaded images alive between pages, including backgrounds used by CSS.
const chapterArt=new Map()
async function loadChapter(){
  const app=$('app')
  const status=app.querySelector('[role=status]'),bar=app.querySelector('progress')
  const timeout=setTimeout(()=>fail(),90000)
  let failed=false
  function fail(){
    failed=true
    clearTimeout(timeout)
    status.textContent='资源加载未完成，请检查网络。'
    if(!app.querySelector('button'))app.querySelector('.boot').insertAdjacentHTML('beforeend','<button class="primary" onclick="location.reload()">重新加载</button>')
  }
  try{
    for(const id of Object.keys(cityImages))cityPlate(id)
    const urls=[...introPages,...cityUrls.values(),...Object.values(enemyImages)]
    const actors=oldArt?0:artIds.length
    const percent=app.querySelector('b')
    let shown=0,last=performance.now(),ready=false,completion
    const finished=new Promise(resolve=>{completion=resolve})
    function animateProgress(){
      if(failed)return
      const now=performance.now(),dt=Math.min(40,now-last)
      last=now
      const fraction=(chapterArt.size+packs.size)/(urls.length+actors)
      // Smooth irregular completions. Reserve the final stretch for validation.
      const target=ready?100:Math.min(98,4+94*fraction)
      const step=ready?Math.max(.065,(100-shown)/160):(target-shown)/340
      shown=Math.min(target,shown+dt*Math.min(.18,step))
      bar.value=shown
      percent.textContent=Math.floor(shown)+'%'
      if(shown===100)return setTimeout(completion,60)
      setTimeout(animateProgress,16)
    }
    setTimeout(animateProgress,16)
    const pictures=urls.map(url=>new Promise((resolve,reject)=>{
      const img=new Image()
      img.onerror=reject
      img.onload=()=>{
        if(!img.naturalWidth)return reject()
        chapterArt.set(url,img)
        resolve()
      }
      img.src=url
    }))
    await Promise.all([...pictures,artReady.then(()=>{
      if(packs.size!==actors)throw Error('Incomplete character art')
    })])
    if(failed)return
    clearTimeout(timeout)
    for(const [name,url] of Object.entries(enemyImages))enemyArt.set(name,chapterArt.get(url))
    configureChapter()
    ready=true
    await finished
    spaceIntro()
  }catch(error){
    console.error('Chapter loading failed',error)
    fail()
  }
}
function comicPanel(id,caption){
  const plate=({tracks:'metro',crash:'train',radio:'hospital',rail:'gate',band:'train',rescue:'gate',impact:'gate',flash:'hospital'})[id]||id
  const art=({
    tracks:'<path class="headlights" stroke="#fffbd0" stroke-width="16" d="M245 108h25m60 0h25"/><path fill="#fffad675" d="M245 108L0 180H600L355 108Z"/>',
    crash:'<path stroke="#fff9" stroke-width="3" fill="none" d="M75 0L175 46L220 41L304 94L550 0M304 94L251 152L220 210M304 94L344 145L477 167L520 215M304 94L370 75L398 36L410 0M265 68L226 96L66 122"/>',
    blackout:'<path opacity=".45" fill="none" stroke="#60c8be" stroke-width="3" d="M0 92H220L241 72L263 107L286 28L304 158L327 92H600"/><path class="pulse" fill="none" stroke="#93ffea" stroke-width="4" d="M0 92H220L241 72L263 107L286 28L304 158L327 92H600"/>',
    band:'<g transform="rotate(-9 300 100)"><path fill="#d7dfcf" d="M90 46h415v98H90z"/><text x="120" y="110" font-size="50" font-family="monospace" font-weight="bold">No. 038</text>'+Array.from({length:27},(_,i)=>'<rect x="'+(355+i*5)+'" y="64" width="'+(1+i%4)+'" height="60"/>').join('')+'</g>',
    radio:'<g transform="rotate(9 320 100)" fill="#0a1321" stroke="#7b989d" stroke-width="4"><path d="M236 85V-30h10V85M220 57H380V228H220Z"/><path fill="#83dccc" d="M234 72H366V122H234Z"/><path d="M245 145H355M245 160H355M245 175H355"/><path class="pulse" stroke="#19434a" fill="none" d="M242 96h21l6 -10 9 19 9 -32 8 43 9 -30 8 20 9 -10h36"/></g>',
    impact:'<path fill="#120e15" d="M50 0L160 27L243 19L278 60L320 16L368 45L432 8L599 45V0ZM235 0L254 105L271 159L280 92L299 168L299 90L327 146L317 79L338 114L318 0Z"/>'
  })[id]
  const ink=art?'<svg class="inkLayer" viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice">'+art+'</svg>':''
  const bg=id==='portal'||id==='blackout'?'none':cityPlate(plate)
  return `<div class="strip shot shot-${id}" style="--scene:${esc(bg)}">${id==='portal'?portal():ink}<b>${esc(caption)}</b></div>`
}
// Source rectangles omit the black gutters between the three horizontal panels.
function wardPanel(sheet,n){
  const [top,end,alt]=[
    [[0,487,'林岚和小满俯身唤醒你'],[504,1008,'林岚指向楼下的黄色撤离车'],[1025,1536,'走廊尽头出现感染者']],
    [[0,484,'林岚在车门边伸出手'],[501,985,'救护车撞上护栏'],[1005,1536,'车窗里的母女和墙上的黄箭头']]
  ][sheet][n]
  return `<div class="wardPanel" data-sheet="${sheet}" data-alt="${alt}" style="aspect-ratio:1024/${end-top};--offset:${-100*top/1536}%"></div>`
}
function storyFrame(location){
  const c=trial.city
  if(opening)return wardPanel(0,opening.id==='start'?0:['glass','phone'].includes(opening.id)?1:2)
  if(atBus(c))return wardPanel(1,c.departure)
  let frames

  if(!opening&&trial.phase==='map'&&needsAnswer(c))frames=[['radio','“有人听得到吗？”']]
  if(!opening&&trial.phase==='warning'&&c.step===14)frames=[['impact','砰！'],['rail','闸门卡住了！']]
  return frames?'<div class="storyShots">'+frames.map(x=>comicPanel(...x)).join('')+'</div>':'<div class="location"><b>'+esc(location)+'</b></div>'
}

function turnCrank(){
  const c=trial.city
  if(trial.phase!=='map'||c.step!==9||!c.help||c.unlocked||preview(index).str<config.chapter.crankStrength)return
  c.unlocked=true
  c.echo='你双手压下卡死的机械扳杆。电台里传来小满的声音：“妈妈，应急窗开了！”'
  showCity()
}

function drawCityEnemy(node,key,t){
  const name=fight?.e.name
  const image=enemyArt.get(name)
  if(!image?.naturalWidth)return false
  node.dataset.enemy=name
  if(node.closest('#guard')&&node.width===660){
    node.width=1122
    node.height=825
    node.style.cssText='position:absolute;width:170%;height:125%;left:-35%;bottom:-1%;aspect-ratio:auto'
  }
  const ctx=node.getContext('2d')
  ctx.save()
  ctx.clearRect(0,0,node.width,node.height)
  ctx.imageSmoothingQuality='high'
  if(node.closest('.art')){
    ctx.drawImage(image,0,0,660,660)
  }else{
    const size=({滞行感染者:570,饥饿病患:566,逃逸病患:582,追猎者:600,零号携带者:660,封锁线哨兵:660,重装清道夫:660})[name]||625
    enemyMotion(ctx,image,name,key,t,size)
  }
  ctx.restore()
  return true
}
