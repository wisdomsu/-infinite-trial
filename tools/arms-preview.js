let busy=false,role=0
function labelSkill(btn,s){
  const reason=weaponWarning(fight.p,s)
  btn.disabled=!!reason
  btn.title=reason
  btn.textContent=s.name+(reason?' · '+reason:'')
}
function selectWeapon(id){
  if(busy)return
  const weapon=config.equipment.find(o=>o.basic===id)
  initKit(role)
  kit.gear[1]=weapon
  fight=new Fight(prepared(role),role)
  $('app').innerHTML=arena(role,fight.p,fight.e,true)
  refreshActors()
  for(const btn of document.querySelectorAll('[data-skill]')){
    const skill=skillBy(+btn.dataset.skill)
    labelSkill(btn,skill)
  }
  document.querySelectorAll('[data-role]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.role==role))
  document.querySelectorAll('[data-id]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id==id))
  $('basic').textContent=weapon.equipmentname+' · '+fight.p.basic.name
}
async function inspectMotion(spell){
  if(busy)return
  const p=fight.p,e=fight.e,s=spell?skillBy(spell===true?122:spell):p.basic
  if(weaponWarning(p,s))return
  busy=true
  p.extra=[s]
  const value=s.heal||s.restore?'+'+[s.heal&&healing(p,s)+' HP',s.restore&&s.restore+' MP'].filter(Boolean).join(' / '):'−'+damage(p,e,s)
  $('caption').textContent=s.name+'　'+(s.details||'')
  document.querySelectorAll('button').forEach(el=>el.disabled=true)
  try{
    await animateMove({side:'hero',p,name:s.name,value},{slow:$('slow').checked})
  }finally{
    busy=false
    document.querySelectorAll('button').forEach(el=>el.disabled=false)
    selectWeapon(p.basic.id)
  }
}
function details(){}
artReady.then(()=>{
  document.querySelectorAll('[data-role]').forEach(el=>el.onclick=()=>{
    role=+el.dataset.role
    selectWeapon(fight.p.basic.id)
  })
  selectWeapon(201)
  document.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>selectWeapon(+el.dataset.id))
  $('basic').onclick=()=>inspectMotion(false)
  $('spell').onclick=()=>inspectMotion(true)
  const groups=new Map()
  for(const s of config.skills.filter(s=>s.kind==='主动')){
    if(!groups.has(s.theme)){
      const group=document.createElement('div')
      group.innerHTML='<h3>'+esc(s.theme)+'</h3>'
      $('library').append(group)
      groups.set(s.theme,group)
    }
    const btn=document.createElement('button')
    btn.dataset.skill=s.id
    labelSkill(btn,s)
    btn.onclick=()=>inspectMotion(s.id)
    groups.get(s.theme).append(btn)
  }
})
