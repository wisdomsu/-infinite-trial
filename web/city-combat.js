function paintEnemyImpact(c,name,x,y,r,u,color){
  c.save()
  c.translate(x,y)
  c.globalAlpha=Math.min(1,2*(1-u))
  c.strokeStyle=c.shadowColor=color
  c.shadowBlur=12
  c.lineWidth=3
  if(name==='异变裂爪'||name==='终末毒爪'){
    c.rotate(name==='异变裂爪'?-.68:.72)
    for(let j=-1;j<=1;j++){
      const k=Math.min(1,Math.max(0,u*4-.22*(j+1)))
      c.beginPath()
      c.moveTo(-1.6*r,j*17)
      c.quadraticCurveTo((k-1)*r,j*17-r*.43,(k*3.2-1.6)*r,j*17)
      c.lineWidth=7;c.stroke()
      c.strokeStyle='#fff6e8';c.lineWidth=2;c.stroke();c.strokeStyle=color
    }
  }else if(name==='腐蚀喷淋'){
    for(let j=0;j<14;j++){
      c.beginPath()
      c.arc(Math.cos(j*5)*r*u,Math.sin(j*7)*r*.6-u*r,2+j%6,0,Math.PI*2)
      c.stroke()
    }
  }else if(name==='收盾反撞'||name==='犀角冲锋'){
    for(let i=0;i<3;i++){
      c.beginPath()
      for(let j=0;j<=6;j++)c.lineTo(Math.cos(j*Math.PI/3)*r*(u+i*.23),Math.sin(j*Math.PI/3)*r*(u+i*.23))
      c.stroke()
    }
  }
  c.restore()
}
function statusRule(key,v){
  return ({流血:'每次攻击后失去 '+v+' 点生命，连动分别结算。闪躲和纯治疗不触发。',
    中毒:'从下一轮起，每轮结束失去 '+v+' 点生命，无视护甲。',
    缓速:'从下一轮起敏捷降低 '+v+'，最低为 1。影响连动与闪躲，不改变先手。',
    加固:'立即增加 '+v+' 点物防，法防不变。',
    止血:'清除自身流血。'})[key]
}
function configureMoves(){
  for(const m of config.chapter.moves){
    let s
    if(typeof m.owner==='number'){
      s=skillBy(m.owner)
      Object.assign(s,{effect:m.effect,value:m.value,duration:m.duration})
    }else{
      const actor=config.敌人.find(e=>e.name===m.owner)
      s={...m}
      config.技能.push(s)
      if(actor.cityMove)actor.phaseMove=s
      else{
        actor.cityMove=true
        actor.skill=m.name
        actor.details=actor.details.split('。')[0]+'。'+m.details
      }
    }
    if(s.effect)s.details+=' '+(s.duration?s.effect+' · '+s.duration+' 轮。':'')+statusRule(s.effect,s.value)
  }
}
function conditionBar(f){
  let html=''
  for(const a of [f.p,f.e]){
    if(a.enraged)html+='<b class="condition rage">零号 · 狂化</b>'
    for(const [key,e] of Object.entries(a.states||{})){
      const who=a===f.p?'我方':'敌方'
      const timing=f.n===e.since&&['缓速','中毒'].includes(key)?'下轮起 ':''
      const remaining=e.until-Math.max(f.n,e.since+1)+1
      html+='<button class="condition '+key+'" onclick="conditionInfo(this)" data-desc="'+statusRule(key,e.value)+'">'+who+' '+key+' · '+timing+remaining+' 轮</button>'
    }
  }
  return html?'<div class="conditions">'+html+'</div>':''
}
function conditionInfo(button){
  promptCard(button.textContent,button.dataset.desc+' 重复施加刷新时长，战后解除。')('知道了',null,true)
}
function teachCondition(s,learned){
  const c=trial.city
  if(c.conditionTaught||s.effect==='止血')return
  c.conditionTaught=true
  const target=s.effect==='加固'?'自身':'对手'
  const intro=learned?'「'+s.name+'」会给'+target+'施加'+s.effect+'。':'你受到了「'+s.name+'」的影响。'
  const ok=promptCard('特殊状态 · '+s.effect,intro+statusRule(s.effect,s.value)+' 点击战场下方的状态查看说明。重复施加刷新时长，战后全部解除。',
    '<div class="conditions"><b class="condition '+s.effect+'">'+s.effect+' · '+s.duration+' 轮</b> → 战斗结束 → 清除</div>')
  ok('知道了',null,true)
}
function bossArrival(){
  const d=document.createElement('dialog')
  d.className='arrival'
  d.innerHTML='<div class="breach"></div><img alt="零号携带者"><div class="rips"><i></i><i></i><i></i></div><div class="bossName"><small>北门封锁线　／　感染源 00</small><strong>零号携带者</strong><span>「三十七个人……你想带走哪一个？」</span></div>'
  d.querySelector('img').src=enemyArt.get('零号携带者').src
  d.oncancel=e=>e.preventDefault()
  document.body.append(d)
  d.showModal()
  setTimeout(()=>{d.remove();teachBattle()},matchMedia('(prefers-reduced-motion: reduce)').matches?1100:2950)
}
