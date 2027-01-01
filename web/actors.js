// Angles in degrees from downward vertical, positive towards the opponent.
// pelvis, lean, head, near/far upper arm & forearm, near/far thigh & shin.
const rests=[
 [96,117,-5,9,-44,147,20,-9,-20,-18,29,8],
 [88,114,8,-12,-39,52,58,137,-8,-14,36,-4],
 [79,133,24,12,6,85,22,160,-5,-46,57,10],
 [83,129,22,-7,-28,14,64,49,-34,-31,59,13]
]
const windups=[
 [95,134,-25,29,-78,149,42,116,-26,-35,53,11],
 [86,131,-12,9,-102,-94,70,84,-16,-48,58,18],
 [85,124,27,17,8,77,21,170,-4,-35,45,5],
 [78,156,32,19,-70,-39,19,69,-25,-62,82,17]
]
const strikes=[
 [97,138,32,-26,83,98,-33,143,-45,-33,64,20],
 [93,139,34,-17,81,99,-86,-55,-40,-44,69,23],
 [90,117,-5,-34,22,137,64,170,-9,-20,32,5],
 [87,123,39,-17,82,80,78,64,-70,-58,66,-48]
]
const kneel=[91,158,39,32,8,27,46,-12,-6,-95,83,3]
const fallen=[100,187,-89,-9,-98,-89,55,87,82,88,39,117]
const mixPose=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function sequence(keys,t){
  for(let i=1;i<keys.length;i++){
    const [start,a]=keys[i-1],[end,b]=keys[i]
    if(t<=end)return mixPose(a,b,(t-start)/(end-start))
  }
  return keys.at(-1)[1]
}
function actor(i,dead=false){
  return `<canvas class="sprite sprite${i}" width="660" height="660" data-kind="${i%4}" data-state="${dead?'dead':'idle'}" aria-hidden="true"></canvas>`
}
function renderActor(node,pose,prop=true,closed=false,swing=0){
  const i=Number(node.dataset.kind),worker=i===0,girl=i===1,gamer=i===2,bot=i===3
  const ink='#161526',skin=worker?'#cf8455':'#ffbf92',paper='#ffedcf'
  const color=['#ed7323','#ee4b81','#139993','#b7b6aa'][i]
  const dark=['#953b24','#992651','#066062','#525967'][i]
  const light=['#ffcd58','#ff95ac','#62dfc4','#fff2cf'][i]
  const [x,y,lean,tilt,a,b,d,e,u,v,j,k]=pose
  const c=node.getContext('2d'),rad=Math.PI/180
  c.resetTransform();c.clearRect(0,0,660,660)
  c.setTransform(bot?-2.84:3,0,0,bot?2.84:3,bot?608:30,bot?52:24)
  c.lineJoin='round';c.lineCap='round'
  function path(points,fill,line=3){
    const p=new Path2D(points)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=ink;c.lineWidth=line;c.stroke(p)}
  }
  function local(px,py,angle,fn){
    c.save();c.translate(px,py);c.rotate(angle*rad);fn();c.restore()
  }
  function point(px,py,angle,len){
    return [px+Math.sin(angle*rad)*len,py+Math.cos(angle*rad)*len]
  }
  function segment(px,py,angle,len,width,fill,trim){
    local(px,py,-angle,()=>{
      c.scale(width/12,len/40)
      path('M-11 -4L2 -9 13 -3 11 19 14 28 9 43 -9 44 -13 30Z',fill)
      path('M-10 0L-4 16 6 23 -5 21 2 32 9 41 -9 41Z',ink,0)
      if(trim)path('M-10 28L11 25 10 31 -9 35Z',trim,0)
    })
    return point(px,py,angle,len)
  }
  function leg(near,thigh,shin){
    const knee=segment(x+(near?-9:9),y,thigh,40,bot?19:girl?13:17,near?'#414052':'#2a2b3e',near?color:null)
    const foot=segment(...knee,shin,bot?31:40,bot?17:13,bot?dark:'#353548',bot?light:color)
    local(...foot,closed?-65:0,()=>{
      path('M-11 -6H7L14 0 25 4 26 10H-12Z',worker?'#925136':ink)
      path('M-11 6L24 4 25 9H-11Z',paper,1)
      path('M-4 -4L9 -1 0 3Z',color,0)
    })
  }
  function arm(near,upper,lower){
    const shoulder=point(x,y,180-lean,bot?50:46)
    const reach=near&&!closed?Math.max(0,Math.min(1,(upper-45)/35)):0
    shoulder[0]+=near?-16+reach*(bot?14:26):17
    shoulder[1]+=reach*7
    const elbow=segment(...shoulder,upper,bot?35:30,bot?17:girl?11:14,near?color:dark,light)
    const hand=segment(...elbow,lower,bot?32:29,bot?17:girl?10:12,worker?skin:near?color:dark,bot?'#fc463b':ink)
    local(...hand,-lower,()=>{
      if(girl&&lower>95&&upper<75&&!closed){
        path('M-7 -3L-9 8 -6 14 -4 25 0 25 0 13 6 21 10 19 6 9 9 1 6 -3Z',skin,2)
        path('M-8 7L-2 8M-8 3L-2 4',null,1.5)
      }else if(girl&&lower>95&&!closed){
        path('M-6 -3L-8 6 -18 14 -14 17 -6 13 -6 23 3 26 8 18 6 -2Z',skin,2)
        path('M-5 15L-1 21M0 14L4 19',null,1.4)
      }else{
        path('M-10 -4L6 -6 12 2 8 14 -6 15 -12 7Z',bot?dark:worker?'#59433d':skin,2.5)
        path('M-5 7L-3 14M1 6L3 13M-10 4L0 1 4 5',null,1.7)
      }
    })
    return hand
  }
  if(!closed&&pose!==fallen){
    const height=(thigh,shin)=>40*Math.cos(thigh*rad)+(bot?31:40)*Math.cos(shin*rad)
    c.translate(0,Math.min(15,195-y-Math.max(height(u,v),height(j,k))))
  }
  leg(false,j,k);leg(true,u,v)
  const farHand=arm(false,d,e)
  local(x,y,lean,()=>{
    if(gamer)path('M-21 -53Q-48 -60 -47 -23L-49 3 -21 0Z',ink)
    path(bot?'M-35 -57L-16 -71 34 -60 44 -33 22 -8 15 7 -24 4Z':
      gamer?'M-22 -58Q16 -71 38 -35Q68 8 17 9L-27 5Q-39 -24 -22 -58Z':
      'M-28 -52L-7 -64 23 -56 28 -38 20 -8 26 4 -25 6 -20 -20Z',color)
    path('M-23 -43L-4 -24 15 -18 -4 -16 17 -6 -20 -2Z',dark,0)
    path('M-24 -5L22 -8 24 2 -22 6Z',ink,1)
    if(worker||girl){
      path('M-6 -58L12 -28 15 -56 19 -10 6 -8Z',ink,1)
      path('M-18 -53L-9 -58 3 -10 -5 -9Z',worker?light:paper,0)
      path('M-27 0L-10 -3 -9 11 -25 12Z',dark,2)
    }else if(gamer){
      path('M-28 -58Q-4 -72 24 -50L7 -39 -24 -42Z',dark)
      path('M7 -37L13 -24M15 -39L23 -29',null,2)
    }else{
      path('M-24 -42L30 -52 39 -35 9 -19Z',dark)
      path('M5 -34L30 -41 10 -27Z','#ff5348',0)
    }
    if(!bot||closed)local(bot?19:4,bot?-58:-69,tilt,()=>{
      if(bot){
        path('M-23 -10L-9 -24 20 -21 32 1 22 17 -9 13Z',color)
        path('M-8 -2L31 -4 26 8 0 9Z',ink)
        
        return
      }
      if(girl)local(-13,-18,swing,()=>{
        path('M4 4Q-32 -23 -43 5T-72 30Q-47 32 -36 20L-45 35Q-17 24 -20 7Q-15 -4 1 10Z',ink)
        path('M-9 1Q-31 -8 -39 11Q-28 0 -9 1','#583951',0)
        path('M-6 -3L4 -5 8 5 -3 10Z',color,1)
      })
      path(gamer?'M-20 -13Q5 -32 23 -11L30 8Q39 24 6 23L-16 12Z':
        'M-19 -13L13 -22 22 -9 22 0 28 5 22 7 20 20 6 22 -14 10Z',skin)
      path('M-17 -8L-6 9 14 20 2 20 -19 8Z','#ab5341',0)
      path('M-20 8L-26 -10 -19 -23 -24 -29 1 -25 10 -32 9 -25Q27 -23 25 -6L12 -15 4 -5 3 -14 -10 3 -14 -3Z',ink)
      path('M-10 -21L4 -24 -4 -18 12 -20 -10 -12Z','#484056',0)
      path('M-10 4Q-18 -6 -9 -5L-5 2',skin,2)
      path('M7 -6L21 -3 13 -2Z',ink,1)
      if(!closed)path('M10 0L21 -1 18 4 13 4Z',paper,1.5)
      path(closed?'M10 2L19 1': 'M17 0L17 3',null,2.6)
      path(girl?'M10 9Q16 15 21 9':gamer?'M12 11Q19 18 25 9Z':'M13 11L21 12',gamer?ink:null,2)
      if(girl){
        path('M5 -2L12 0 14 3Z',ink,1)
        path('M4 6L10 4 7 8Z','#ec7766',0)
      }
      if(worker){
        path('M-26 -9Q-22 -36 1 -33Q23 -32 25 -15L36 -10 34 -6 -21 -9Z','#ffb92f')
        path('M-21 -13L-4 -15 -8 -27 0 -30 4 -14 24 -13',null,2)
        path('M-5 6L10 16 22 15 19 21 7 22Z','#613a32',0)
      }
      if(girl)path('M-10 6L-8 17 -5 9Z',light,1)
      if(gamer){
        path('M-21 1Q-22 -35 11 -27M-12 -1L8 -2 24 -4 24 6 11 7 8 -2',null,3)
        path('M-21 -9L-9 -11 -4 4 -14 10 -23 5Z',dark)
        path('M-17 -3L-11 3M12 -1L16 2',null,2)
      }
    })
  })
  const nearHand=arm(true,a,b)
  if(bot&&!closed){
    local(x,y,lean,()=>local(28,-76,tilt,()=>{
      path('M-23 -10L-9 -24 20 -21 32 1 22 17 -9 13Z',color)
      path('M-8 -2L31 -4 26 8 0 9Z',ink)
      path('M-3 0L30 -2 18 6Z','#ff4937',0)
    }))
  }
  if(gamer&&prop&&tilt<0)local(...farHand,0,()=>{
    path('M-12 0L-20 13 -6 11Z','#ffc33b',1)
  })
  if(worker&&prop)local(nearHand[0],nearHand[1]-12,-5,()=>{
    path('M-41 -19H11L17 -11V0H-38Z','#b84e32')
    path('M-40 -18H12L17 -12H-36Z','#ee9455',2)
    path('M-18 -12V0M-5 -12V0',null,2)
  })
  if(gamer&&prop)local(...nearHand,-12,()=>{
    path('M-7 -15L15 -18 23 11 -5 17Z','#ffb829')
    path('M-6 -7L16 -9 18 3 -2 9Z','#e5562c',0)
    path('M2 -4L13 -1 5 5Z',paper,0)
  })
}

function paintRest(node,timeMs){
  const dead=node.dataset.state==='dead'
  if(typeof spriteFrame==='function' && spriteFrame(node,dead?'death':'idle',dead?1:timeMs))return
  const time=timeMs/1000 // legacy joint oscillator uses seconds
  const i=+node.dataset.kind
  if(node.dataset.state==='dead'){
    renderActor(node,fallen,false,true)
    return
  }
  const pose=rests[i].slice()
  const breath=Math.sin(time*[2.6,3.8,2,1.8][i]+i)
  pose[2]+=breath*1.4
  pose[3]+=breath*2
  if(i===1)pose[7]+=breath*12
  if(i===2)pose[5]+=breath*6
  renderActor(node,pose,true,false,breath*7)
}
function paintCast(node,t,heal){
  const i=+node.dataset.kind
  const rest=rests[i],wind=windups[i],strike=strikes[i]
  const pose=sequence(heal?
    [[0,rest],[.2,wind],[.42,strike],[.52,rest],[.66,strike],[.79,rest],[1,rest]]:
    [[0,rest],[.21,wind],[.29,wind],[.425,strike],[.57,strike],[.84,rest],[1,rest]],t)
  renderActor(node,pose,heal||t<.08||t>.91,false,Math.sin(t*Math.PI)*-35)
}
function fall(side){
  const fighter=$(side),node=fighter.querySelector('canvas')
  node.dataset.state='falling'
  const i=+node.dataset.kind,bot=i===3
  const recoil=rests[i].slice()
  recoil[2]-=28
  recoil[3]-=18
  const buckle=kneel.slice()
  if(bot)buckle[2]=54
  const tipping=[99,174,-37,-22,-65,-60,52,61,27,-65,61,56]
  const down=fallen.slice()
  down[1]-=7
  const duration=bot&&node.dataset.enemy?enemyDuration(node.dataset.enemy,'death'):bot?980:860
  const start=performance.now()
  return new Promise(done=>{
    let id
    const tick=()=>{
      const t=Math.min(1,(performance.now()-start)/duration)
      const pose=sequence([[0,rests[i]],[.12,recoil],[.38,buckle],[.51,buckle],
        [.65,tipping],[.78,fallen],[.86,down],[.96,fallen],[1,fallen]],t)
      if(!spriteFrame(node,"death",t))renderActor(node,pose,false,t>.28,-t*25)
      if(t<1)id=requestAnimationFrame(tick)
    }
    tick()
    if(bot&&node.dataset.enemy){
      node.animate([{filter:'brightness(1)'},{offset:.7,filter:'saturate(.76)'},{filter:'grayscale(1) brightness(.68)'}],{duration})
    }else if(bot)node.animate([{filter:'brightness(3)'},{filter:'brightness(.6)'},{filter:'brightness(2)'},{filter:'grayscale(1)'}],{duration})
    setTimeout(()=>{cancelAnimationFrame(id);done()},duration)
  })
}
function refreshActors(){
  const now=matchMedia('(prefers-reduced-motion: reduce)').matches?0:performance.now()
  document.querySelectorAll('canvas.sprite').forEach(node=>paintRest(node,now))
}
setInterval(()=>{
  if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const now=performance.now()
  document.querySelectorAll('.fighter canvas.sprite[data-state="idle"],.fitting canvas.sprite[data-state="idle"]').forEach(node=>paintRest(node,now))
},50)
