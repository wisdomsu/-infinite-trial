// Pose channels follow worker.js, with a wrist angle (degrees) after reach.
const weaponRest={
  201:[321,309,3,239,248,361,192,427,243,415,165,0,-28],
  202:[321,309,3,226,253,355,273,429,245,424,147,0,-53],
  203:[321,309,3,232,254,368,268,434,241,420,158,0,-68]
}
const armedKeys={
  focus:[
    [.23,[323,330,7,220,270,333,241,435,253,385,205,0,-48]],
    [.43,[321,298,-3,222,221,340,153,438,215,385,152,0,-65]],
    [.66,[321,302,-2,221,228,340,169,434,224,388,165,0,-60]]],
  toss:[
    [.25,[288,331,-12,129,184,216,88,402,212,472,151,-8,-90]],
    [.43,[344,312,15,332,127,466,110,423,274,449,198,41,0]],
    [.62,[352,339,23,358,206,470,241,448,302,437,223,50,10]]],
  drive:[
    [.22,[285,345,-10,152,246,250,208,411,245,435,157,-15,0]],
    [.43,[368,350,24,432,220,552,203,439,280,434,204,56,0]],
    [.52,[371,354,25,437,222,555,205,438,284,433,208,59,0]]],
  thrust:[
    [.24,[287,340,-9,143,257,248,245,391,241,441,164,-10,-6]],
    [.43,[365,344,23,423,228,548,219,442,270,421,184,59,-6]],
    [.53,[367,349,23,425,230,550,221,441,269,417,182,61,-6]]],
  shoot:[
    [.18,[316,319,1,261,238,390,176,420,240,395,177,12,-33]],
    [.31,[327,314,6,339,205,469,166,436,248,445,179,31,0]],
    [.36,[327,314,6,339,205,469,166,436,248,445,179,31,0]],
    [.43,[307,315,-1,298,220,419,147,421,238,398,168,24,-14]],
    [.57,[323,315,5,331,206,460,168,434,248,435,183,30,0]],
    [.72,[324,316,4,325,209,453,171,433,247,429,184,29,0]]],
  cast:[
    [.18,[307,331,-6,194,244,325,248,415,244,440,164,0,-83]],
    [.31,[302,319,-8,192,213,323,217,407,228,462,143,0,-75]],
    [.39,[338,321,12,310,233,420,231,453,245,513,168,40,-33]],
    [.48,[345,321,14,326,234,433,230,466,250,525,183,48,-23]],
    [.68,[336,331,10,287,257,414,254,458,265,487,175,34,-31]]]
}
// Forward kinematics. The hips turn first, then shoulder, elbow and blade.
// One continuous stroke with a brief contact hold, independent of frame rate.
function swordPose(t){
  const guard=weaponRest[202]
  const step=(a,b)=>idleEase((t-a)/(b-a))
  const channel=(wind,drive,finish,back,rest,load,hit,follow)=>
    rest+(load-rest)*wind+(hit-load)*drive+(follow-hit)*finish+(rest-follow)*back
  const finish=step(.475,.645),back=step(.65,1)
  const turn=(...v)=>channel(step(0,.19),step(.19,.425),finish,back,...v)
  const x=turn(321,290,359,365),y=turn(309,340,334,366),tilt=turn(3,-14,21,31)
  const reach=channel(step(0,.2),step(.21,.42),finish,back,0,-14,36,22)
  const rad=Math.PI/180
  const arm=channel(step(0,.23),step(.235,.425),finish,step(.625,.98),96,163,25,93)*rad
  const fore=channel(step(0,.26),step(.285,.43),step(.475,.62),back,9,-62,23,43)*rad
  const blade=channel(step(0,.275),step(.305,.43),step(.475,.645),step(.64,1),-53,-151,-11,53)
  const a=tilt*rad
  const sx=x-91*Math.cos(a)+162*Math.sin(a)+reach
  const sy=y-91*Math.sin(a)-162*Math.cos(a)
  const ex=sx+110*Math.cos(arm),ey=sy+110*Math.sin(arm)
  const fx=ex+130*Math.cos(fore),fy=ey+130*Math.sin(fore)
  const pose=[x,y,tilt,ex,ey,fx,fy,turn(429,386,442,464),turn(245,222,301,321),
    turn(424,464,402,433),turn(147,161,235,241),reach,blade]
  // Blend the exact idle grip at both ends.
  const w=step(0,.09)*(1-step(.92,1))
  return pose.map((v,j)=>guard[j]+(v-guard[j])*w)
}
function bladeProjection(t){
  // During the backswing the sword points out of the shoulder plane.
  return .94-.30*idleEase(t/.16)-.19*idleEase((t-.28)/.06)+.49*idleEase((t-.335)/.08)
}
// Grip stays on the near arm. Channels 7–10 drive the free elbow and hand.
function freePose(id,key,t){
  const rest=weaponRest[id]
  const targets={
    freecast:[456,224,562,155],freefocus:[449,249,425,169],
    freetoss:[480,178,549,98],freedrive:[471,229,577,206],
    freeslap:[472,209,563,172],freesnack:[465,226,417,102]
  }
  const reach=targets[key]
  const close=key==='freeslap'||key==='freedrive'
  const wind=rest.slice(),release=rest.slice(),follow=rest.slice()
  wind.splice(0,3,304,325,-5)
  wind.splice(7,4,407,222,420,key==='freetoss'?89:146)
  release.splice(0,3,close?356:330,close?342:309,close?17:6)
  release.splice(7,4,...reach)
  follow.splice(0,3,334,318,7)
  follow.splice(7,4,reach[0]-12,reach[1]+19,reach[2]-21,reach[3]+(key==='freeslap'?85:20))
  for(const pose of [wind,release,follow]){
    const offset=pose===wind?-18:pose===release?-40:-25
    pose[3]+=offset*.65;pose[4]+=16
    pose[5]+=offset;pose[6]+=id===201?75:40
    pose[12]+=id===201?42:id===202?78:51
  }
  if(key==='freesnack'){
    release[2]=-5;follow[2]=-3
    release.splice(7,4,454,207,390,90)
    follow.splice(7,4,452,209,392,93)
  }
  return battlePose(rest,[[.23,wind],[.43,release],[.56,release],[.7,follow]],t)
}
function armedPose(id,key,t,aim){
  if(key.startsWith('free'))return freePose(id,key,t)
  if(key==='cut')return swordPose(t)
  const rest=weaponRest[id]||[...workerGuard,0]
  if(armedKeys[key]){
    const keys=armedKeys[key].map(([end,pose])=>{
      const k=pose.slice()
      if(key==='shoot')k[12]+=aim
      if(key==='cast'&&id!==203)k[12]=id===202?-37:-18
      return [end,k]
    })
    return battlePose(rest,keys,t)
  }
  if(key==='idle'){
    const pose=workerPose(key,t)
    return rest.map((v,i)=>i===12?v+Math.sin(t*Math.PI/1400)*.8:v+pose[i]-workerGuard[i])
  }
  const pose=workerPose(key,t)
  const f=key==='death'?idleEase(t/.22):Math.sin(Math.PI*t)
  for(let j=3;j<=10;j++)pose[j]+=(rest[j]-workerGuard[j])*(1-f)
  const down=key==='death'?idleEase((t-.29)/.24):0
  pose.push(rest[12]*(1-f)+f*(id===201?-12:18)-down*25)
  return pose
}
function drawWeapon(c,id,px,py,rotation,key,t,i=0){
  c.save()
  c.translate(px,py);c.rotate(rotation*Math.PI/180)
  const edge='#130f18',gold='#efab43',bright='#ffe5a0',metal='#8499ae'
  function path(d,color,line=4){
    const p=new Path2D(d)
    if(color){c.fillStyle=color;c.fill(p)}
    if(line){c.lineWidth=line;c.strokeStyle=edge;c.stroke(p)}
  }
  if(id===201){
    path('M-29 -29 L24 -29 L10 42 L-31 42 L-20 -6Z','#483336')
    path('M9 -27 H69 L58 4 H16Z','#a6acb5')
    path('M26 -21 H55 L49 -5 H31Z','#161521',1)
    path('M-32 -62 H15 L24 -57 H126 V-24 H103 L89 -12 H8 L-31 -23Z','#353742',5)
    path('M-25 -58 H10 L22 -53 H119 V-41 H-25Z',metal,2)
    path('M-26 -58 H10 L21 -54 H118 V-50 H-26Z','#f7ead1',0)
    path('M13 -37 H100 L91 -30 H8Z',gold,1)
    path('M-27 -63 V-71 H-11 V-63 M106 -56 V-65 H118 V-56',gold,3)
    path('M-12 -53 L-20 -35 M0 -53 L-8 -35 M12 -53 L4 -35 M109 -52 V-28 M116 -52 V-28',null,3)
    path('M40 -21 V-7 L46 -16Z',gold,2)
  }else{
    const sword=id===202
    const tail=sword?-65:-168
    path('M'+tail+' -9 H89 V9 H'+tail+'Z','#743f30')
    c.save();c.translate(tail,0)
    path('M-15 0 L-1 -15 H10 V15 H-1Z',gold,3)
    c.restore()
    for(let x=tail+16;x<49;x+=16){
      c.save();c.translate(x,0);path('M-6 8 L1 -8 H8 L1 8Z',gold,2);c.restore()
    }
    if(sword){
      c.save();c.scale(key==="cut"?bladeProjection(t):.94,1)
      path('M47 -21 L225 -17 L278 -3 L232 17 L47 22Z',metal,5)
      path('M53 3 L265 -3 L227 14 L53 19Z','#ebfbff',0)
      path('M56 -17 L224 -14 L250 -7 L54 -4Z','#4c6585',0)
      path('M65 -9 H201 L185 -5 H65Z',bright,0)
      path('M49 -48 L64 -52 L57 -18 L61 17 L67 50 L51 46 L31 10 V-10Z',gold,4)
      path('M28 0 L47 -17 L68 0 L47 17Z',bright,3)
      path('M37 0 L47 -10 L58 0 L47 10Z','#c73526',2);c.restore()
    }else{
      path('M37 -10 L146 -14 L165 0 L146 14 L37 10Z','#503150')
      path('M46 -5 L153 -5 L135 0 H46Z','#ffcf71',0)
      path('M116 -18 L153 -18 L176 -39 L204 -40 L163 0 L204 40 L176 39 L153 18 L116 18 L135 0Z',gold)
      path('M148 0 L191 -28 L230 0 L191 28Z','#0d777f')
      path('M157 0 L191 -20 L219 0 L191 8Z','#42f6fa',0)
      path('M175 -4 L191 -20 L209 -5 L189 0Z','#f3ffff',0)
      path('M145 -12 L156 -1 L144 12 M100 -11 V11',null,4)
      c.shadowColor='#35f6ff';c.shadowBlur=15
      path('M182 0 L193 -9 L203 0 L193 9Z','white',0)
    }
  }
  c.shadowBlur=0
  // Grip wraps over the shaft, leaving the guard and pommel visible.
  path('M-31 -19 Q-16 -36 8 -26 L28 -26 Q39 -16 31 -6 L30 21 Q12 38 -22 26 L-35 7Z',i===2?'#c77750':i===1?'#231c2c':'#513830',4)
  path('M-25 -15 L-8 -26 L23 -23 L27 -9 L5 11 L-17 12Z',i===2?'#f5bd88':i===1?'#bc426c':'#997255',2)
  path('M-12 -27 L-1 -5 L11 0 M4 -27 L12 -9 L26 -5 M-24 -9 L-3 19 L21 18',null,3)
  c.restore()
}

function weaponFX(c,kind,id,t,point,x,y,r,aim){
  c.save()
  c.globalCompositeOperation='lighter'
  const tau=Math.PI*2
  if(kind==='cut'){
    // Trace the moving blade itself, including the hand's translation.
    if(t>.325 && t<.69){
      const end=Math.min(t,.62),start=Math.max(.32,t-.115)
      const strip=[]
      for(let j=0;j<=16;j++){
        const u=start+(end-start)*j/16
        const pose=swordPose(u),a=pose[12]*Math.PI/180
        const at=d=>point(pose[5]+d*Math.cos(a),pose[6]+d*Math.sin(a))
        strip.push([at(273*bladeProjection(u)),at((273-90*j/16)*bladeProjection(u))])
      }
      c.globalAlpha=1-idleEase((t-.52)/.17)
      for(const [width,color] of [[1,'#ff650963'],[.53,'#ffae35b0'],[.12,'#fff4c8']]){
        c.fillStyle=color
        c.beginPath()
        for(const [outer] of strip)c.lineTo(...outer)
        for(let j=16;j>=0;j--){
          const [[x,y],[u,v]]=strip[j]
          c.lineTo(x+(u-x)*width,y+(v-y)*width)
        }
        c.fill()
      }
    }
  }else{
    const gun=kind==='shoot',release=gun ? .34 : .35
    const pose=armedPose(id,kind,gun?Math.min(t,release):t,aim)
    const a=pose[12]*Math.PI/180
    const length=gun?128:id===203?192:id===202?258:35
    const [mx,my]=point(pose[5]+length*Math.cos(a)+(gun?41*Math.sin(a):0),pose[6]+length*Math.sin(a)-(gun?41*Math.cos(a):0))
    const u=Math.min(1,Math.max(0,(t-release)/(.43-release)))
    const dx=x-mx,dy=y-my
    c.translate(mx,my)
    c.rotate(Math.atan2(dy,dx))
    const d=Math.hypot(dx,dy)
    if(gun&&t>=.33&&t<.49){
      c.globalAlpha=Math.min(1,(.49-t)*10)
      c.fillStyle='#ffbb35'
      for(let i=0;i<8;i++){
        c.rotate(tau/8)
        c.beginPath();c.moveTo(0,-6);c.lineTo(i===7?r*.95:r*(i%2 ? .43 : .24),0);c.lineTo(0,6);c.fill()
      }
      c.shadowColor='#ffac30';c.shadowBlur=10
      c.fillStyle='#fff8bb';c.fillRect(0,-1.6,d*u,3.2)
    }else if(!gun&&t<.59){
      c.globalAlpha=Math.min(1,t*6,(.59-t)*6)
      c.strokeStyle='#46d6ff';c.lineWidth=2;c.shadowBlur=12;c.shadowColor='#00aaff'
      c.save()
      c.scale(.55,1);c.rotate(t*6)
      const radius=r*(.15+Math.min(.28,t))
      for(let i=0;i<2;i++){
        c.beginPath();c.arc(0,0,radius*(1-i*.24),0,tau);c.stroke()
        c.beginPath()
        for(let j=0;j<=3;j++)c.lineTo(radius*Math.cos(tau*j/3),radius*Math.sin(tau*j/3))
        c.closePath();c.stroke();c.rotate(Math.PI)
      }
      c.restore()
      c.fillStyle='#31caff'
      c.beginPath();c.moveTo(0,0);c.lineTo(d*u,-9);c.lineTo(d*u,9);c.fill()
      c.fillStyle='#bcfcff';c.fillRect(0,-2,d*u,4)
      c.beginPath();c.arc(d*u,0,4+Math.min(1,t*3)*9,0,tau);c.fill()
    }
  }
  c.restore()
}
