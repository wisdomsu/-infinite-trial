// Art-only adapter. Battle data, actor indices and the procedural renderer stay intact.
const packs = new Map()
const oldArt = new URLSearchParams(location.search).get('art')==='legacy'
const artIds=['worker','punk','otaku','zombie_guard']
function loadPNG(url){
  const img=new Image()
  return new Promise((ok,fail)=>{
    img.onload=()=>ok(img)
    img.onerror=fail
    img.src=url
  })
}
const artReady=Promise.all(oldArt?[]:artIds.map(async (id,i)=>{
  const hd=new URLSearchParams(location.search).get('art')!=='v1'
  const root='art/'+(hd?'hd':'v1')+'/'+id+'/'
  try{
    // Only the punk uses the large action atlas in HD. Keep the other sheets for rollback.
    const [sheet,portrait,clips,slap,parts]=await Promise.all([
      !hd || i===1?loadPNG(root+'actions.png'):null,
      loadPNG(root+'portrait.png'),
      fetch(root+'frames.json').then(r=>r.json()),
      hd && i===1?loadPNG(root+'slap.png'):null,
      hd && i===2?loadPNG(root+'parts.png'):null
    ])
    const cell=hd?320:160
    if((sheet && (sheet.width!==10*cell || sheet.height!==6*cell)) || !clips.idle || !clips.death)
      throw Error('invalid atlas')
    const idle=sheet && i!==2?buildIdle(sheet,cell,clips.idle[0],i):null
    packs.set(i,{sheet,portrait,clips,cell,slap,idle,parts:parts||portrait})
  }catch(err){console.warn(id,'美术资源缺失，使用旧绘制',err)}
}))
function spriteFrame(node,key,t=0){
  const i=+node.dataset.kind,pack=packs.get(i)
  if(i===3 && typeof drawCityEnemy==='function' && drawCityEnemy(node,key,t))return true
  if(!pack)return false
  // Extra transparent room for the extended blade or staff. Keep the feet fixed.
  const weapon=+node.closest("[data-weapon]")?.dataset.weapon||0
  const wide=i<3 && pack.cell===320 && (key==='cut'||key==='thrust'||(i>0 && key==='cast'))
  if(wide || node.dataset.wide){
    const size=wide?1100:660
    if(node.width!==size){
      node.width=node.height=size
      node.style.transform=wide?'scale('+(size/660)+')':''
      if(wide)node.dataset.wide='1'
      else delete node.dataset.wide
    }
  }
  const c=node.getContext('2d')
  // Do not play the supplied kick or snack projectile for these moves.
  const slap=i===1 && key==='slap'
  const boxer=i===2 && (key==='idle'||key==='punch')
  if(slap && !pack.slap)return false
  const portrait=node.closest('.art') && key==='idle'
  if(i===0 && !portrait && !node.style.scale){
    // Enlarge the drawing surface too, so wide attack frames keep their full reach.
    node.style.scale=workerSize.map(v=>v*1.12).join(' ')
  }
  let frame=0,row=0
  if(key!=='idle'){
    const custom=i<3 && pack.cell===320 && (key.startsWith("free")||['shoot','cut','cast','toss','drive','thrust','focus'].includes(key))
    const clip=custom?[0,16,7]:slap?[0,6,3]:pack.clips[key]
    if(!clip)return false
    const [line,count,peak]=clip
    row=line
    if(peak>0 && key!=='hit'){
      // Hit frame starts at 43% of the move, synchronized with arena.js.
      frame=t<.43?Math.floor(t*peak/.43):peak+Math.floor((t-.43)*(count-peak)/.57)
    }else frame=Math.floor(t*count)
    frame=Math.min(count-1,Math.max(0,frame))
  }
  c.save()
  c.resetTransform()
  c.clearRect(0,0,node.width,node.height)
  if(wide)c.translate(220,422.4)
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  if(i===3 && !portrait){c.translate(660,0);c.scale(-1,1)}
  if(portrait){
    if(i===2 && pack.cell===160){
      // Keep the arms within the selection card, including the tall phone crop.
      const ratio=node.parentElement.clientWidth/(node.clientWidth||660)
      const size=ratio>0 ? Math.min(660,660*ratio/.96) : 560
      c.drawImage(pack.portrait,(660-size)/2,(660-size)*.28,size,size)
    }else c.drawImage(pack.portrait,0,0,660,660)
  }
  else if(i===0 && pack.cell===320){
    if(key==='idle')frame=Math.floor(t/50)%56
    drawWorker(c,pack.portrait,key,t,weapon,node.aim||0)
  }
  else if(i===1 && pack.cell===320 && (weapon||['cast','drive','focus','toss'].includes(key)) && !['death','slap'].includes(key)){
    if(key==='idle')frame=Math.floor(t/50)%56
    drawArmedPunk(c,pack.portrait,weapon,key,t,node.aim||0)
  }
  else if(pack.cell===320 && (i===2 || i===3)){
    if(key==='idle')frame=Math.floor(t/50)%(i===2?66:74)
    if(i===2)drawGamer(c,pack.parts,key,t,pack.portrait,weapon,node.aim||0)
    else drawGuard(c,pack.parts,key,t)
  }
  else if(boxer)drawBoxer(c,pack.portrait,key==='punch',t)
  else if(key==='idle')frame=playIdle(c,pack.idle,t)
  else {
    const cell=pack.cell
    c.drawImage(slap?pack.slap:pack.sheet,frame*cell,row*cell,cell,cell,0,0,660,660)
  }
  c.restore()
  node.dataset.clip=portrait?'portrait':key
  node.dataset.frame=frame
  return true
}
function moveClip(node,name){
  const i=+node.dataset.kind
  if(name==='挥拳')return i===3?'attack':'punch'
  return {'大力重击':'heavy_strike','闪躲':'dodge','扇巴掌':'slap','吃零食':'snack','猛扑':'pounce','破门重撞':'pounce','侵蚀撕咬':'pounce','疾袭':'pounce'}[name]||'punch'
}
