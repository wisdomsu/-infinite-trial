// Rig in the original 660px illustration coordinates. A pose specifies belt position,
// spine angle, near elbow/knuckles, far elbow/knuckles, and shoulder follow-through.
const workerGuard=[321,309,3,208,218,318,144,435,238,438,138,0]
const workerMoves={
  punch:[
    [.21,[302,318,-6,160,221,257,158,393,233,436,141,-10]],
    [.32,[329,311,8,266,199,385,144,422,243,428,150,24]],
    [.43,[360,314,19,462,164,611,155,437,266,484,174,96]],
    [.49,[360,314,19,462,164,611,155,437,266,484,174,96]],
    [.67,[341,316,12,312,214,434,167,440,248,456,152,40]]],
  heavy_strike:[
    [.18,[300,347,-10,122,201,195,78,398,256,453,162,-16]],
    [.30,[292,324,-12,139,133,246,48,406,224,470,143,-10]],
    [.37,[330,306,7,288,91,427,55,447,245,481,161,55]],
    [.43,[366,353,32,468,242,599,325,480,330,531,246,82]],
    [.55,[370,365,35,464,270,584,355,490,343,531,259,78]],
    [.76,[347,353,18,288,314,410,297,464,297,475,194,16]]],
  dodge:[
    [.22,[293,331,-12,160,217,267,156,375,225,425,139,0]],
    [.43,[263,388,-26,117,235,226,146,348,239,413,163,-5]],
    [.57,[264,392,-25,120,236,229,155,349,246,416,168,-5]],
    [.78,[295,360,-6,179,251,308,199,412,258,447,163,0]]],
  hit:[
    [.13,[296,323,-22,138,196,248,124,397,182,497,110,0]],
    [.34,[277,347,-19,117,216,228,159,380,217,489,177,-5]],
    [.65,[306,368,13,200,316,330,281,441,314,465,225,0]]],
  death:[
    [.14,[290,327,-17,129,224,238,163,383,206,487,150,0]],
    [.38,[305,423,15,232,399,365,411,463,415,510,475,0]],
    [.54,[302,487,6,188,464,231,584,437,458,473,559,0]],
    [.72,[321,491,-48,131,524,221,599,283,338,378,394,0]],
    [.86,[337,500,-97,163,576,296,599,208,486,327,513,0]],
    [.92,[337,491,-91,170,571,301,590,208,473,327,503,0]],
    [1,[337,500,-97,163,576,296,599,208,486,327,513,0]]]
}
function workerPose(key,t){
  if(key==='idle'){
    const a=t*Math.PI*2/2800,b=Math.sin(a),g=Math.sin(a-.65)
    return [321+2.6*b,309+2*g,3,208+3*b,218+3*g,318+3*g,144+6*g,
      435+2*b,238-2*g,438+2*b,138-5*g,0]
  }
  let prev=workerGuard,at=0
  for(const [end,next] of workerMoves[key]){
    if(t<=end)return prev.map((v,i)=>v+(next[i]-v)*idleEase((t-at)/(end-at)))
    prev=next;at=end
  }
  if(at===1)return prev
  return prev.map((v,i)=>v+(workerGuard[i]-v)*idleEase((t-at)/(1-at)))
}

function drawWorker(c,art,key,t,id=0,aim=0){
  const [x,y,deg,ex,ey,fx,fy,bx,by,gx,gy,reach,wrist]=(id||typeof armedKeys!=="undefined"&&armedKeys[key])?armedPose(id,key,t,aim):workerPose(key,t)
  const angle=deg*Math.PI/180
  const ink='#1b1013'
  function shape(path,fill,line=3){
    const p=new Path2D(path)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=ink;c.lineWidth=line;c.stroke(p)}
  }
  function patch(path){
    c.save()
    c.clip(new Path2D(path))
    c.drawImage(art,0,0,660,660)
    c.restore()
  }
  function around(px,py,rotation,ax,ay){
    c.save();c.translate(px,py);c.rotate(rotation);c.translate(-ax,-ay)
  }
  function shoulder(sx,sy){
    return [x+(sx-321)*Math.cos(angle)-(sy-309)*Math.sin(angle),
            y+(sx-321)*Math.sin(angle)+(sy-309)*Math.cos(angle)]
  }
  function arm([sx,sy],elbowX,elbowY,handX,handY,near){
    const length=Math.hypot(elbowX-sx,elbowY-sy)
    around(sx,sy,Math.atan2(elbowY-sy,elbowX-sx),0,0)
    const d=length
    shape(`M-25 -36 Q0 -61 ${d*.54} -39 Q${d+34} -40 ${d+30} 4 Q${d+22} 47 ${d*.55} 38 Q-36 59 -45 6 Q-46 -21 -25 -36Z`,'#bd6d45',5)
    shape(`M-36 -14 Q-9 -50 ${d*.66} -30 L${d+16} -17 Q${d*.75} 20 11 25 L-24 20Z`,'#ecaa78',0)
    shape('M-28 -13 Q-15 -39 19 -32 L33 -25 L9 -18 L-10 1Z','#ffd6a1',0)
    shape(`M-14 36 Q18 25 ${d*.6} 12 L${d+22} 4 L${d} 24 L${d*.47} 34Z`,'#834026',0)
    shape('M-19 -9 L-4 -24 L-9 -8 L11 -17 L8 -6 L-3 3Z','#f7bc86',0)
    shape('M-17 29 Q-1 37 29 19 L17 33 L-5 37Z','#9a5431',0)
    shape('M-35 14 Q-22 33 9 19 M-10 -16 L-3 -23 M-6 -11 L6 -24 M7 -16 L13 -23',null,2)
    c.restore()
    const a=Math.atan2(handY-elbowY,handX-elbowX)
    around(elbowX,elbowY,a,0,0)
    const r=Math.hypot(handX-elbowX,handY-elbowY)
    shape(`M-20 -25 Q5 -43 43 -34 L${r-9} -21 L${r-8} 23 Q-24 59 -29 8Z`,'#de9062',4)
    shape(`M-19 -15 Q1 -38 45 -27 L${r-22} -15 L49 -3 L24 9 L30 -2 Q4 12 -19 4Z`,'#ffca93',0)
    shape(`M-23 9 Q-3 25 ${r-28} 6 L${r-29} 23 Q-11 47 -23 9Z`,'#a95732',0)
    shape('M-11 -8 Q17 -24 58 -19 L27 -15 L38 -9 L10 -6Z','#ffe2b6',0)
    shape('M31 28 Q50 20 73 13 L59 22 L65 20 L43 29Z','#793e27',0)
    shape('M60 -22 L52 -15 M62 -19 L59 -16 M-6 19 L-1 15 M-3 23 L10 16 M35 -9 L40 -14',null,1.1)
    shape('M-6 -9 Q6 -18 25 -18 M14 18 L29 11 M25 17 L34 11 M6 15 L10 11',null,1.7)
    c.restore()
    if(near){
      around(handX,handY,a+.53,313,149)
      patch('M269 156 L293 132 Q314 111 338 132 L344 150 L339 157 L311 181 L289 193 L282 173Z')
    }else{
      around(handX,handY,a+1.48,433,141)
      patch('M397 104 L463 101 L465 172 L444 184 L417 181 L411 161 L400 148Z')
    }
    c.restore()
  }
  function leg(front){
    const bone=front?[365,330,436,424,444,561]:[282,325,205,441,179,564]
    const [hx,hy,kx,ky,ax,ay]=bone
    const dx=x-321,dy=y-309
    const down=key==='death'?idleEase((t-.38)/.48):0
    const footX=ax+down*((front?552:514)-ax),footY=ay+down*((front?538:555)-ay)
    const [kxOff,kyOff]=kneeOffset(bone,dx-footX+ax,dy-footY+ay)
    let kneeX=kx+kxOff+footX-ax
    // The near thigh turns toward the camera as he falls. Keep the trouser
    // cuff and knee above the ground instead of following the rear IK branch.
    let kneeY=ky+kyOff+footY-ay
    if(!front && down){
      const roll=idleEase(down/.46)
      kneeX+=(footX-107-kneeX)*roll
      kneeY+=(493+24*down-kneeY)*roll
    }
    const upper=Math.atan2(kneeY-hy-dy,kneeX-hx-dx)-Math.atan2(ky-hy,kx-hx)
    const lower=Math.atan2(footY-kneeY,footX-kneeX)-Math.atan2(ay-ky,ax-kx)
    // Rounded knee beneath the overlapping trouser panels during deep flexion.
    around(kneeX,kneeY,lower,0,0)
    shape('M-29 -21 Q-8 -36 18 -21 Q28 1 19 25 Q6 38 -24 22Z','#392f2d',4)
    c.restore()
    around(hx+dx,hy+dy,upper,hx,hy)
    if(down){
      const direction=Math.atan2(ky-hy,kx-hx)
      c.translate(hx,hy)
      c.rotate(direction)
      c.scale(Math.hypot(kneeX-hx-dx,kneeY-hy-dy)/Math.hypot(kx-hx,ky-hy),1)
      c.rotate(-direction)
      c.translate(-hx,-hy)
    }
    if(!front){
      shape('M247 303 L306 335 L236 446 L174 450 L188 394Z','#443630',3)
      shape('M191 397 L263 381 L214 410 L233 407 L182 434Z','#241c1b',0)
    }
    patch(front?'M312 295 L407 289 L479 399 Q461 444 424 450 L394 431 L305 366Z':
      'M232 352 L285 310 L342 330 L290 388 L238 450 Q187 489 161 440Z')
    c.restore()
    c.save()
    if(key==='idle'){
      c.beginPath();c.rect(0,0,660,573);c.clip()
    }
    around(kneeX,kneeY,lower,kx,ky)
    patch(front?'M390 416 Q426 391 457 405 L483 432 L503 563 L455 590 L404 594 L380 534Z':
      'M158 444 Q192 410 235 440 L243 458 L222 561 L205 589 L144 588 L116 533Z')
    c.restore()
    c.restore()
    around(footX,footY,down*-1.21,ax,ay)
    patch(front?'M391 558 L472 541 L551 614 L549 650 L399 645Z':
      'M123 547 L222 548 L218 648 L108 648Z')
    c.restore()
  }
  c.save()
  c.lineJoin='round';c.lineCap='round'
  c.translate(330,635)
  c.scale(.96,.902)
  c.translate(-321,-638)
  around(x,y,0,321,309)
  shape('M219 275 L388 266 L418 336 L335 365 L245 359 L197 332Z','#382c2a',4)
  c.restore()
  leg(true)
  leg(false)
  arm(shoulder(382,173),bx,by,gx,gy,false)
  around(x,y,angle,321,309)
  patch('M249 266 L377 245 L403 314 L366 325 L325 357 L284 376 L220 337Z')
  patch('M228 100 L257 85 L287 0 L396 0 L396 102 L359 113 L391 135 L399 179 L389 236 L417 307 L351 335 L290 316 L240 341 L200 292 L219 243 L236 143Z')
  // Paint the vest underneath the moving foreground arm.
  shape('M213 137 Q225 98 248 100 L275 113 L303 167 L317 236 L227 249 L212 213Z','#b54510')
  shape('M221 138 Q235 102 250 105 L264 119 L230 174 L217 188Z','#ef771a',0)
  shape('M223 163 L257 106 L284 142 L292 189 L233 220Z','#f48224',0)
  shape('M221 228 L314 218 L316 241 L219 251Z','#ead6bb',2)
  shape('M226 209 L267 181 L245 205 L292 188 L304 208 L259 215Z','#973307',0)
  shape('M225 123 L248 115 L229 145 M244 220 L272 211 M253 223 L285 213',null,1.8)
  shape('M244 234 L279 224 L275 233 L295 231 L285 237 L246 243Z','#b99f88',0)
  shape('M270 92 L290 77 L313 118 L335 164 L330 267 L316 214 L290 140Z','#e3d3c4')
  shape('M281 100 L306 151 L298 143 M309 160 L321 201 L322 172',null,2)
  shape('M333 158 L344 164 L342 196 L331 213Z','#fff1e2',0)
  c.save()
  if(key==='death')c.translate(45*idleEase((t-.54)/.32),0)
  patch('M177 278 L231 280 L245 304 L282 326 L262 380 L195 411 L156 393Z')
  c.restore()
  c.restore()
  const [sx,sy]=shoulder(230,147)
  arm([sx+reach,sy],ex,ey,fx,fy,true)
  if(id)drawWeapon(c,id,fx,fy,wrist,key,t)
  c.restore()
}
