from check_art import run
run('skills',"""
const skills=config.skills.filter(s=>s.kind==='主动')
const board=document.createElement('div')
board.style='display:grid;grid-template-columns:repeat(3,1fr);gap:5px'
const seen=new Set()
for(let role=0;role<3;role++){
 initKit(role)
 kit.gear[1]=config.equipment[role*2]
 for(const s of skills){
   kit.gear[1]=config.equipment.find(o=>o.family===s.weapon)||config.equipment[role*2]
   const plan=choreography(s,kit.gear[1].basic)
   check(plan.hits.length===s.hits,'count '+s.id)
   const f=new Fight(prepared(role),role)
   const p=f.p,e=f.e
   const n=document.createElement('canvas');n.width=n.height=660
   n.dataset.kind=role;n.dataset.weapon=plan.weapon
   for(const ms of [0,plan.first*.5,...plan.hits,plan.length]){
     check(spriteFrame(n,plan.clip,plan.time(ms)),'clip '+s.id)
     check(Number.isFinite(plan.time(ms)),'pose time')
   }
   if(role!==s.id%3)continue
   start(role)
   fight.p.extra=[s]
   const ms=plan.flight?plan.first-plan.flight*.38:plan.first+60
   await animateMove({side:'hero',p:fight.p,name:s.name,value:plan.style==='self'?'+'+[s.heal&&healing(p,s)+' HP',s.restore&&s.restore+' MP'].filter(Boolean).join(' / '):'−'+damage(p,e,s)},{frame:ms/plan.length})
   const canvas=document.querySelector('.fx')
   const thumb=document.createElement('canvas')
   thumb.width=340;thumb.height=155
   const c=thumb.getContext('2d')
   c.fillStyle='#182439';c.fillRect(0,0,340,155)
   const field=document.querySelector('.arena').getBoundingClientRect()
   for(const actor of document.querySelectorAll('.fighter canvas')){
     const box=actor.getBoundingClientRect()
     c.drawImage(actor,(box.left-field.left)*340/field.width,(box.top-field.top)*130/field.height,box.width*340/field.width,box.height*130/field.height)
   }
   c.drawImage(canvas,0,0,340,130)
   thumb.style.order=s.id
   c.font='bold 15px sans-serif';c.fillStyle=plan.color;c.fillText(s.name,12,147)
   board.append(thumb);seen.add(s.id)
 }
}
check(seen.size===33,'gallery')
document.body.style='max-width:none;margin:0;padding:0'
document.body.replaceChildren(board)
""",1060,1850)
for skill in [104,122]:
    run('skill-'+str(skill),f'const id={skill};'+"""
    initKit(0)
    kit.gear[1]=config.equipment[0]
    const s=skillBy(id),plan=choreography(s,201)
    kit.moves.push(s);start(0)
    await animateMove({side:'hero',p:fight.p,name:s.name,value:'−22'},{frame:(plan.first-plan.flight*.42)/plan.length})
    check($('hero').querySelector('canvas').dataset.clip===plan.clip,'cast')
    """,900,820)
