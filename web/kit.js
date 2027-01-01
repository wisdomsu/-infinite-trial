// Session-only test inventory. Catalogue entries are templates, never mutated.
const slots=['','武器','上衣','护手','腰带','鞋子','帽子','裤子','首饰','首饰']
// Both existing weapon types share one slot. Keep workbook IDs unchanged.
const slotOf=o=>Math.max(1,o.type-1)
const labels={str:'力量',agi:'敏捷',con:'体质',spi:'精神',int:'智力',atk:'物攻',magic:'法攻',defPhys:'物防',defMagic:'法防',maxHP:'生命',maxMP:'法力',regen:'回血',mana:'回蓝'}
const attrs=(o,op=' +')=>Object.keys(labels).filter(k=>o[k]).map(k=>labels[k]+op+o[k]).concat(o.hitMP?'普攻命中回蓝 +'+o.hitMP:'',o.winMP?'胜利回蓝 +'+o.winMP:'').filter(Boolean).join(' · ')
const need=s=>attrs(s.need,' ≥ ')||'无属性要求'
const skillBy=id=>config.skills.find(x=>x.id===id)
const titleOf=o=>o.equipmentname||o.name
const capacity=32
let kits=[],kit,tab='装备',theme='',filterSlot=0
function initKit(i){
  index=i
  kit=kits[i]??={bag:[],gear:{},moves:[unit(config,config.角色[i]).move]}
}
function bonuses(k){
  return [...Object.values(k.gear),...k.bag.filter(b=>b.o.kind==='遗物').map(b=>b.o)]
}
function prepared(i,k=kits[i]){
  if(!k)return config
  const rows=config.角色.slice(),row={...rows[i]}
  const sources=bonuses(k)
  if(k.effects)sources.push(...k.effects.map(x=>({[x.stat]:x.delta})))
  const sum=key=>sources.reduce((v,o)=>v+(o[key]||0),0)
  for(const key of ['str','agi','con','spi','int'])row[key]+=sum(key)
  row.agi=Math.max(1,row.agi)
  const a=unit(config,row)
  const loadout={gear:{...k.gear},move:k.moves[0],extra:k.moves.slice(1).map(s=>({...s,ready:1})),
    basic:skillBy(k.gear[1]?.basic),sources}
  for(const key of Object.keys(labels).slice(5))loadout[key]=Math.max(0,a[key]+sum(key))
  loadout.hitMP=sum('hitMP')
  loadout.winMP=sum('winMP')
  loadout.hp=Math.min(k.resources?.hp??loadout.maxHP,loadout.maxHP)
  loadout.mp=Math.min(k.resources?.mp??loadout.maxMP,loadout.maxMP)
  rows[i]={...row,loadout}
  return {...config,角色:rows}
}
function preview(i){
  const d=prepared(i,trial?.city||trial?.phase==="camp"?trial.kit:kits[i])
  return unit(d,d.角色[i])
}
function put(o,k=kit){
  const stack=k.bag.find(b=>b.o===o)
  if(stack && o.kind==='遗物')return false
  const open=k.bag.find(b=>b.o===o && b.count<o.stack)
  if(open)open.count++
  else if(k.bag.length<capacity)k.bag.push({o,count:1})
  else return false
  if(o.type)k.hasReceivedGear=true
  return true
}
// Commit cap reductions immediately so re-equipping cannot restore lost resources.
function clampResources(i,k){
  if(!k.resources)return
  const {hp,mp}=prepared(i,k).角色[i].loadout
  k.resources={hp,mp}
}
function consume(i){
  if(!--kit.bag[i].count)kit.bag.splice(i,1)
  clampResources(index,kit)
}
function equip(i,pos,done=workshop){
  const o=kit.bag[i].o,old=kit.gear[pos]
  if(!qualifies(config.角色[index],o)||!Number.isInteger(pos)||!slots[pos]||slotOf(o)!==Math.min(pos,8))return
  kit.gear[pos]=o
  consume(i)
  if(old)put(old)
  done()
}
function takeOff(pos){
  if(!put(kit.gear[pos]))return workshop('背包已满，请先腾出空间')
  delete kit.gear[pos]
  clampResources(index,kit)
  workshop()
}
function learn(i,pos,done=workshop){
  const s=skillBy(kit.bag[i].o.ref)
  if(!qualifies(preview(index),s)||kit.moves.includes(s))return
  if(kit.moves.length===4){
    if(pos===undefined)return workshop('请选择永久遗忘的技能',i)
    if(!confirm('遗忘「'+kit.moves[pos].name+'」并学习「'+s.name+'」？'))return
  }
  const warning=weaponWarning(preview(index),s)
  if(warning&&!confirm('「'+s.name+'」'+warning+'才能释放。当前武器不符，仍要消耗技能书学习吗？'))return
  kit.moves[pos??kit.moves.length]=s
  consume(i)
  done()
  if(trial?.city&&s.effect)teachCondition(s,true)
}
function grant(i){
  if(trial)return
  const o=stock()[i]
  workshop(put(o)?titleOf(o)+' 已放入背包':'背包已满或已有该遗物')
}
function stock(){return config.equipment.concat(config.item)}
function summary(s,a,b){
  const list=[]
  if(s.damage||s.attackrate||s.magicrate||s.speed)list.push(damage(a,b,s)+(s.magicrate>s.attackrate?' 法伤':' 物伤')+(s.hits>1?'（共'+s.hits+'段）':''))
  if(s.heal)list.push('恢复 '+healing(a,s)+' HP')
  if(s.restore)list.push('恢复 '+s.restore+' MP')
  if(s.drain)list.push('吸血 '+round(100*s.drain)+'%')
  if(s.pierce)list.push('穿防 '+s.pierce)
  return list.join(' · ')
}
function skillText(a,b,s){
  const lines=[]
  const term=(key,rate,label)=>'<span class="scale-'+key+'">'+Math.round(round(a[key]*rate))+'（'+round(rate*100)+'% × '+label+'）</span>'
  const parts=[]
  if(s?.damage)parts.push(s.damage)
  const atk=s?(s.attackrate??s.power):1
  if(atk)parts.push(term('atk',atk,'物理攻击'))
  if(s?.magicrate)parts.push(term('magic',s.magicrate,'法术攻击'))
  if(s?.speed)parts.push(term('agi',s.speed,'敏捷'))
  if(parts.length){
    const magic=s?.magicrate>s?.attackrate
    const type=magic?'法术':'物理',def=magic?b.defMagic:b.defPhys
    const hits=s?.hits||1,pierce=s?.pierce||0
    lines.push((hits>1?'每段':'')+'造成约 '+parts.join(' + ')+' 点'+type+'伤害。')
    const reduction=Math.max(0,def-pierce)
    lines.push('<span class="estimate">'+(pierce?'穿透 '+pierce+' 点'+type+'防御，':'')+
      (hits>1?'每段':'')+'减伤 '+reduction+'，'+(weaponBonus(s)?'伤害 +'+weaponBonus(s)+'%，':'')+(hits>1?hits+' 段合计':'预计造成')+
      ' <strong>'+damage(a,b,s)+'</strong> 点伤害。</span>')
  }
  if(s?.drain)lines.push('恢复实际伤害的 '+round(s.drain*100)+'%，不超过自身生命上限。')
  if(s?.heal)lines.push('最多恢复 '+term('maxHP',s.heal,'生命上限')+' 点生命。')
  if(s?.restore)lines.push('恢复 <span class="scale-magic">'+s.restore+'</span> 点法力。')
  const desc=s?.details||(s?'扑向敌人，用身体猛撞目标。':'挥拳攻击敌人。')
  return '<p class="purpose">'+esc(desc)+'</p><div class="math">'+lines.join('<br>')+'</div>'
}
function workshop(msg='',replace=-1){
  const camp=trial?.phase==='camp'
  const a=preview(index),enemy=camp&&!trial.city?unit(config,stageOpponent(trial.position+1)):config.敌人[0],row=config.角色[index]
  const btn=(t,fn,off=false,o)=>'<button class="link q'+(o?.quality||'')+'" '+(off?'disabled':'')+' onclick="'+fn+'">'+(o?.type?glyph(o):'')+esc(t)+'</button>'
  const entry=(o,i,inBag)=>{
    const skill=o.ref?skillBy(o.ref):null
    let action=''
    if(!inBag)action=btn('领取','grant('+i+')')
    else if(o.type){
      for(const p of o.type===9?[8,9]:[slotOf(o)]){
        const ok=qualifies(row,o)
        action+=btn(ok?(kit.gear[p]?'替换 '+titleOf(kit.gear[p]):'穿戴 '+slots[p]+(o.type===9?p-7:'')):'基础属性不足','equip('+i+','+p+')',!ok)
      }
    }else if(o.kind==='消耗品'&&camp){
      action=btn(canUse(o,a)?'使用':'已满','useAid('+i+')',!canUse(o,a))
    }else if(skill){
      const reason=kit.moves.includes(skill)?'已学习':!qualifies(a,skill)?'属性不足':''
      action=btn(reason||(weaponWarning(a,skill)?'先学习 · 暂不可用':'学习'),'learn('+i+')',!!reason)
    }
    if(inBag)action+=btn('丢弃','if(confirm(&quot;丢弃一件物品？&quot;)){consume('+i+');workshop()}')
    const desc=skill?skill.details+' · '+summary(skill,a,enemy)+' · '+skill.cost+' MP / '+skill.rounds+' 轮 · '+need(skill):
      [o.type?(o.basic?slots[slotOf(o)]+' · '+o.family:slots[slotOf(o)]):o.details,o.kind==='消耗品'?aidText(o):'',o.basic?skillBy(o.basic).name:'',attrs(o),o.type?need(o):''].filter(Boolean).join(' · ')
    const q=o.quality||skill?.quality
    return '<div class="piece q'+(q||'')+'">'+glyph(o)+'<b>'+esc(titleOf(o))+(inBag&&kit.bag[i].count>1?' ×'+kit.bag[i].count:'')+'</b><small>'+(q?gradeName[q]+' · ':'')+esc(o.theme)+'</small><p>'+esc(desc)+'</p>'+(skill&&weaponWarning(a,skill)?'<p class="weapon-note">当前无法释放 · '+weaponWarning(a,skill)+'</p>':'')+action+'</div>'
  }
  const tabs=['装备','技能书','遗物','背包']
  const head=camp?campHeader(a,enemy):'<div class="row"><h2>'+esc(row.name)+' · 战前整备</h2>'+btn('返回','choose()')+'</div>'+
    '<p>生命 '+a.hp+'　法力 '+a.mp+'　物攻 '+a.atk+'　法攻 '+a.magic+'　普攻 '+(a.basic?.name||'挥拳')+'</p>'+
    btn('属性与技能','details(index)')+btn('进入战斗 →','start(index)')+
    '<p>点已穿戴装备卸下 · 武器替换普攻</p><p>穿戴看基础属性 · 学习和施放看当前属性</p>'
  const worn=slots.map((v,p)=>!p?'':btn(v+' / '+(kit.gear[p]?titleOf(kit.gear[p])+' ×':'空'),'takeOff('+p+')',!kit.gear[p],kit.gear[p])).join('')
  const moves=kit.moves.map((s,j)=>btn(s.name+(weaponWarning(a,s)?' · '+weaponWarning(a,s):qualifies(a,s)?'':' · 属性不足'),replace<0?'details(index)':'learn('+replace+','+j+')',false,s)).join('')
  const bag=camp||tab==='背包'
  const tools=tabs.map((v,j)=>btn((v===tab?'◆ ':'')+v+(j===3?' '+kit.bag.length+'/'+capacity:''),'tab=[&quot;装备&quot;,&quot;技能书&quot;,&quot;遗物&quot;,&quot;背包&quot;]['+j+'];workshop()')).join('')
  const select=(key,values,current)=>'<select onchange="'+key+'=this.value;workshop()">'+values.map((v,i)=>'<option value="'+(key==='theme'?(i?v:''):i)+'" '+((key==='theme'?v===current:i==current)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
  const list=bag?kit.bag.map((b,i)=>entry(b.o,i,true)):stock().map((o,i)=>
    (o.kind||'装备')===tab&&(!theme||o.theme===theme)&&(tab!=='装备'||!+filterSlot||slotOf(o)==filterSlot)?entry(o,i,false):'').filter(Boolean)
  const view=camp?'camp':[tab,theme,filterSlot].join('-')
  const scroll=$('shelf')?.dataset.view===view?$('shelf').scrollTop:0
  $('app').innerHTML='<div class="kit">'+head+'<section>'+worn+'<h3>主动技能 '+kit.moves.length+'/4　'+esc(msg)+'</h3>'+moves+(replace>=0?btn('取消','workshop()'):'')+'</section>'+
    (camp?'<h3>本局背包 '+kit.bag.length+' / '+capacity+'</h3><p>点击已穿戴装备可卸下 · 遗物随身生效 · 补给仅限整备时使用</p>':'<h3>试玩物资 · 免费领取后在背包使用</h3>'+tools)+
    (bag?'':select('theme',['全部题材',...new Set(stock().map(o=>o.theme))],theme)+(tab==='装备'?select('filterSlot',['全部部位',...slots.slice(1,9)],filterSlot):''))+
    '<div id="shelf">'+(list.join('')||'<p>暂无物品</p>')+'</div></div>'
  if(packs.get(index)?.cell===320){
    const panel=document.createElement('div')
    panel.className='fitting'
    panel.dataset.weapon=a.basic?.id||0
    panel.innerHTML=actor(index)
    $('app').querySelector('.kit').prepend(panel)
    paintRest(panel.firstChild,0)
  }
  $('shelf').dataset.view=view
  $('shelf').scrollTop=scroll
  if(replace>=0)document.querySelector('.kit section:not(.intel) h3').scrollIntoView({block:'center'})
}
