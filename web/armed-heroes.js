// The weapon point and the effect use the same transform from the worker rig.
const grips=[[1,0,0],[.86,61,6],[.84,85,41]]
function handSpace(i,id){
  const [scale,x,y]=grips[i]
  if(!i||id===202)return grips[i]
  if(id===201)return [scale,x+(i===1?22:0),y+(i===1?58:14)]
  return [scale,x+(i===1?59:40),y+(i===1?38:18)]
}
function heroPoint(i,x,y,id,free=false){
  const [scale,dx,dy]=free?grips[i]:handSpace(i,id)

  x=x*scale+dx;y=y*scale+dy
  if(i===2)return [330+.97*(x-330),635+.921*(y-635)]
  if(i===1)return [330+.95*(x-336),635+.95*(y-635)]
  return [330+.96*(x-321),635+.902*(y-638)]
}
function gripPose(i,id,key,t,aim){
  const p=armedPose(id,key,t,aim)
  const [scale,dx,dy]=grips[i]
  for(let j=3;j<11;j+=2){
    p[j]=p[j]*scale+dx
    p[j+1]=p[j+1]*scale+dy
  }
  const [,ox,oy]=handSpace(i,id)
  p[5]+=ox-dx;p[6]+=oy-dy
  p[3]+=(ox-dx)*.53;p[4]+=(oy-dy)*.67
  if(i===2){
    // Shorter upper arms and a wider chest.
    p[3]+=30;p[4]+=15
    p[7]+=18;p[8]+=12
  }
  return p
}
function heldWeapon(c,i,id,x,y,angle,key,t){
  c.save()
  c.translate(x,y)
  c.scale(grips[i][0],grips[i][0])
  drawWeapon(c,id,0,0,angle,key,t,i)
  c.restore()
}
function drawArmedPunk(c,art,id,key,t,aim){
  const {path,part,at,link,joint,pivot}=battleRig(c,art)
  const [x,y,lean,ex,ey,hx,hy,bx,by,gx,gy,reach,angle]=gripPose(1,id,key,t,aim)
  const dx=(x-321)*.72,dy=(y-309)*.66
  const tilt=(lean-3)*.83+7
  const [sx,sy]=pivot(366+dx,247+dy,tilt,-52,-114)
  c.save()
  c.translate(330,635);c.scale(.95,.95);c.translate(-336,-635)
  c.lineJoin='round'
  function leg(front){
    const bone=front?[403,269,416,397,401,537]:[336,270,309,410,238,545]
    const [a,b,k,l,u,v]=bone
    const [mx,my]=kneeOffset(bone,dx,dy)
    const j=k+mx,h=l+my
    joint(j,h,32,'#272329')
    link([a,b,k,l],a+dx,b+dy,j,h,()=>part(front?
      'M370 235 L435 236 L482 343 L457 415 L382 425 L372 369 L383 295Z':
      'M296 221 L405 236 L385 342 L330 431 L258 414 L248 360Z'))
    link([k,l,u,v],j,h,u,v,()=>part(front?
      'M381 394 L460 389 L460 535 L368 533 L352 480Z':
      'M273 407 L302 390 L343 411 L299 537 L201 550 L200 472Z'))
    part(front?'M366 515 L431 514 L481 583 L472 636 L344 636Z':
      'M209 517 L275 526 L282 650 L176 649Z')
  }
  leg(true);leg(false)
  const free=key.startsWith('free')
  if(free){
    const [ax,ay]=pivot(366+dx,247+dy,tilt,30,-99)
    link([0,0,98,0],ax,ay,bx,by,()=>{
      path('M-13 -20 Q20 -33 90 -24 L112 -15 L110 23 L23 27 L-16 20Z','#302531',4)
      path('M66 -24 L94 -26 L101 19 L77 21 L83 5Z','#cd3874',3)
    })
    joint(bx,by,19,'#d98268')
    link([0,0,100,0],bx,by,gx,gy,()=>{
      path('M-10 -13 Q28 -22 98 -10 L98 11 Q12 24 -13 11Z','#ffcfb0',3)
      path('M-7 6 Q24 11 78 4 L79 11 L16 17Z','#cd806e',0)
      path('M59 -15 L80 -13 L81 14 L60 15Z','#322434',3)
      path('M65 -13 L70 -13 L70 14 L65 14Z','#ed5380',1)
      path('M63 -15 L78 -13 L78 14 L63 16Z','#2e2033',3)
    })
    joint(gx,gy,20,'#352536')
    if(key==='freeslap'||key==='freecast'){
      at(gx,gy,-25,0,0,()=>{
        for(let k=-2;k<=1;k++)path('M'+(k*9)+' -9 l0 -25 l7 -2 l1 28Z','#ffc4a2',2)
      })
    }
  }
  at(366+dx,247+dy,tilt,366,247,()=>{
    path('M312 135 L344 130 L387 223 L432 237 L419 297 L307 302 L326 224Z','#28252c')
    part('M276 124 L244 113 L247 4 L418 2 '+(free?'L406 188 L421 247 ':'L468 272 L435 285 L418 262 ')+'L380 283 L311 307 L306 233 L322 171Z')
  })
  link([313,141,272,208],sx+reach*.6,sy,ex,ey,()=>{
    path('M289 124 Q326 104 343 144 L299 224 L252 202Z','#29242d')
    part('M282 135 Q316 107 341 137 L326 190 L289 230 L262 224 L281 185Z',2)
    path('M246 188 Q283 216 302 180 L292 206 L268 226 L244 205Z','#b43065',3)
  })
  joint(ex,ey,22,'#b93265')
  link([0,0,103,0],ex,ey,hx,hy,()=>{
    path('M-12 -15 Q3 -25 34 -16 L94 -10 L95 11 L16 20 Q-19 19 -12 -15Z','#e8a388',3)
    path('M2 -12 L75 -8 L51 4 L3 7Z','#ffdfc3',0)
    path('M-20 -30 L17 -27 Q8 0 19 26 L-19 29 L-30 4Z','#402533',3)
    path('M-15 -27 L6 -23 L0 0 L8 17 L-9 21 L-20 -6Z','#df427b',2)
    path('M61 -16 L82 -13 L82 14 L60 16Z','#241f2a',3)
    path('M65 -13 L69 -14 L69 13 L64 13Z','#eb5588',1)
  })
  if(id)heldWeapon(c,1,id,hx,hy,angle,key,t)
  else joint(hx,hy,19,'#342634')
  c.restore()
}
