// M3.8 isolates trial state from the M2 equipment sandbox.
let trialMode=false,trial=null,instantTrial=false
function modeBar(){
  const n=config.stages.length
  return '<div class="modes"><button aria-pressed="'+!trialMode+'" onclick="switchMode(false)">单场测试</button>'+
    '<button id="trial-mode" aria-pressed="'+trialMode+'" onclick="switchMode(true)">连续试炼 · '+n+' 场</button></div>'
}
function switchMode(enabled){
  trialMode=enabled
  choose()
}
function trialBrief(){
  return '<p>生化末日 · 突围隔离区。每局随机抽取普通敌人，死亡后从头开始。</p>'+route(0)+
    '<p class="trial-note">生命跨场保留，战后恢复最大法力的'+config.规则[0].victoryMP+'%，技能冷却与闪躲重置。每场胜利后可挑选一件奖励，或放弃领取。单场测试的物品不会带入。</p>'+
    '<label class="quick"><input id="quick" type="checkbox" onchange="instantTrial=this.checked" '+(instantTrial?'checked':'')+'> 跳过战斗动画</label>'
}
function route(position){
  return '<div class="route">'+config.stages.map((stage,i)=>{
    const cls=i<position?'cleared':i===position?'current':''
    return '<span class="'+cls+'"><b>'+(i<position?'✓':stage.id)+'</b>'+stage.kind+'</span>'
  }).join('')+'</div>'
}
function newTrial(i,firstEnemy=null,chapter=false){
  if(!trialMode||trial)return
  const routeEnemies=[]
  for(const {pool} of config.stages){
    const choices=pool.length>1?pool.filter(n=>n!==routeEnemies.at(-1)):pool
    routeEnemies.push(!routeEnemies.length&&firstEnemy?firstEnemy:choices[Math.floor(Math.random()*choices.length)])
  }
  trial={history:[],aid:{hp:0,mp:0},routeEnemies,role:i,position:0,wins:0,phase:'battle',kit:{gear:{},bag:[],moves:[unit(config,config.角色[i]).move]}}
  if(chapter){initCity();return}
  enterStage()
}
function stageOpponent(pos){
  const {hp}=trial.city?cityStage(pos):config.stages[pos]
  const foe=config.敌人.find(e=>e.name===trial.routeEnemies[pos])
  return hp==null?foe:{...foe,loadout:{hp,maxHP:hp}}
}
function campHeader(a,e){
  if(trial.city)return packHeader(a)
  const next=config.stages[trial.position+1]
  const order=a.agi===e.agi?'随机先手':a.agi>e.agi?'我方先手':'敌方先手'
  return '<div class="row"><h2>战间整备 · '+esc(a.name)+'</h2><button class="link" onclick="exitTrial()">退出试炼</button></div>'+
    '<p>生命 '+a.hp+' / '+a.maxHP+'　法力 '+a.mp+' / '+a.maxMP+'　敏捷 '+a.agi+'</p>'+
    '<p>物攻 '+a.atk+'　法攻 '+a.magic+'　普攻 · '+esc(a.basic?.name||'挥拳')+'</p>'+
    '<button class="link" onclick="details(index)">属性与技能</button>'+
    '<section class="intel"><div class="row"><h3>第 '+next.id+' 场 · '+next.kind+'　'+esc(e.name)+'</h3><button class="link" onclick="details(-1)">敌人详情</button></div>'+
    '<p>生命 '+e.hp+'　物攻 '+e.atk+'　物防 '+e.defPhys+'　法防 '+e.defMagic+'　敏捷 '+e.agi+'</p>'+
    '<p>'+order+' · 每轮我方 '+turns(a,e)+' 动，敌方 '+turns(e,a)+' 动　'+esc(e.move?.name||'仅普攻')+'</p>'+
    (next.kind!=='普通'&&e.move?'<p class="threat">'+esc(e.move.details)+'　'+esc(effect(e,a))+'</p>':'')+
    (next.kind==='BOSS'?'<p class="threat">连续行动 · 敏捷达到对方的两倍，每轮可连续行动两次。'+(turns(e,a)>1?'当前首领每轮连动，提升敏捷至 '+(Math.floor(e.agi/2)+1)+' 可避免。':'当前敏捷已避免首领连动。')+'</p>':'')+
    '<button class="primary" id="advance" onclick="advanceTrial()">进入第 '+next.id+' 场 →</button></section>'
}
function enterStage(){
  index=trial.role
  frames=[]
  const data=prepared(index,trial.kit)
  const foe=stageOpponent(trial.position)
  fight=new Fight({...data,敌人:[foe]},index,Math.random,capture)
  replay()
  if(trial.city&&fight.e.phaseMove&&!instantTrial)bossArrival()
  else if(trial.city)teachBattle()
}
function trialHeading(){
  if(trial.city)return cityHeading()
  const stage=config.stages[trial.position]
  return '<div class="row trial-head"><b>第 '+stage.id+' / '+config.stages.length+' 场　'+stage.kind+'</b><small>已击败 '+trial.wins+' 名对手</small></div>'+route(trial.position)
}
function trialResult(){
  const {position}=trial
  const next=trial.city?trial.city.here!=='gate':config.stages[position+1]
  if(trial.phase==='battle'){
    if(trial.city)trial.kit.effects=[]
    const p=fight.p
    const base=Math.round(p.maxMP*config.规则[0].victoryMP/100)
    trial.refund=p.hp?Math.min(p.maxMP-p.mp,base+(p.winMP||0)):0
    p.mp+=trial.refund
    fight.stats.mp+=trial.refund
    trial.history.push({...fight.stats,rounds:fight.n,enemy:fight.e.name,stage:position+1,won:fight.p.hp>0})
    if(fight.p.hp){
      trial.wins++
      if(trial.city){
        const c=trial.city
        c.gain=fightPoints(c.template||1)
        c.points+=c.gain
      }
      trial.kit.resources={hp:fight.p.hp,mp:fight.p.mp}
    }
    trial.offers=fight.p.hp&&next?rollRewards(trial.kit):null
    if(trial.city)trial.offers?.forEach(o=>trial.city.shown.add(o.id))
    trial.phase=!fight.p.hp?'dead':next?'won':'complete'
  }
  const title={dead:'试炼失败',won:'本场胜利',complete:'试炼通关'}[trial.phase]
  const advance=trial.phase==='won'
  if(trial.city&&!advance)return endingPanel(title)
  return '<section class="trial-result"><h2>'+title+' · '+trial.wins+(trial.city?' 胜':' / '+config.stages.length)+'</h2>'+
    (trial.city?'<b class="score">胜利 +'+trial.city.gain+' 积分　累计 '+trial.city.points+'</b>':'')+
    (advance?'<p>战后回蓝 +'+trial.refund+' MP</p><p>下场继承　生命 <b>'+fight.p.hp+' / '+fight.p.maxHP+'</b>　法力 <b>'+fight.p.mp+' / '+fight.p.maxMP+'</b></p>'+
      '<small>技能冷却和闪躲状态将重置</small>' +rewardPanel():
    '<p>'+esc(fight.p.name)+(fight.p.hp?(trial.city?' 跨过北门，坐进了最后一个空座。调度员的声音从头顶传来：“三十八号，欢迎回来。”车窗里的你终于睁开了眼。':' 已完成全部挑战。'):' 倒在了第 '+(position+1)+' 场。')+'</p>'+trialReport()+'<button class="primary" id="restart" onclick="choose()">重新选择身份</button>')+'</section>'
}
function advanceTrial(){
  if(trial?.phase!=='camp'||trial.offers||frames.length||!fight.over||!fight.p.hp)return
  if(trial.city)return
  trial.phase='battle'
  trial.position++
  enterStage()
}
function exitTrial(){
  if(trial && !['dead','complete'].includes(trial.phase) && !confirm('退出会结束本局试炼，确定退出吗？'))return
  choose()
}

function rollRewards(k){
  const pick=list=>list[Math.floor(Math.random()*list.length)]
  const early=trial.position<3,a=fight.p
  const owned=o=>k.bag.some(b=>b.o===o)||Object.values(k.gear).includes(o)
  const prefer=(list,test)=>list.some(test)?list.filter(test):list
  const gear=early?prefer(config.equipment,o=>qualifies(config.角色[index],o)):config.equipment
  const books=config.item.filter(o=>o.kind==='技能书'&&!k.moves.includes(skillBy(o.ref)))
  const usable=books.filter(o=>{
    const s=skillBy(o.ref)
    return qualifies(a,s)&&!weaponWarning(a,s)&&a.mp>=s.cost
  })
  const relics=config.item.filter(o=>o.kind==='遗物'&&!owned(o))
  const meds=config.item.filter(o=>o.kind==='消耗品'&&canUse(o,a))
  if(trial.city && trial.wins<=3)return lessonOffers(k,books,relics)
  if(trial.city)return [freshDrop(gear,k),freshDrop(books,k),freshDrop(meds.length&&Math.random()<.35?meds:relics,k)||freshDrop(meds,k)].filter(Boolean)
  const first=pick(prefer(gear,o=>!owned(o)))
  const second=pick(prefer(early?usable:books,o=>!owned(o)))||pick(relics)
  const third=pick(meds.length&&Math.random()<.35?meds:relics.filter(o=>o!==second))
  return [first,second,third].filter(Boolean)
}
function canUse(o,a){
  return (o.healHP>0&&a.hp<a.maxHP)||(o.healMP>0&&a.mp<a.maxMP)
}
function aidText(o){
  return [o.healHP?'生命 +'+o.healHP:'',o.healMP?'法力 +'+o.healMP:''].filter(Boolean).join(' · ')
}
function useAid(i){
  if(trial?.phase!=='camp'||kit!==trial.kit)return
  const o=kit.bag[i]?.o,a=preview(index)
  if(o?.kind!=='消耗品'||!canUse(o,a))return
  const hp=Math.min(a.maxHP-a.hp,o.healHP),mp=Math.min(a.maxMP-a.mp,o.healMP)
  trial.aid.hp+=hp
  trial.aid.mp+=mp
  kit.resources={hp:a.hp+hp,mp:a.mp+mp}
  consume(i)
  workshop('已使用'+o.name+' · '+aidText({healHP:hp,healMP:mp}))
}
function rewardCard(o,i){
  const s=o.ref?skillBy(o.ref):null
  const quality=s?.quality||o.quality
  const label=o.type?slots[slotOf(o)]:o.kind
  const desc=s?[s.details,summary(s,fight.p,fight.e),s.cost+' MP · 冷却 '+s.rounds+' 轮']:
    [o.kind==='消耗品'?aidText(o):attrs(o),o.basic?'普攻 · '+skillBy(o.basic).name:o.details]
  const reason=s?(!qualifies(fight.p,s)?'属性不足':trial.kit.moves.includes(s)?'已学习':weaponWarning(fight.p,s)):
    o.type&&!qualifies(config.角色[index],o)?'基础属性不足':''
  if(s||o.type)desc.push('要求 · '+need(s||o))
  return '<button class="reward q'+(quality||'固定')+'" onclick="claimReward('+i+')">'+
    '<span class="reward-type">'+(glyph(o)||'<span class="relic-mark">'+(o.kind==='消耗品'?'✚':'◆')+'</span>')+label+(quality?' · '+gradeName[quality]:'')+'</span>'+
    '<b>'+esc(titleOf(o))+'</b>'+desc.filter(Boolean).map(t=>'<small>'+esc(t)+'</small>').join('')+
    (reason?'<small class="warning">'+esc(reason)+'，可先收下</small>':'')+
    '<strong>领取 →</strong></button>'
}
function rewardPanel(){
  const {offers,kit:k}=trial
  const bag='<details class="trial-bag"><summary>本局背包　'+k.bag.length+' / '+capacity+'</summary>'+
    (k.bag.map(({o,count})=>'<p>'+esc(titleOf(o))+' × '+count+'　'+esc(attrs(o)||o.details)+'</p>').join('')||'<p>暂无物品</p>')+'</details>'
  if(offers)return (trial.city?lessonText():'')+'<h3>选择一件战利品</h3><div class="rewards">'+offers.map(rewardCard).join('')+'</div>'+
    '<p id="reward-note"></p><button id="skip" class="link" onclick="claimReward(-1)">放弃本次奖励</button>'+bag

}
function claimReward(i){
  if(trial?.phase!=='won'||!trial.offers||frames.length)return
  if(i!==-1){
    const o=trial.offers[i]
    if(!o)return
    if(!put(o,trial.kit)){
      $('reward-note').textContent='背包已满或已拥有该遗物，请重新选择。'
      return
    }
  }
  const received=trial.offers[i]
  trial.offers=null
  trial.phase='camp'
  kit=trial.kit
  if(trial.city){showCity();return offerUse(received)}
  workshop()
  window.scrollTo(0,0)
}

function trialReport(){
  const {history,aid,kit:k}=trial
  const sum=key=>history.reduce((n,b)=>n+b[key],0)
  const metric=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>'
  const group=(name,items)=>'<div class="build-line"><strong>'+name+'</strong><div>'+
    (items.map(o=>'<span class="q'+(o.quality||'固定')+'">'+esc(titleOf(o))+'</span>').join('')||'<small>无</small>')+'</div></div>'
  const rows=history.map(b=>'<tr><td>'+b.stage+' · '+esc(b.enemy)+(b.won?'':' <em>败</em>')+'</td><td>'+b.rounds+'</td><td>'+b.dealt+'</td><td>'+b.taken+'</td><td>'+b.hp+'</td></tr>').join('')
  return '<div id="report"><div class="metrics">'+metric('击败敌人',trial.wins)+metric('总轮数',sum('rounds'))+
    metric('造成伤害',sum('dealt'))+metric('承受伤害',sum('taken'))+metric('恢复生命',sum('hp')+aid.hp)+
    metric('恢复法力',sum('mp')+aid.mp)+metric('消耗法力',sum('spent'))+metric('剩余法力',fight.p.mp)+'</div>'+
    '<p>含战间补给 · 生命 +'+aid.hp+'　法力 +'+aid.mp+'。伤害与恢复仅计实际变化。</p>'+
    '<div class="row"><h3>最终构筑</h3><button class="link" onclick="details(index)">属性与技能</button></div>'+
    group('装备',Object.values(k.gear))+group('技能',k.moves)+group('遗物',k.bag.filter(b=>b.o.kind==='遗物').map(b=>b.o))+
    '<h3>逐场战绩</h3><table><thead><tr><th>对手</th><th>轮数</th><th>伤害</th><th>承伤</th><th>回血</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
}
