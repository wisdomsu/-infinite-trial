const round = x => Math.round(x*10000)/10000
function unit(data, row) {
  const r=data.规则[0]
  const maxHP=row.con*r.hp, maxMP=row.spi*r.mp
  return {...row,maxHP,maxMP,hp:maxHP,mp:maxMP,atk:row.str*r.atk,magic:row.int*r.magic,
    move:typeof row.skill==="number"?data.skills.find(s=>s.id===row.skill):data.技能.find(s=>s.name===row.skill), ready:1, dodge:false,...row.loadout}
}
const turns=(a,b)=>Math.max(1,Math.floor(a.agi/b.agi))
const chance=(a,b)=>Math.max(0,Math.min(1,(1.5*a.agi-b.agi)/a.agi))
// Keep fractional contributions through defense, all hits and weapon bonus.
function damage(a,b,s=a.basic){
  return Math.round(rawDamage(a,b,s))
}
function rawDamage(a,b,s=a.basic){
  if(!s?.kind)return round(Math.max(0,s?a.atk*s.power+a.agi*s.speed-b.defPhys:a.atk-b.defPhys))
  const defense=s.magicrate>s.attackrate?b.defMagic:b.defPhys
  return round((1+weaponBonus(s)/100)*s.hits*Math.max(0,s.damage+a.atk*s.attackrate+a.magic*s.magicrate+
    a.agi*s.speed-Math.max(0,defense-s.pierce)))
}
const weaponRule=s=>s?.weapon && s.weapon!=='不限'?'需装备'+s.weapon:''
const weaponBonus=s=>weaponRule(s)?s.weaponBonus||0:0
const weaponWarning=(a,s)=>a.gear?.[1]?.family===s.weapon?'':weaponRule(s)
const qualifies=(a,s)=>Object.entries(s.need||{}).every(([k,v])=>a[k]>=v)
const healing=(a,s=a.move)=>Math.round(round(a.maxHP*s.heal))
function recoverHP(a,amount){
  const gain=Math.min(a.maxHP-a.hp,Math.round(round(amount)))
  a.hp+=gain
  return gain
}

class Fight {
  constructor(data,index,random=Math.random,emit=()=>{}) {
    this.emit=emit
    this.notices=[]
    this.p=unit(data,data.角色[index])
    this.e=unit(data,data.敌人[0])
    this.random=random
    this.logs=[]
    this.stats={dealt:0,taken:0,hp:0,mp:0,spent:0}
    this.n=1
    this.first=this.p.agi===this.e.agi ? random()<.5 : this.p.agi>this.e.agi
    this.left=turns(this.p,this.e)
    this.log((this.first?this.p:this.e).name+' 先手')
  }
  get over(){return !this.p.hp||!this.e.hp}
  inflict(a,b,s){
    if(!s?.effect)return
    const {effect:key,value,duration}=s
    if(key==='止血'){
      if(a.states)delete a.states.流血
      return
    }
    const target=key==='加固'?a:b
    if(!target.hp)return
    const states=target.states??={}
    // Changes to agility only take effect between rounds.
    if(key==='加固'&&!states[key])target.armorBase=target.defPhys
    if(key==='缓速'&&!states[key])target.speedBase=target.agi
    states[key]={value,since:states[key]?.since??this.n,until:this.n+duration}
    if(key==='加固')target.defPhys=target.armorBase+value
    this.log(target.name+' · '+key+' '+duration+' 轮')
    if(target===this.p)this.notices.push(s)
  }
  wound(a,key){
    const effect=a.states?.[key]
    if(!effect||this.over)return
    const loss=Math.min(a.hp,effect.value)
    a.hp-=loss
    this.stats[a===this.p?'taken':'dealt']+=loss
    this.log(a.name+' · '+key+' −'+loss)
    this.emit(a,key,'−'+loss,this,{tick:true})
  }
  finishStates(a){
    if(!a.states)return
    if(a.states.中毒?.since<this.n)this.wound(a,'中毒')
    for(const [key,e] of Object.entries(a.states)){
      if(e.until<=this.n){
        delete a.states[key]
        if(key==='加固')a.defPhys=a.armorBase
        if(key==='缓速')a.agi=a.speedBase
      }else if(key==='缓速')a.agi=Math.max(1,a.speedBase-e.value)
    }
  }
  log(msg){
    this.logs.unshift('R'+this.n+'　'+msg)
    if(this.logs.length>60)this.logs.pop()
  }
  canCast(a,i=0){
    const s=i?a.extra?.[i-1]:a.move
    return !!s && !weaponWarning(a,s) && qualifies(a,s) && a.mp>=s.cost && (i?s.ready:a.ready)<=this.n
  }
  resolve(a,b,action){
    if(action==='dodge'){
      a.dodge=true
      this.log(a.name+' 准备闪躲下一次普攻')
      this.emit(a,'闪躲','闪躲',this)
      return
    }
    const attempted=action==='punch' && b.dodge
    const slot=['skill','skill1','skill2','skill3'].indexOf(action)
    const s=slot<0?null:slot?a.extra[slot-1]:a.move
    const name=s?.name||a.basic?.name||'挥拳'
    if(s){
      if(a===this.p)this.stats.spent+=s.cost
      a.mp-=s.cost
      if(slot)s.ready=this.n+s.rounds
      else a.ready=this.n+(s.rounds??s.cd)
      if(s.kind && (s.heal||s.restore)){
        const hp=recoverHP(a,healing(a,s)),mp=Math.min(a.maxMP-a.mp,s.restore)
        if(a===this.p){this.stats.hp+=hp;this.stats.mp+=mp}
        a.mp+=mp
        this.log(a.name+' · '+name+' 恢复 '+hp+' HP / '+mp+' MP')
        this.emit(a,name,mp?'+'+hp+' HP / +'+mp+' MP':'+'+hp,this,s)
        if(!s.damage&&!s.attackrate&&!s.magicrate&&!s.speed){
          this.inflict(a,b,s)
          return
        }
      }
      if(!s.kind&&s.heal){
        const gain=recoverHP(a,healing(a,s))
        this.log(a.name+' · '+s.name+'　恢复 '+gain+' HP')
        this.emit(a,s.name,'+'+gain,this)
        if(!s.power&&!s.speed)return
      }
    }else if(attempted){
      b.dodge=false
      if(this.random()<chance(b,a)){
        this.log(b.name+' 闪躲成功，避开'+name)
        this.emit(a,name,'避开',this,a.basic)
        this.wound(a,'流血')
        return
      }
      this.log(b.name+' 闪躲失败')
    }
    const hit=damage(a,b,s||a.basic)
    if(s?.drain){
      const gain=recoverHP(a,Math.min(b.hp,hit)*s.drain)
      if(a===this.p)this.stats.hp+=gain
      this.log(name+' 吸取 '+gain+' HP')
    }
    const onHit=(a.hitMP||0)+(a.basic?.onHitMP||0)
    if(!s&&a===this.p&&onHit){
      const gain=Math.min(a.maxMP-a.mp,onHit)
      a.mp+=gain
      this.stats.mp+=gain
      if(gain)this.log('普攻命中 · 恢复 '+gain+' MP')
    }
    this.stats[a===this.p?"dealt":"taken"]+=Math.min(b.hp,hit)
    b.hp=round(Math.max(0,b.hp-hit))
    this.log(a.name+' · '+name+'　造成 '+hit+' 伤害')
    this.inflict(a,b,s)
    this.emit(a,name,(attempted?'闪躲失败 −':'−')+hit,this,s||a.basic)
    this.wound(a,'流血')
    if(b===this.e&&b.hp&&b.phaseMove&&b.hp<=b.maxHP/2){
      b.move=b.phaseMove
      b.phaseMove=null
      b.ready=this.n
      b.enraged=true
      this.log('零号携带者狂化 · 终末毒爪')
    }
  }
  enemy(){
    for(let i=0;i<turns(this.e,this.p)&&!this.over;i++){
      const s=this.e.move
      const cast=this.canCast(this.e)&&(s.start?this.n>=s.start&&(!s.heal||this.e.hp<this.e.maxHP):this.random()<.5)
      this.resolve(this.e,this.p,cast?'skill':'punch')
    }
  }
  play(action){
    const slot=['skill','skill1','skill2','skill3'].indexOf(action)
    if(this.over || (slot<0?!['punch','dodge'].includes(action):!this.canCast(this.p,slot)) ||
      (action==='dodge'&&this.p.dodge))return
    // Only begin the round after a valid command, even when the enemy acts first.
    if(!this.first && this.left===turns(this.p,this.e)){
      this.enemy()
      if(this.over)return
    }
    this.resolve(this.p,this.e,action)
    if(this.over||--this.left>0)return
    if(this.first)this.enemy()
    if(this.over)return
    for(const a of [this.p,this.e]){
      this.finishStates(a)
      if(this.over)return
    }
    for(const a of [this.p,this.e]){
      const gain=recoverHP(a,a.regen)
      if(a===this.p){this.stats.hp+=gain;this.stats.mp+=Math.min(a.maxMP-a.mp,a.mana)}
      a.mp=Math.min(a.maxMP,a.mp+a.mana)
    }
    this.n++
    this.left=turns(this.p,this.e)
  }
}
