const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let config,raw,fight,index
function portrait(i){
  return `<div class="art art${i}">${actor(i)}</div>`
}
function effect(a,b){
  const s=a.move
  return [s.heal && '恢复最多 '+healing(a)+' 生命',
    (s.power||s.speed) && '造成 '+damage(a,b,s)+' 物理伤害'].filter(Boolean).join(' · ')
}
function extraInfo(a,b){
  const skills=[a.move,...a.extra||[]].filter(s=>s?.kind)
  return skills.map(s=>'<div class="move special q'+s.quality+'"><b>'+esc(s.name)+' · '+(s.kind==='天生'?'天生':gradeName[s.quality])+'</b><small>'+s.cost+' MP · 冷却 '+s.rounds+' 轮 · '+need(s)+'</small>'+(weaponWarning(a,s)?'<p class="weapon-note">当前无法释放 · '+weaponWarning(a,s)+'</p>':'')+skillText(a,b,s)+'</div>').join('')+
    (a.sources?.some(o=>o.kind==='遗物')?'<h3>随身遗物</h3>'+a.sources.filter(o=>o.kind==='遗物').map(o=>'<p>'+esc(titleOf(o))+'　'+attrs(o)+'</p>').join(''):'')
}
function skillInfo(a,b,enemy){
  const s=a.move
  let html=`<h3>技能详情</h3><div class="move"><b>${esc(a.basic?.name||"挥拳")}</b><small>普通攻击 · 0 MP</small>
    ${skillText(a,b,a.basic)}</div>`
  if(!enemy)html+='<div class="move evade"><b>闪躲</b><small>防守 · 0 MP</small><p class="purpose">尝试闪躲敌人的下一次普通攻击。无论成败，判定后失效。无法闪躲技能。</p></div>'
  if(!s||s.kind)return html
  return html+`<div class="move special"><b>${esc(s.name)}</b><small>${s.cost} MP · ${s.cd?'冷却 '+s.cd+' 轮':'无冷却'}</small>
    ${skillText(a,b,s)}</div>`
}
function choose(){
  trial=null
  frames=[]
  fight=null
  $('app').innerHTML=modeBar()+'<h1>选择初始身份</h1>'+(trialMode?trialBrief():'<p>单场生存挑战　/　对手 · '+esc(config.敌人[0].name)+'</p>')+'<div class="roles">'+config.角色.map((row,i)=>{
    const a=trialMode?unit(config,row):preview(i),s=a.move
    return `<article>${portrait(i)}<div class="pad">
    <div class="row"><h2>${esc(a.name)}</h2><button class="link" onclick="details(${i})">属性与技能</button></div>
    <p>生命 ${a.hp}　法力 ${a.mp}　敏捷 ${a.agi}</p>
    <h3>${s?esc(s.name)+' · '+s.cost+' MP':'无技能'}</h3>
    <p>${s?.kind?summary(s,a,config.敌人[0]):s?effect(a,config.敌人[0]):''}</p>
    ${trialMode?`<button class="primary begin" onclick="newTrial(${i})">开始试炼 →</button>`:`<button class="primary" onclick="start(${i})">进入战斗 →</button><button class="prepare" onclick="initKit(${i});workshop()">战前整备 · 装备与背包</button>`}</div></article>`
  }).join('')+'</div>'
  refreshActors()
}
function details(i){
  const enemy=i===-1
  const camp=trial?.phase==='camp'||(trial?.city && ['map','event','outcome','warning','opening'].includes(trial.phase))
  const player=camp?preview(index):fight?.p
  const target=camp&&trial.city?config.敌人[0]:camp?unit(config,stageOpponent(trial.position+1)):fight?.e
  const a=enemy?target:player||(trialMode?unit(config,config.角色[i]):preview(i))
  const b=enemy?player:target||config.敌人[0]
  const stat=(label,v)=>`<div class="stat">${label}<b>${v}</b></div>`
  let html=`<div class="profile">${portrait(enemy?3:i)}<h2>${esc(a.name)}</h2></div>`
  if(enemy){
    html+='<h3>怪物介绍</h3><p>'+esc(a.details||a.name)+'</p>'
  }else{
    const equipment=trial?.city&&!trial.kit.hasReceivedGear?'':rack(a)
    html+='<div class="dossier">'+equipment+'<div><h3>基础属性</h3><div class="base">'
    for(const [k,label] of Object.entries({str:'力量',agi:'敏捷',con:'体质',spi:'精神',int:'智力'})){
      html+=stat(label,a[k])
    }
    html+='</div>'
  }
  html+='<h3>衍生属性</h3><div class="stats">'
  for(const [label,k] of [['生命上限','maxHP'],['法力上限','maxMP'],
    ['物理攻击','atk'],['法术攻击','magic'],['物理防御','defPhys'],
    ['法术防御','defMagic'],['生命恢复','regen'],['法力恢复','mana']]){
    html+=stat(label,a[k])
  }
  $('sheet').classList.toggle('player',!enemy)
  $('info').innerHTML=html+'</div>'+(enemy?'':'</div></div>')+skillInfo(a,b,enemy)+extraInfo(a,b)
  const first=$('info').querySelector('#rack button:enabled')
  if(first)inspectGear(first)
  paintRest($('info').querySelector('canvas'),0)
  $('sheet').showModal()
  $('sheet').scrollTop=0
}
let frames=[]
function capture(actor,name,value,f,skill){
  if(value==='闪躲')return // Arm only. The incoming punch carries the result.
  frames.push({side:actor===f.p?'hero':'guard',name,value,skill,p:{...f.p,states:{...f.p.states}},e:{...f.e,states:{...f.e.states}},n:f.n,logs:f.logs.slice()})
}
function start(i){
  index=i
  frames=[]
  fight=new Fight(prepared(i),i,Math.random,capture)
  replay()
}
function panel(a,i){
  const bar=(label,v,max,cls)=>`<small>${label}　${v} / ${max}</small><div class="meter ${cls}"><i style="width:${max?100*v/max:0}%"></i></div>`
  return `<section class="${i===-1?'enemy':'ally'}"><div class="row"><b>${esc(a.name)}</b>
    <button class="link" onclick="details(${i})">详情</button></div>
    ${bar('HP',a.hp,a.maxHP,'')}${bar('MP',a.mp,a.maxMP,'mp')}
    <small>${a.dodge?'闪躲 · 剩 1 次普攻':'物防 '+a.defPhys+' · 法防 '+a.defMagic}</small></section>`
}
function draw(frame){
  if(trial?.phase==='camp')return workshop()
  const f=frame||fight,{p,e}=f,s=p.move
  const result=f.over&&trial?trialResult():null
  let html=`<div class="row title"><h2>第 ${f.n} 轮　${frame?esc(frame.name):f.over?(p.hp?'挑战胜利':'挑战失败'):'剩余 '+f.left+' / '+turns(p,e)+' 动'}</h2>
    ${trial?'<button class="link" onclick="exitTrial()">退出试炼</button>':'<button class="link" onclick="choose()">重选身份</button>'}</div>
    ${arena(index,p,e,!frame)}`
  if(trial?.city&&!f.over)html+=conditionBar(f)
  if(f.over)html+=trial?result:'<button class="primary title" onclick="start(index)">再战一次</button>'
  else{
    const act=(key,label,desc,disabled=false,q="")=>`<button class="action ${key} q${q}" onclick="play('${key}')" ${disabled?'disabled':''}>${esc(label)}<small>${desc}</small></button>`
    html+='<div class="grid">'+act('punch',p.basic?.name||'挥拳',damage(p,e)+' 伤害 · '+(p.basic?.trait||'0 MP'))+
      act('dodge','闪躲',p.dodge?'仅限下次普攻':'尝试避开下次普攻',p.dodge)+'</div><div class="grid">'
    if(s&&!s.kind){
      const wait=p.ready>f.n?'还需 '+(p.ready-f.n)+' 轮':p.mp<s.cost?'法力不足':s.cd?'冷却 '+s.cd+' 轮':'无冷却'
      html+=act('skill',s.name+' · '+s.cost+' MP',effect(p,e)+' · '+wait,!fight.canCast(p))
    }
    const moves=[s,...p.extra||[]]
    moves.forEach((m,i)=>{
      if(!m?.kind)return
      const cd=(i?m.ready:p.ready)-f.n
      const state=weaponWarning(p,m)||(!qualifies(p,m)?'属性不足':cd>0?'还需 '+cd+' 轮':p.mp<m.cost?'法力不足':'冷却 '+m.rounds+' 轮')
      html+=act('skill'+(i||''),m.name+' · '+m.cost+' MP',summary(m,p,e)+' · '+state,!fight.canCast(p,i),m.quality)
    })
    html+='<div class="empty">空技能位</div>'.repeat(s?4-moves.length:4)+'</div>'
  }
  $('app').innerHTML=(trial?trialHeading():'')+html+'<section class="title"><h3>战斗记录</h3><div class="log" aria-live="polite">'+f.logs.map(msg=>'<p>'+esc(msg)+'</p>').join('')+'</div></section>'
  refreshActors()
  if(trial?.city&&trial.phase==='won')showLesson(true)
}
function play(key){
  if(frames.length)return
  const before={p:{hp:fight.p.hp},e:{hp:fight.e.hp}}
  fight.play(key)
  replay(before)
}
async function replay(before){
  const queue=frames
  if(!(trial&&instantTrial)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    while(queue.length){
      const frame=queue[0]
      // Combat resolves synchronously. Show the preceding HP until this action lands.
      draw({...frame,p:{...frame.p,hp:before.p.hp},e:{...frame.e,hp:before.e.hp}})
      before=frame
      document.querySelectorAll('.action,.arena button').forEach(b=>b.disabled=true)
      await animateMove(frame)
      if(queue!==frames)return
      if(!frame.p.hp||!frame.e.hp){
        await fall(frame.p.hp?'guard':'hero')
        if(queue!==frames)return
      }
      queue.shift()
      if(queue.length){
        const gap=frame.side===queue[0].side?140:340
        await new Promise(done=>setTimeout(done,gap))
        if(queue!==frames)return
      }
    }
  }
  frames=[]
  draw()
  if(trial?.city&&!fight.over){
    const notice=fight.notices.splice(0)[0]
    if(notice)teachCondition(notice,false)
  }
}
async function sync(){
  try{
    const res=await fetch('m1.json',{cache:'no-store'})
    if(!res.ok)throw Error()
    const next=await res.text()
    if(next!==raw){
      kits=[]
      config=JSON.parse(next)
      $('sheet').close()
      choose()
      raw=next
    }
    $('status').textContent='本机试炼　·　有效配表变化时返回身份选择'
  }catch{$('status').textContent='配置读取失败，请检查启动窗口'}
  setTimeout(sync,1000)
}
artReady.then(sync)
