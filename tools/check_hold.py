from check_art import run
run('hold',"""
const basic=drawWeapon
const board=document.createElement('div')
board.style='display:grid;grid-template-columns:repeat(6,170px);gap:2px'
let held=[]
drawWeapon=(c,id,...args)=>{held.push(id);return basic(c,id,...args)}
for(const i of [0,1,2]){
  initKit(i)
  const node=document.createElement('canvas')
  node.width=node.height=660;node.dataset.kind=i
  for(const weapon of [201,202,203]){
    kit.gear[1]=config.equipment.find(o=>o.basic===weapon)
    node.dataset.weapon=weapon
    for(const s of config.skills.filter(o=>o.kind==='主动'&&!weaponWarning(preview(i),o))){
      const plan=choreography(s,weapon)
      for(const u of [0,.22,.43,.63,1]){
        held=[]
        spriteFrame(node,plan.clip,u)
        check(held.length===1&&held[0]===weapon,'lost '+i+' '+weapon+' '+s.id)
      }
    }
    for(const k of ['idle','freecast','freefocus','freetoss','dodge',['freedrive','freeslap','freesnack'][i]]){

      held=[]
      spriteFrame(node,k,k==='idle'?0:.46)
      check(held[0]===weapon,'hold '+k)
      const sample=document.createElement('canvas')
      sample.width=sample.height=660;sample.style.width='170px'
      const c=sample.getContext('2d')
      c.fillStyle='#35465a';c.fillRect(0,0,660,660)
      c.drawImage(node,node.width===660?0:-220,node.width===660?0:-422)
      board.append(sample)
    }
  }
}
document.body.replaceChildren(board)
document.body.style='margin:0;padding:0;max-width:none'
""",1060,1690)
run('skill-lock',"""
 initKit(1)
 const book=config.item.find(o=>o.ref===104)
 put(book);tab='背包';workshop()
 check($('shelf').textContent.includes('需装备手枪'),'learn notice')
 window.confirm=()=>false;learn(0)
 check(kit.bag.length===1&&kit.moves.length===1,'cancel learning')
 window.confirm=()=>true;learn(0)
 check(kit.bag.length===0&&kit.moves.length===2,'learn now')
 put(config.equipment[2]);equip(0,1)
 start(1)
 check(document.querySelector('.skill1').disabled&&document.querySelector('.skill1').textContent.includes('需装备手枪'),'blocked')
 const before=JSON.stringify(fight)
 fight.play('skill1')
 check(JSON.stringify(fight)===before,'blocked cost')
 const k=kit.gear[1]
 kit.gear[1]=config.equipment[0]
 const f=new Fight(prepared(1),1)
 check(f.canCast(f.p,1),'gun allows')
 const restricted=config.skills.filter(s=>weaponRule(s))
 check(restricted.length===5,'five weapon skills')
 for(const s of config.skills){
   const raw=rawDamage(f.p,f.e,{...s,weaponBonus:0})
   check(damage(f.p,f.e,s)===Math.round(round(raw*(restricted.includes(s)?1.1:1))),'damage '+s.id)
 }
 for(const id of [114,127]){
   const skill=skillBy(id)
   check(!weaponWarning(f.p,skill)&&choreography(skill,201).clip==='freecast','left hand '+id)
 }
 choose();initKit(1);tab='技能书';workshop()
 check(!document.querySelector('.piece').textContent.includes('需装备'),'book hint')
 start(1);details(1)
 check(!$('info').textContent.includes('需装备') && $('info').textContent.includes('伤害 +10%'),'detail hint')
 $('sheet').close()
 check(!document.querySelector('.skill1').textContent.includes('需装备'),'battle hint')
 kit.gear[1]=k;start(1)
""",920,910)
