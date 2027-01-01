function arena(i,p,e,settled){
  return `<div class="arena">
    <div class="skyline"></div><div class="floor"></div>
    ${panel(p,i)}${panel(e,-1)}
    <div id="hero" data-weapon="${p.basic?.id||0}" class="fighter">${actor(i,settled&&!p.hp)}</div>
    <div id="guard" class="fighter">${actor(3,settled&&!e.hp)}</div>
  </div>`
}

// Coordinates are relative to the stage, in CSS pixels.
async function animateMove({side,name,value,p,e,skill},preview=null){
  const motion=side==='hero'&&p?.move?.name===name?({301:'大力重击',302:'扇巴掌',303:'吃零食'}[p.move.id]||name):name
  const source=$(side),enemy=side==='guard',stage=source.parentElement
  if(skill?.tick){
    const meter=stage.querySelector((enemy?'.enemy':'.ally')+' .meter')
    const a=enemy?e:p
    meter.previousElementSibling.textContent='HP　'+a.hp+' / '+a.maxHP
    meter.firstElementChild.style.width=100*a.hp/a.maxHP+'%'
    const tag=document.createElement('b')
    tag.className='woundTag'
    tag.textContent=name+' '+value
    tag.style.color=name==='流血'?'#ff7971':'#b6fb72'
    source.append(tag)
    await tag.animate([{transform:'translateY(0)'},{transform:'translateY(-32px)',opacity:0}],650).finished
    tag.remove()
    return
  }
  const heal=value.startsWith('+'),miss=value==='避开'
  const heavy=['碎门摆拳','犀角冲锋','大力重击'].includes(motion),slap=motion==='扇巴掌',leap=!heal&&['猛扑','破门重撞','侵蚀撕咬','疾袭','割喉突袭','异变裂爪','终末毒爪'].includes(name)
  const target=heal?source:$(enemy?'hero':'guard')
  const equipped=+source.dataset.weapon||0
  const action=skill??(p?.basic?.name===name?p.basic:[p?.move,...p?.extra||[]].find(s=>s?.name===name))
  const role=+source.querySelector('canvas').dataset.kind
  const plan=!enemy&&packs.get(role)?.cell===320?choreography(action,equipped):null
  const weapon=equipped
  const armed=!enemy && !heal && !slap && packs.get(role)?.cell===320
  const kind=plan?.clip||armed && (action?.magicrate>0 && action.kind!=='普攻'?'cast':({201:'shoot',202:'cut',203:'cast'})[weapon])
  const monster=enemy&&typeof enemyDuration==='function'&&cityBones[e.name]
  const spray=monster&&name==='腐蚀喷淋'
  const ranged=spray||(plan?!plan.close:kind==='shoot'||kind==='cast')
  const tint=enemy&&({中毒:'#adf549',流血:'#ff364b',缓速:'#72dcff',加固:'#ffbf47'})[skill?.effect]
  const color=tint?tint:plan?plan.color:kind==='cast'?'#5efaff':kind==='cut'?'#ffcb70':heal?'#66ffc0':miss?'#8deaff':slap?'#ff65aa':enemy?'#ff6442':'#ffbd38'
  const duration=(preview?.slow?2:1)*(monster?enemyDuration(e.name,skill?'punch':'attack'):plan?plan.length:kind?(kind==="cast"?1100:kind==="cut"?670:840):heavy||leap?1080:heal||slap?940:690)
  const canvas=document.createElement('canvas')
  canvas.className='fx'
  stage.append(canvas)
  const w=stage.clientWidth,h=stage.clientHeight
  canvas.width=w*2
  canvas.height=h*2
  const c=canvas.getContext('2d')
  c.scale(2,2)
  const x=target.offsetLeft+target.offsetWidth/2,y=target.offsetTop+target.offsetHeight/2
  const sx=source.offsetLeft+source.offsetWidth/2,sy=source.offsetTop+source.offsetHeight/2
  const r=Math.min(h*.22,w*.16)
  const dx=x-sx,dy=y-sy
  const body=source.querySelector('canvas')
  const special=weapon&&packs.get(role)?.cell===320&&(slap?'freeslap':motion==='吃零食'?'freesnack':null)
  const clip=special||kind||moveClip(body,motion)
  const victim=target.querySelector('canvas')
  const react=target!==source
  body.dataset.state='cast'
  if(react)victim.dataset.state='react'
  source.style.zIndex=3
  const move=(el,keys)=>el.animate(keys.map(([offset,x,y,filter='none'])=>({
    offset,transform:`translate(${x}px,${y}px)`,filter
  })),{duration,easing:'linear'})
  const reach=Math.sign(dx)*Math.min(Math.abs(dx)*((kind==='cut'||kind==='thrust') ? .91:.55),source.offsetWidth*((kind==='cut'||kind==='thrust') ? [ .92,.7,.72 ][role]:.56))
  const largeHero=body.dataset.kind==='0' && body.style.scale
  const largeTarget=victim.dataset.kind==='0' && victim.style.scale
  // The heavy strike arc reaches 90% of the scaled canvas height above the feet.
  const clearance=largeHero?Math.max(0,source.offsetHeight*(kind==='cut' ? .21:.18)-target.offsetTop+3):0
  const contact='translate('+(dx-reach)+'px,'+(dy+clearance)+'px)'
  const room=largeTarget?Math.max(0,target.offsetLeft-target.offsetWidth*.19-2):Infinity
  async function travel(from,to,ms){
    const motion=source.animate([{transform:from},{transform:to}],{duration:ms,easing:'ease-in-out'})
    source.style.transform=to
    await new Promise(done=>setTimeout(done,ms))
    motion.cancel()
  }
  if(react){
    if(!ranged&&!monster)await travel('none',contact,kind==='cut'?110:140)
    const recoil=Math.sign(dx)*Math.min(16,Math.abs(dx)*.12,room)
    if(plan){
      const kicks=plan.hits.flatMap((ms,j)=>{
        const span=Math.min(155,(plan.hits[j+1]??plan.length)-ms)
        return [[ms/plan.length,0,0],[(ms+span*.24)/plan.length,recoil*.7,0,'brightness(2.3)'],[(ms+span*.96)/plan.length,0,0]]
      })
      move(target,[[0,0,0],...kicks,[1,0,0]])
    }else if(!miss)move(target,[[0,0,0],[.43,0,0],[.46,recoil*.75,0,'brightness(3)'],
      [.55,recoil,0],[.62,recoil*.5,0],[.69,recoil*.75,0],[1,0,0]])
  }
  if(miss)move(target,[[0,0,0],[.28,0,0],[.46,-Math.min(r*.36,room),4,'brightness(1.4)'],[.68,-Math.min(r*.26,room),0],[1,0,0]])
  if(heavy||leap)move(stage,[[0,0,0],[.43,0,0],[.46,5,3],[.5,-5,-2],[.56,3,1],[.62,0,0],[1,0,0]])
  const tau=Math.PI*2
  function ring(radius,stroke,width){
    c.strokeStyle=stroke;c.lineWidth=width
    c.beginPath();c.arc(0,0,radius,0,tau);c.stroke()
  }
  function text(str,x,y,size,fill){
    c.font='italic 900 '+size+'px "Microsoft YaHei",sans-serif'
    c.textAlign='center';c.lineWidth=5;c.strokeStyle='#101321';c.fillStyle=fill
    c.strokeText(str,x,y);c.fillText(str,x,y)
  }
  const rect=body.getBoundingClientRect(),field=stage.getBoundingClientRect()
  const point=(px,py,free=false)=>{
    const [u,v]=heroPoint(role,px,py,weapon,free)
    return [rect.left-field.left+rect.width*u/660,rect.top-field.top+rect.height*v/660]
  }
  const [ax,ay]=enemy?[0,0]:point(469,166)
  body.aim=Math.max(-25,Math.atan2(y-ay+rect.height*.06,x-ax)*180/Math.PI)
  let revealed=false
  function revealHP(){
    if(revealed)return
    revealed=true
    for(const [selector,a] of [['.ally',p],['.enemy',e]]){
      const meter=stage.querySelector(selector+' .meter')
      if(!meter||a?.hp==null)continue
      meter.previousElementSibling.textContent='HP　'+a.hp+' / '+a.maxHP
      meter.firstElementChild.style.width=(a.maxHP?100*a.hp/a.maxHP:0)+'%'
    }
  }
  function paint(t){
    if(plan){
      const ms=t*plan.length
      spriteFrame(body,clip,plan.time(ms))
      const j=plan.hits.findLastIndex(hit=>ms>=hit)
      if(react&&j>=0){
        canvas.dataset.hit=String(j+1)
        const next=plan.hits[j+1]??plan.length
        spriteFrame(victim,'hit',Math.min(1,(ms-plan.hits[j])/Math.min(390,next-plan.hits[j])))
      }
      c.clearRect(0,0,w,h)
      paintSkill(c,plan,ms,point,body.aim,sx,sy,x,y,r)
      if(ms<plan.first-plan.flight)text(name,w/2,h*.16,21,color)
      if(j>=0){
        const final=j===plan.hits.length-1
        if(final)revealHP()
        const label=final?(j?'合计 ':'')+value:(j+1)+' 击'
        const lift=Math.min(1,(ms-plan.hits[j])/360)
        text(label,Math.max(85,Math.min(w-85,x)),Math.max(30,y-22-lift*46),label.length>6?17:24,color)
      }
      return
    }
    if(monster&&!spray){
      const [tx,ty]=enemyTravel(e.name,clip,t,dx,dy,source.offsetWidth)
      source.style.transform='translate('+tx+'px,'+ty+'px)'
    }
    if(!spriteFrame(body,clip,t)){
      if(heavy||slap||heal||leap)paintCast(body,t,heal)
      else if(+body.dataset.kind===2 && clip==='punch')paintRest(body,0)
    }
    if(miss && t>=.28)spriteFrame(victim,'dodge',(t-.28)/.72)
    else if(react && t>=.43)spriteFrame(victim,'hit',(t-.43)/.57)
    c.clearRect(0,0,w,h)
    const u=Math.max(0,(t-.43)/.57)
    if(spray)acidStream(c,sx-source.offsetWidth*.29,sy-source.offsetHeight*.12,x,y,t,r)
    if(enemy&&skill?.start&&u>0)paintEnemyImpact(c,name,x,y,r,u,color)
    if(kind)weaponFX(c,kind,weapon,t,point,x,y,r,body.aim)
    c.save()
    c.translate(x,y)
    if((kind||monster)&&!u){
      // Wind-up and projectile are anchored to the weapon.
    }else if(!u&&!heal){
      // Converging charge lines, followed by the motion trail.
      c.translate(-reach,0)
      c.strokeStyle=color;c.lineWidth=3
      for(let i=0;i<12;i++){
        c.rotate(tau/12)
        c.beginPath();c.moveTo(r*(1.3-2*t),0);c.lineTo(r*(1.6-2*t),0);c.stroke()
      }
      if(t>.22){
        c.rotate(Math.atan2(0,reach))
        for(let i=-3;i<=3;i++){
          c.fillStyle=i%2?color:'white'
          c.beginPath();c.moveTo(0,i*9);c.lineTo(Math.abs(reach)*t*1.9,i*5);c.lineTo(30,i*9+3);c.fill()
        }
      }
    }else if(heal){
      c.globalAlpha=Math.sin(t*Math.PI)
      c.save()
      c.translate(r*(.95-.7*t),r*(.18-t))
      c.rotate(t*3)
      c.fillStyle='#ffca65'
      c.beginPath();c.arc(0,0,17,0,tau);c.fill()
      ring(17,'#63361c',3)
      c.fillStyle='#6b361e'
      for(const [a,b] of [[-8,-6],[4,-9],[7,4],[-4,6]])c.fillRect(a,b,5,5)
      c.restore()
      c.save();c.scale(1,.24);ring(r*(.65+t),color,6);c.restore()
      for(let i=0;i<9;i++){
        const k=(t+i*.37)%1
        c.fillStyle=i%2?color:'white'
        const px=Math.cos(i*7)*r,py=r*(1.1-k*2.4)
        c.fillRect(px-9,py-3,18,6);c.fillRect(px-3,py-9,6,18)
      }
    }else if(miss){
      c.globalAlpha=Math.sin(t*Math.PI)
      for(let i=-2;i<=2;i++){
        c.fillStyle=i%2?color:'white'
        c.fillRect((t-1)*r*2,i*15,r*1.7,3)
      }
    }else{
      c.globalAlpha=Math.min(1,(1-u)*2)
      if(slap||leap){
        c.rotate(leap?-.9:.5)
        for(let i=-1;i<=1;i++){
          c.fillStyle=i===0?'white':color
          const k=i*18+u*30
          c.beginPath();c.moveTo(-r*1.6,k-36)
          c.quadraticCurveTo(0,k+60,r*1.5,k-38)
          c.quadraticCurveTo(0,k+24,-r*1.6,k-36);c.fill()
        }
      }
      if(heavy||leap)ring(r*(.4+u*1.65),color,8*(1-u))
      if(slap){
        c.save()
        c.rotate(-.95+u)
        c.scale(1+u,1+u)
        c.fillStyle='#fff2fa'
        c.beginPath()
        c.roundRect(-16,-6,32,30,10)
        for(let j=0;j<4;j++)c.roundRect(-16+j*8,-30+Math.abs(j-1)*4,7,32,4)
        c.fill()
        c.rotate(-.65)
        c.fillRect(-22,-16,8,24)
        c.restore()
      }
      const count=heavy?24:14
      for(let i=0;i<count;i++){
        c.rotate(tau/count)
        const d=r*(.15+u*(1+i%4*.27))
        c.fillStyle=i%3?color:'white'
        c.beginPath();c.moveTo(d,-4);c.lineTo(d+r*(1-u)*(heavy?1:.65),0);c.lineTo(d,5);c.fill()
      }
    }
    c.restore()
    const middle=w/2
    if(t<(ranged ? .30 : .52))text(name,monster?w*.74:middle,h*(monster?.23:.51),heavy?29:23,color)
    if(u>0)revealHP()
    if(u>0)text(value,Math.max(90,Math.min(w-90,x)),Math.max(34,y-10-u*54),value.length>6?18:29,color)
  }
  if(preview?.frame!=null){
    paint(preview.frame)
    return
  }
  const begin=performance.now()
  await new Promise(done=>{
    let id
    function tick(){
      const t=Math.min(1,(performance.now()-begin)/duration)
      paint(t)
      if(t<1)id=requestAnimationFrame(tick)
    }
    tick()
    setTimeout(()=>{
      cancelAnimationFrame(id)
      revealHP() // background tabs may skip the impact frame
      body.dataset.state='idle'
      paintRest(body,performance.now())
      if(react){
        victim.dataset.state='idle'
        paintRest(victim,performance.now())
      }
      canvas.remove()
      done()
    },duration)
  })
  // Both poses have been reset before the first return frame.
  if(react){
    if(!ranged&&!monster)await travel(contact,'none',170)
    source.style.transform=''
  }
  source.style.zIndex=''
}
