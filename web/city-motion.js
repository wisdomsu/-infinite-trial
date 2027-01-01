// Art coordinates use a 250-unit square. Cut lines follow the original ink.
// hip, neck, head outline, front arm, rear arm, leg split, fabric and tempo.
// Each arm stores shoulder, elbow, wrist, joint radius and silhouette.
const cityBones={
滞行感染者:{
 hip:[119,110],neck:[149,42],head:'M128 0H210V56L156 48 138 37Z',
 near:[96,49,73,86,73,126,9,'M0 27H87Q118 36 102 57L84 83 96 109 88 155H0Z'],
 far:[153,56,152,102,177,130,7,'M160 32L149 51 146 100 153 112 170 158H240V32Z'],
 split:126,knee:[102,175,157,174],ink:'#8794a0',tempo:[3400,790,980,1150]},
饥饿病患:{
 hip:[106,120],neck:[144,49],head:'M120 0H196V85L161 75 148 48 128 39Z',
 near:[113,49,78,77,138,69,8,'M58 74L98 32Q121 22 126 45L116 63 136 58 159 51 161 73 130 73 105 80 65 90Z'],
 far:[138,73,150,98,190,99,7,'M150 67L138 77 138 100 160 117 195 121 228 147 246 78Z'],
 split:111,knee:[94,168,148,158],ink:'#9aacc7',tempo:[1840,620,1020,900]},
破门工:{
 hip:[119,117],neck:[137,46],head:'M114 0H191V57L136 54 123 41Z',
 near:[85,64,62,91,113,81,19,'M35 46Q72 8 96 49L104 68 124 55 148 70 143 103 111 109 65 114 34 100Z'],
 far:[161,72,184,113,201,153,18,'M176 50L154 73 157 105 173 129 171 147 180 190H250V52Z'],
 split:116,knee:[78,170,165,170],ink:'#303746',tempo:[3080,850,1160,1290]},
逃逸病患:{
 hip:[117,116],neck:[161,47],head:'M150 0H225V68L175 62 156 44Z',
 near:[110,44,72,45,55,89,9,'M10 14H124Q130 52 101 59L85 62 77 129 10 131Z'],
 far:[172,81,182,117,209,111,8,'M193 58L173 72 163 109 151 117 175 134 238 133 240 64Z'],
 split:129,knee:[111,174,142,176],ink:'#c0ad9a',tempo:[1490,540,800,830]},
防暴感染者:{
 hip:[122,122],neck:[141,49],head:'M98 0H200V62L151 55 124 45 115 30Z',
 near:[89,54,62,85,110,77,13,'M37 44L82 27Q107 31 106 68L123 61 141 81 122 96 91 95 39 109Z'],
 far:[161,70,177,103,200,124,11,'M177 46L154 74 152 99 176 117 188 164 242 164 236 60Z'],
 split:128,knee:[91,175,168,175],ink:'#272933',tempo:[2740,740,1050,1260]},
追猎者:{
 hip:[115,122],neck:[162,46],head:'M135 0H230V75L184 65 150 41Z',
 near:[111,69,63,97,85,162,11,'M34 85L104 48Q139 55 120 76L73 98 84 132 100 158 127 201 120 211 115 239 84 230 78 204 65 203 74 182 78 165 61 130 48 107Z'],
 far:[167,76,175,111,203,165,8,'M181 57L161 67 154 106 170 138 191 168 188 221 250 240 250 60Z'],
 split:118,knee:[91,166,170,169],ink:'#493c53',tempo:[1270,500,890,840]},
封锁线哨兵:{
 hip:[110,126],neck:[146,72],head:'M95 0H250V121L195 117 166 100 150 76 128 40Z',
 near:[82,65,43,88,43,125,15,'M12 51L65 34Q99 27 99 66L86 90 66 94 66 142 10 152Z'],
 far:[158,94,164,121,195,133,11,'M164 83L148 99 149 124 178 144 225 153 240 117Z'],
 split:117,knee:[83,178,161,176],ink:'#474839',tempo:[3300,810,1220,1360]},
重装清道夫:{
 hip:[120,127],neck:[155,64],head:'M126 0H238V121L166 99 144 59Z',
 near:[87,66,46,104,33,148,15,'M6 107L61 53Q83 24 106 57L95 81 70 107 57 141 69 176 5 212Z'],
 far:[161,97,190,130,218,163,14,'M183 91L156 106 163 134 198 164 205 196 250 209V106Z'],
 split:125,knee:[85,181,169,174],ink:'#9d6c1f',tempo:[2430,780,1280,1170]},
零号携带者:{
 hip:[112,116],neck:[158,48],head:'M128 0H210V65L169 59 150 38Z',
 near:[116,52,57,57,40,106,11,'M0 43L102 25Q124 21 134 58L106 62 78 69 59 98 74 145 7 166Z'],
 far:[163,80,177,114,210,141,10,'M186 62L154 74 156 102 181 129 195 135 191 177 250 195 250 60Z'],
 split:121,knee:[81,156,166,166],ink:'#8c4042',tempo:[1720,590,1080,1480]}
}


// Cache trimmed texture layers once per opponent. No deformation of ink contours.
const enemyLayers=new Map()
function cutEnemy(image,rig){
 const scale=image.width/250
 const base=document.createElement('canvas')
 base.width=base.height=image.width
 const b=base.getContext('2d')
 b.drawImage(image,0,0)
 b.scale(scale,scale)
 function take(src,path,erase=true){
   const area=new Path2D(path)
   const layer=document.createElement('canvas')
   layer.width=layer.height=image.width
   const g=layer.getContext('2d')
   g.scale(scale,scale)
   g.clip(area)
   g.drawImage(src.canvas,0,0,250,250)
   if(erase){
     src.save();src.globalCompositeOperation='destination-out'
     src.fill(area);src.restore()
   }
   return g
 }
 function segment(layer,x,y,angle){
   const c=Math.cos(angle),s=Math.sin(angle)
   const point=(u,v)=>(x+u*c-v*s)+' '+(y+u*s+v*c)
   return take(layer,'M'+point(0,-380)+'L'+point(380,-380)+' '+point(380,380)+' '+point(0,380)+'Z')
 }
 function arm(bone){
   const [x,y,u,v,w,h,r,path]=bone
   const upper=take(b,path)
   const seam=bone===rig.near&&({
     '#9aacc7':'M58 71L118 64 136 53 167 41 170 84 70 91Z',
     '#303746':'M33 78L80 76 107 65 143 44 165 114 33 123Z',
     '#272933':'M37 78L78 76 109 65 136 53 157 108 37 113Z',
     '#493c53':'M38 87L77 99V127L135 170V250H0Z',
     '#474839':'M13 83H65V154H11Z',
     '#8c4042':'M20 37L63 46 61 80 90 145 0 182Z'
   })[rig.ink]
   const lower=seam?take(upper,seam):segment(upper,u,v,Math.atan2(h-v,w-u))
   return [upper,lower]
 }
 const near=arm(rig.near),head=take(b,rig.head),far=arm(rig.far)
 const y=rig.hip[1]+6
 const legs=take(b,'M0 '+(y-4)+'H250V250H0Z',false)
 b.clearRect(0,y+3,250,250)
 const front=take(legs,rig.ink==='#c0ad9a'?'M0 0H118L135 183 100 205 75 246H0Z':rig.ink==='#493c53'?'M0 0H91L81 158 76 220 70 250H0Z':'M0 0H'+rig.split+'V250H0Z')
 const knee=rig.knee
 const parts={near,far,head,body:b,legs:[front,legs].map((g,j)=>[g,segment(g,knee[j*2],knee[j*2+1],Math.PI/2)])}
 if(rig.ink==='#493c53'){
   near[0].clearRect(0,106,250,144)
   parts.legs[1][1].clearRect(0,0,101,250)
 }
 if(rig.ink==='#272933')b.clearRect(151,105,49,20)
 if(rig.ink==='#c0ad9a')far[0].clearRect(0,103,163,42)
 for(const previous of enemyLayers.values()){
   for(const g of [previous.body,previous.head,...previous.near,...previous.far,...previous.legs.flat()])g.canvas.width=1
 }
 enemyLayers.clear()
 enemyLayers.set(image,parts)
 return parts
}
function enemyDuration(name,key){
 const tempo=cityBones[name]?.tempo
 return tempo?tempo[key==='attack'?1:key==='death'?3:2]:980
}
const rad=Math.PI/180
function hinge(c,x,y,degree){
 c.translate(x,y);c.rotate(rad*degree);c.translate(-x,-y)
}
function joint(c,x,y,r,color){
 const g=c.createRadialGradient(x-r*.23,y-r*.32,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'#1b161c')
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function bridge(c,x,y,u,v,r,color){
 const gradient=c.createLinearGradient(x-r,y,x+r,y)
 gradient.addColorStop(0,'#191923');gradient.addColorStop(.47,color);gradient.addColorStop(1,'#282026')
 c.save()
 c.lineCap='round'
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
 c.strokeStyle='#141219';c.lineWidth=2*r+2;c.stroke()
 c.strokeStyle=gradient;c.lineWidth=2*r;c.stroke()
 c.restore()
}
function limb(c,g){c.drawImage(g.canvas,0,0,250,250)}
// Pose channels: hip X,Y, spine, neck, leading upper/lower arm, other upper/lower,
// near thigh/shin, far thigh/shin, whole-body fall angle. Arm angles are independent.
function poseAt(keys,t){
 const end=keys.findIndex(k=>k[0]>=t)
 if(end===0)return keys[0].slice(1)
 if(end<0)return keys.at(-1).slice(1)
 const a=keys[end-1],b=keys[end]
 const u=(t-a[0])/(b[0]-a[0]),f=u*u*(3-2*u)
 return Array.from({length:13},(_,i)=>(a[i+1]||0)*(1-f)+(b[i+1]||0)*f)
}
function enemyMotion(c,image,name,key,t,size){
 const rig=cityBones[name],parts=enemyLayers.get(image)||cutEnemy(image,rig)
 const [hx,hy]=rig.hip
 const phase=t*6.283/rig.tempo[0],breath=Math.sin(phase)
 let pose
 if(key==='idle'){
   pose=[0,.75*breath,.54*breath,1.25*Math.sin(phase-.55),1.2*breath,1.6*Math.sin(phase+.3),-breath,-1.6*breath]
 }else{
   const tracks=enemyKeys[name]
   const track=key==='punch'&&fight.e.enraged&&tracks.rage?tracks.rage:tracks[key]||tracks.attack
   pose=poseAt(track,t)
 }
 const [dx=0,dy=0,spine=0,head=0,na=0,nb=0,fa=0,fb=0,lt=0,ls=0,rt=0,rs=0,fall=0]=pose
 const big=c.canvas.width>660
 const preview=c.canvas.id==='stageReview'
 const unit=size/250
 c.translate(c.canvas.width/2,c.canvas.height-18-(preview?64:0))
 const factor=preview ? .67 : big ? 1 : .86
 c.scale(-unit*factor,unit*factor)
 c.translate(-125,-250)
 if(key==='death'){
   const sink=Math.min(1,Math.abs(fall)/75)
   c.globalAlpha=1-.82*Math.max(0,(t-.86)/.14)
   c.translate(0,Math.min(0,112-dy)*sink)
 }
 c.translate(dx,dy)
 hinge(c,hx,hy,fall)
 const torso=()=>{
   hinge(c,hx,hy,spine)
 }
 function arm(bone,pair,upper,lower){
   const [x,y,u,v,,,r]=bone
   c.save()
   torso()
   hinge(c,x,y,upper-spine)
   bridge(c,x,y,u,v,r*.86,rig.ink)
   joint(c,x,y,r*1.04,rig.ink)
   limb(c,pair[0])
   hinge(c,u,v,lower-upper)
   joint(c,u,v,r*.85,rig.ink)
   limb(c,pair[1])
   c.restore()
 }
 function leg(j,thigh,shin){
   const [upper,lower]=parts.legs[j],x=hx+(j?17:-17)
   const kx=rig.knee[2*j],ky=rig.knee[2*j+1]
   c.save()
   // Keep the supporting boot grounded during recoil and wind-up.
   if(!fall&&key!=='death'&&key!=='idle'&&dy>=0&&name!=='逃逸病患'&&name!=='追猎者'){
     const footX=kx+(j?1:-1)*18,footY=j?225:236
     const upper=Math.hypot(kx-x,ky-hy),lower=Math.hypot(footX-kx,footY-ky)
     const tx=footX-x-dx*.65,ty=footY-hy-dy
     const d=Math.min(upper+lower,Math.hypot(tx,ty))
     const side=(kx-x)*(footY-ky)-(ky-hy)*(footX-kx)>0?-1:1
     const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-upper*upper-lower*lower)/(2*upper*lower))))*-side
     const a=Math.atan2(ty,tx)-Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend))
     const blend=Math.min(1,(Math.abs(dx)+dy)/10)
     thigh+=blend*((a-Math.atan2(ky-hy,kx-x))/rad-thigh)
     shin+=blend*((a+bend-Math.atan2(footY-ky,footX-kx))/rad-shin)
   }
   hinge(c,x,hy,thigh)
   const legColor=({'#8794a0':'#474048','#9aacc7':'#9cacc3','#303746':'#303746','#c0ad9a':'#b7a28f','#272933':'#292c36','#493c53':'#393143','#474839':'#525941','#9d6c1f':'#946112','#8c4042':'#c0b2af'})[rig.ink]
   const radius=rig.ink==='#493c53'?10:rig.ink==='#303746'?16:12
   bridge(c,x,hy+3,kx,ky,radius,legColor)
   limb(c,upper)
   hinge(c,kx,ky,shin-thigh)
   if(name==='逃逸病患'&&j){
     bridge(c,kx,ky,111,207,9,legColor)
     c.save()
     c.translate(kx,ky);c.rotate(.22);c.scale(.77,.67)
     c.translate(-rig.knee[0],-rig.knee[1])
     limb(c,parts.legs[0][1]);c.restore()
   }
   if(name==='追猎者'){
     if(!j)bridge(c,kx,ky,62,219,10,'#65576a')
     else bridge(c,kx,ky,141,208,8,'#493c53')
   }
   if(shin!==thigh)joint(c,kx,ky,radius*.77,legColor)
   limb(c,lower)
   c.restore()
 }
 arm(rig.far,parts.far,fa,fb)
 leg(1,rt,rs);leg(0,lt,ls)
 c.save()
 torso()
 // Backfill only behind the seams uncovered by swinging the shoulders.
 const [x,y]=rig.near
 const [fx,fy]=rig.far
 const [nx,ny]=rig.neck
 const fabric=c.createLinearGradient(hx-30,hy-18,hx+20,hy-80)
 fabric.addColorStop(0,'#16131d');fabric.addColorStop(.48,rig.ink);fabric.addColorStop(1,'#171520')
 c.fillStyle=fabric
 c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.lineTo(fx,fy)
 c.lineTo(hx+22,hy+3);c.lineTo(hx-20,hy+3);c.closePath();c.fill()
 c.fillStyle='#14141c45';c.fill()
 c.save();c.clip()
 c.lineWidth=1.4;c.strokeStyle='#141322b0'
 for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(x,y+19+i*10);c.quadraticCurveTo(hx,y+35+i*10,fx,fy+8+i*8);c.stroke()
 }
 c.restore()
 joint(c,nx,ny,13,rig.ink)
 limb(c,parts.body)
 hinge(c,nx,ny,head)
 limb(c,parts.head)
 c.restore()
 arm(rig.near,parts.near,na,nb)
}


// Each route is keyed against the hit frame at .43. Positive angles are clockwise.
const enemyKeys={
滞行感染者:{
 // Slack wrist, dragging back foot; low grab with both hands.
 attack:[[0],[.27,-6,2,-12,14,17,12,-22,-60,6,-6],[.44,10,3,15,-5,28,9,-56,-15,10,-12],[.61,12,6,19,11,25,19,-19,22,9,-11],[1]],
 punch:[[0],[.26,-5,10,-8,-12,25,-37,9,-10,-16,17],[.43,21,31,40,-19,-78,-3,7,11,-28,26,-19,27],[.52,24,33,42,-11,-87,6,2,17,-28,26,-20,27],[.74,7,24,29,5,-59,39,-15,17,-24,23],[1]],
 hit:[[0],[.16,-8,0,-23,-21,24,-14,21,7],[.46,-4,7,-9,23,-16,18,10,13,-8,6],[1]],
 death:[[0],[.13,-6,3,-16,-31,18,8],[.37,3,30,19,42,4,14,-11,19,-46,37,-29,41],[.62,6,48,35,34,-51,-27,-20,17,-53,42,-40,45,10],[.83,4,91,4,4,-39,-55,-24,-25,-16,18,4,16,80],[.91,2,85,0,4,-28,-51,-19,-23,-11,14,4,10,78],[1,4,92,3,6,-35,-52,-25,-19,-12,18,6,8,81]]
},
饥饿病患:{
 // Reach with a hooked hand. Trap the victim on either side of the bite.
 attack:[[0],[.21,-7,1,-16,6,20,-32,32,16],[.43,13,4,12,0,-124,10,36,39,9,-11],[.55,15,6,17,9,-87,45,14,20],[1]],
 punch:[[0],[.23,-13,11,-17,-34,-30,-44,24,-9,-18,19],[.43,23,-3,42,-17,-66,30,-8,42,28,-18,5,-20],[.51,21,2,47,6,-74,16,-10,32,25,-17],[.68,10,5,29,-34,-35,10,-6,19,11,-12],[.78,4,7,22,-8,-22,-1,0,12],[1]],
 hit:[[0],[.16,-9,1,-20,-30,41,-51,32,-36],[.41,-11,4,-26,11,21,42,12,26],[.7,2,7,7,16,-14,-8],[1]],
 death:[[0],[.18,-8,0,-26,-17,15,-67,15,-15],[.41,-5,25,8,31,-16,54,-12,71,-35,43,-46,30],[.59,-4,52,20,30,-9,52,-4,62,-60,57,-52,42,-16],[.82,-4,89,-1,22,8,19,-7,34,-24,-12,-5,5,-88],[1,-4,94,3,14,-11,21,-3,26,-28,-17,-6,4,-85]]
},
破门工:{
 // Short jab from the guard, then a full overhand from the opposite shoulder.
 attack:[[0],[.24,-11,6,-14,7,5,-9,-4,5,-9,12],[.43,17,-1,15,-14,-114,10,22,12,15,-13],[.5,17,-1,16,-14,-126,5,22,13,16,-14],[.69,6,2,6,1,-36,21,8,6],[1]],
 punch:[[0],[.2,-11,9,-17,5,20,-21,-65,-121,-14,14],[.34,-14,13,-21,14,28,-27,-109,-144,-22,23],[.44,22,8,32,-15,0,-13,-44,-48,13,-10,-11,13],[.55,25,18,39,-8,-12,-6,-21,-22,3,-7,-21,25],[.73,13,13,19,5,-4,6,-8,7,-12,13],[1]],
 hit:[[0],[.1,-9,1,-9,-22,4,-19,-12,-6],[.31,-6,5,-12,3,-28,-21,30,16,-8,12],[.57,-4,2,5,13,3,18,-2,-6],[1]],
 death:[[0],[.16,-6,8,-12,-20,1,-6,20,3],[.35,-4,24,14,24,-38,50,12,9,-28,32,-41,23],[.53,2,54,26,26,-48,55,8,3,-53,57,-68,51],[.7,3,54,15,29,-43,64,19,17,-61,57,-65,51],[.9,-8,91,12,6,-22,17,3,5,-19,12,-34,4,-89],[1,-5,94,11,9,-23,17,2,10,-21,12,-31,3,-88]]
},
逃逸病患:{
 attack:[[0],[.19,-9,9,-8,6,14,-19,25,20,-12,23],[.43,19,-11,15,-7,14,20,-81,3,36,-34,-31,-51],[.65,12,4,24,6,33,29,-12,37,-2,12],[1]],
 punch:[[0],[.24,-9,9,-27,12,35,51,-15,-15,-13,16],[.35,2,-9,-3,-9,73,122,2,-14,25,-27],[.43,28,-15,21,0,163,253,9,41,43,-57,-34,31],[.59,22,1,29,4,223,306,-54,16,17,-15],[.76,10,8,20,9,286,343,-14,5,-10,21],[1,0,0,0,0,360,360]],
 hit:[[0],[.13,-17,-10,-27,-21,36,-34,32,-44,29,-25,-19,25],[.4,-14,8,-6,15,-41,23,-32,9,-24,22],[.71,-5,2,15,4,19,17],[1]],
 death:[[0],[.13,7,-11,12,-13,40,13,-57,28,33,-43,-32,30],[.4,24,18,33,13,-41,-55,-18,21,41,17,38,49,17],[.64,8,88,-1,0,-85,-58,9,26,11,24,21,24,74],[.73,5,80,-7,1,-75,-49,8,12,12,37,17,41,73],[1,-1,94,0,3,-61,-29,15,10,10,9,2,13,81]]
},
防暴感染者:{
 attack:[[0],[.24,-4,5,-9,4,-25,-15,12,28,-8,7],[.43,14,0,12,-9,8,-31,-61,-36,11,-11],[.57,11,2,9,8,4,-15,-28,-12],[1]],
 punch:[[0],[.19,-11,13,-15,6,-15,-54,-38,-55,-19,22],[.35,-8,14,0,10,-74,-91,-37,-32,-25,18],[.43,29,12,24,-1,-105,-35,35,16,27,-12,-17,11],[.54,27,10,23,-5,-112,-81,24,18,25,-15],[.8,-1,9,0,4,-22,-43,-13,-16,-11,14],[1]],
 hit:[[0],[.14,-5,3,-9,-13,-54,-49,-18,-16],[.36,-10,6,-5,10,-45,-41,-24,-25,-13,14],[1]],
 death:[[0],[.14,-13,4,-14,-18,-37,-21,7,12],[.35,-12,34,-8,18,-17,35,13,7,-22,38,-46,53],[.58,-5,53,-15,24,-3,51,-4,12,-27,46,-68,62,-11],[.81,-1,80,-9,8,21,48,13,2,-31,4,-45,8,-61],[1,-2,92,-6,11,4,28,9,-6,-29,-7,-23,-3,-74]]
},
追猎者:{
 attack:[[0],[.21,-9,8,-14,6,12,15,-27,-69,-11,7],[.43,13,-3,12,-8,12,11,-75,-58,16,-9],[.56,14,8,19,1,0,-15,4,29,9,-6],[1]],
 punch:[[0],[.21,-18,16,-23,24,16,21,-25,-25,-18,17],[.31,-13,19,-20,12,30,42,13,16,-21,25],[.43,22,-19,21,-15,-125,-64,-51,-43,28,-36,26,33],[.5,28,-17,18,-4,-127,-58,-33,-34,41,-29,34,42],[.67,19,15,20,14,-54,-19,8,16,-19,17,-24,23],[1]],
 hit:[[0],[.13,-17,-4,-28,-18,24,-11,34,-48,-5,21,13,24],[.37,-9,12,3,19,-30,21,13,7,-22,26],[.6,4,8,10,-8,-11,5],[1]],
 death:[[0],[.2,-7,5,-10,-21,8,-25,-24,4],[.39,-5,34,14,22,-38,-15,-25,-16,-45,44,-51,30],[.58,-3,47,22,28,-61,-25,-12,9,-51,47,-59,42,5],[.74,-5,81,7,15,-34,-11,4,18,-35,15,-22,17,50],[1,-8,96,1,3,-12,3,9,8,-13,20,-19,19,65]]
},
封锁线哨兵:{
 attack:[[0],[.27,-9,5,-11,5,18,17,15,-27,-8,9],[.43,10,1,12,-4,-135,-80,31,12,13,-8],[.61,12,5,17,-3,-79,-45,14,7],[1]],
 punch:[[0],[.14,-8,10,-12,16,12,3,18,25,-16,14],[.33,-17,19,-8,43,23,10,16,21,-21,21],[.43,32,12,25,18,39,37,37,35,19,-17,21,16],[.54,34,-4,11,-18,31,29,19,17,20,-12,12,30],[.69,21,7,4,-16,14,9,9,21,-15,19],[1]],
 hit:[[0],[.11,-5,1,-5,-14,6,5,14,13],[.34,-11,8,-12,3,14,18,-9,-12,-15,21],[.58,-7,3,1,11,-10,8],[1]],
 death:[[0],[.17,-5,9,-4,-21,9,9,6,6],[.38,1,22,15,35,-18,-31,-14,24,-42,36,-22,17],[.59,0,56,19,21,-14,-33,-5,31,-58,53,-53,42,11],[.77,2,73,19,7,-37,-53,1,4,-42,32,-19,14,42],[.86,-1,65,11,12,-22,-42,13,12,-26,36,-25,31,41],[1,0,80,15,12,-21,-41,2,17,-39,27,-22,13,45]]
},
重装清道夫:{
 attack:[[0],[.22,-4,6,-15,9,4,12,-37,-93,-6,11],[.43,14,2,9,-6,17,12,-26,-16,7,-9],[.61,12,4,16,9,31,3,18,34],[1]],
 punch:[[0],[.19,-7,0,-12,-14,13,11,0,-38,12,-11],[.35,-9,6,-17,-21,16,-6,-7,-25,-11,14],[.43,7,6,21,17,-9,-36,-5,-34,-17,19],[.63,5,9,18,23,-8,-46,-3,-27,-19,18],[.8,-3,7,-4,-7,16,-14,12,10,-11,14],[1]],
 hit:[[0],[.16,-11,-3,-17,-9,16,-4,33,25],[.38,-8,7,-9,15,-16,26,-22,-18,-12,16],[.57,3,3,12,10,15,6,12,10],[.78,-3,3,-6,-5],[1]],
 death:[[0],[.18,-13,4,-19,-8,18,16,19,21],[.35,-11,21,10,18,-24,-13,-15,17,-32,27,-19,15],[.52,-9,38,-14,5,6,21,15,7,-37,42,-29,32,-16],[.74,6,76,-8,-1,26,19,18,16,-21,-13,-35,11,-66],[.81,7,69,2,6,17,6,4,12,-29,-7,-16,12,-67],[1,7,83,-4,7,20,6,12,11,-18,-4,-17,11,-70]]
},
零号携带者:{
 attack:[[0],[.27,-6,8,-21,2,19,31,-36,-85,-9,12],[.43,19,-6,13,-8,12,16,-53,-46,25,-14,8,12],[.6,14,7,27,5,-8,-16,22,44,-7,12],[1]],
 punch:[[0],[.26,-11,11,-25,-17,24,47,-9,12,-18,27],[.34,-5,6,-12,-8,63,111,11,22],[.43,25,-7,11,8,174,285,33,30,22,-23,16,15],[.57,23,11,36,14,249,330,-19,-11,9,-15,-13,15],[.76,13,14,28,1,312,367,-30,-39,-12,19],[1,0,0,0,0,360,360]],
 rage:[[0],[.27,-9,18,-16,13,-26,-22,4,21,-16,19],[.43,28,-13,22,-13,-165,-102,-61,-47,32,-18,23,24],[.54,22,-7,15,-16,-138,-145,-43,-82,17,-31,7,17],[.68,12,7,31,12,-94,-16,9,33,-13,12],[1]],
 hit:[[0],[.1,-9,-4,-18,-24,25,-21,26,18],[.29,-14,6,-21,16,3,13,-36,-49,-16,11],[.54,5,3,13,11,-35,-42,16,6],[.76,-2,1,-3,1],[1]],
 death:[[0],[.12,-10,1,-18,-27,37,9,16,-27],[.26,-11,12,14,21,-51,-27,-8,8,-16,24],[.41,-3,27,23,22,-68,-33,11,14,-39,32,-41,41],[.54,-2,22,-22,-38,37,66,-49,-68,-32,22,-16,21],[.66,1,34,-7,-26,4,21,-16,-23,-43,45,-46,46],[.84,0,87,11,5,-29,-18,6,13,-24,25,-9,33,67],[.91,1,81,6,4,-21,-8,11,5,-21,34,-13,17,67],[1,1,91,8,7,-21,-5,15,9,-17,18,-9,23,69]]
}
}

// Contact offsets in fighter widths. Rows: jab, signature, takeoff, arc, hold.
const footwork={
 滞行感染者:[.35,.29,.12,0,.64],
 饥饿病患:[.42,.35,.21,.08,.68],
 破门工:[.39,.57,.27,0,.59],
 逃逸病患:[.48,.55,.23,.14,.53],
 防暴感染者:[.44,.31,.30,0,.65],
 追猎者:[.52,.68,.28,.27,.54],
 封锁线哨兵:[.33,.64,.22,0,.56],
 重装清道夫:[.55,0,.19,0,.63],
 零号携带者:[.57,.52,.25,.19,.57]
}
function enemyTravel(name,key,t,dx,dy,width){
 const [short,long,launch,arc,hold]=footwork[name]
 const special=key!=='attack'
 const reach=(special?long:short)*width
 const start=special?launch:launch*.66
 const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const rush=ramp((t-start)/(.43-start)),back=ramp((t-hold)/(1-hold))
 const run=rush-back
 const recoil=Math.sin(Math.PI*Math.min(1,t/start))*.045*width
 const lift=width*arc*(special?1:.45)*(Math.sin(Math.PI*rush)+Math.sin(Math.PI*back)*.36)
 return [(dx+reach)*run+recoil,dy*run-lift]
}
function acidStream(c,sx,sy,x,y,t,r){
 if(t<.23||t>.77)return
 c.save()
 c.lineCap='round'
 for(let i=0;i<24;i++){
   const k=(t-.23-i*.012)/.20
   if(k<=0||k>=1)continue
   const mx=sx+(x-sx)*k,my=sy+(y-sy)*k
   const d=Math.sin(i*17)*r*.38*k
   c.beginPath()
   c.moveTo(mx,my+d)
   c.lineTo(mx+(sx-x)*.085,my+d+(sy-y)*.085)
   c.lineWidth=i%4+2;c.strokeStyle=['#a1db34','#e5ff9c','#679924'][i%3];c.stroke()
 }
 c.restore()
}
