// HD otaku. Original head, hood and backpack, articulated boxing guard and straight punch.
function drawBoxer(c,art,attack,t){
  const ink='#130f19',white='#fff7e8'
  function shape(path,fill,width=5){
    const p=new Path2D(path)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke(p)}
  }
  // Move trouser seams and folds with the joint beneath them. Ankle cuffs stay put.
  function pants(path,fill,width){
    if(!attack)path=path.replace(/(\d+) (\d+)/g,(_,a,b)=>{
      const x=Number(a),y=Number(b)
      const [kx,ky]=knees[x<340?0:1]
      const bend=idleEase((y-365)/90),shin=1-idleEase((y-455)/90)
      return (x+shin*((1-bend)*lean+bend*kx))+' '+(y+shin*((1-bend)*lift+bend*ky))
    })
    shape(path,fill,width)
  }
  function patch(path){
    c.save()
    c.clip(new Path2D(path))
    c.drawImage(art,0,0)
    c.restore()
  }
  function shoe(x,y){
    c.save()
    c.translate(x,y)
    shape('M-53 -61 Q-63 -32 -59 -9 L-43 -1 L83 -1 Q107 -9 93 -35 Q90 -44 57 -52 L25 -76Z','#d6c3ad',7)
    shape('M-56 -32 L-45 -68 L25 -77 L60 -50 L30 -35 L-14 -32 L-28 -47 L-35 -34Z','#166779',4)
    shape('M-52 -24 Q-18 -29 14 -19 Q50 -25 94 -27 L95 -14 L28 -8 L-53 -14Z',white,3)
    shape('M-20 -63 L6 -42 L21 -45 L7 -67 M37 -51 L55 -47 L73 -39 L43 -37Z',white,2)
    shape('M10 -61 L34 -73 M19 -53 L46 -64',null,4)
    c.restore()
  }
  function fist(x,y,angle,size){
    c.save()
    c.translate(x,y);c.rotate(angle);c.scale(size,size)
    shape('M-39 -23 L-14 -35 Q-5 -48 10 -43 L39 -35 Q49 -33 48 -20 Q60 -10 53 1 Q57 13 47 20 L39 33 Q33 41 8 40 L-37 25Z','#efae78',6)
    shape('M-25 -20 L-7 -34 L10 -40 L40 -31 L44 -18 L23 -9 L39 4 L15 8 L-15 -2Z','#ffdab0',0)
    shape('M-30 11 L8 18 L40 12 L42 25 L28 36 L-30 25Z','#bd674e',0)
    shape('M47 -20 L23 -23 M53 -1 L29 -6 M47 18 L30 10 M-15 6 Q-12 -15 10 -9 L27 3 Q30 15 8 12 L1 23','#f9bb88',4)
    c.restore()
  }
  function segment(x,y,u,v,r,s,sleeve){
    c.save()
    c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
    const d=Math.hypot(u-x,v-y)
    c.scale(d/100,r/50)
    const end=50*s/r
    shape('M0 -50 Q45 -55 100 '+(-end)+' Q117 0 100 '+end+' Q58 51 0 50 Q-46 0 0 -50Z',sleeve?'#246674':'#f5b580',6)
    shape('M-4 11 Q35 35 99 '+(end*.31)+' L98 '+(end-3)+' Q20 58 2 44Z',sleeve?'#103543':'#c77455',0)
    if(sleeve){
      shape('M-3 -36 Q28 -52 74 -33 L69 -25 L14 -24 L25 -30Z','#42929e',0)
      shape('M2 -24 L64 -26 L68 -18 L1 -15Z M2 -9 L70 -13 L70 -5 L10 0Z',white,1)
      shape('M62 18 L92 3 L78 21 L92 25 L57 39Z','#16414a',0)
    }else{
      shape('M64 -39 L85 -38 L89 37 L65 38Z','#222431',4)
      shape('M70 -31 L79 -27 L80 -10 L72 -7Z','#a3b0b2',0)
    }
    c.restore()
  }
  // The shoulder leads the elbow. At contact the knuckles turn over.
  const guard=attack?0:Math.sin(t/525)
  const raise=attack?0:Math.sin(t/525+.65)
  const [lean,lift,ex,ey,hx,hy,angle]=attack?sequence([
    [0,[0,0,244,318,346,236,-.85]],
    [.23,[-24,8,182,332,279,272,-.72]],
    [.33,[4,0,279,294,402,238,-.48]],
    [.43,[42,-4,414,233,591,213,-.06]],
    [.54,[40,-3,410,234,585,214,-.04]],
    [.76,[12,4,294,318,411,259,-.51]],
    [1,[0,0,244,318,346,236,-.85]]
  ],t):[2.8*raise,2*guard,244+4*guard,318+5*guard,346+6*raise,236+9*guard,-.85+.07*raise]
  c.save()
  c.lineJoin='round';c.lineCap='round'
  const knees=attack?null:[
    kneeOffset([246,366,182,460,177,547],lean,lift),
    kneeOffset([359,370,466,445,446,549],lean,lift)
  ]
  shoe(450,635);shoe(168,635)
  pants('M295 364 L415 330 Q510 359 518 429 L505 488 L514 542 L489 566 L392 569 L375 547 L386 474 L313 468Z','#353239',8)
  pants('M492 397 L471 441 L425 450 L487 453 L462 485 L398 499 L419 526 L497 514 L474 556 L395 557 L386 544 L393 467 L342 452Z','#191821',0)
  pants('M173 327 L357 381 Q352 441 267 486 L250 540 L241 565 L132 567 L105 541 L125 499 Q136 399 173 327Z','#38353b',8)
  pants('M171 367 L300 419 L253 461 L193 481 L247 483 L191 522 L239 516 L222 547 L127 541 L154 558 L241 561 L265 478 Q348 428 345 385Z','#1c1921',0)
  pants('M183 370 L201 376 L145 474 L133 532 L124 526 L130 471Z M212 380 L224 389 L165 479 L151 517 L146 504 L152 474Z',white,2)
  pants('M187 413 L214 395 L262 411 L227 418 L190 452 L203 423Z M158 491 L215 474 L182 492 L195 499 L161 511Z M424 403 L465 391 L483 406 L456 401 L421 432Z M413 474 L464 473 L437 484 L412 492Z','#514950',0)
  pants('M184 502 L215 493 L204 516 L185 520Z M412 501 L449 498 L466 505 L421 517Z','#292631',2)
  pants('M131 536 L165 545 L231 542 M175 470 L207 450 M457 455 L496 444',null,4)
  // Back arm stays up protecting the chin.
  segment(379+lean,242+lift,449+lean*.4,314+lift,52,40,true)
  segment(449+lean*.4,314+lift,497+lean*.3,240+lift-9*raise,39,29,false)
  fist(503+lean*.3,221+lift-9*raise,-1.1-.06*guard,.86)
  c.save()
  c.translate(-43+lean,4+lift);c.scale(.92,.92)
  patch('M75 63 H396 L281 365 L210 389 H72Z')
  shape('M255 200 Q299 151 418 169 Q538 210 530 338 Q527 422 442 439 Q364 471 213 389 L253 318Z','#215867',8)
  shape('M228 342 Q301 383 400 377 L322 358 L456 375 L512 330 L501 390 L441 426 L352 423 L230 386Z','#102f3c',0)
  shape('M229 375 Q388 459 499 395 L474 426 Q393 477 216 397Z','#1c4851',5)
  patch('M226 248 L295 82 L390 36 L572 42 L578 217 L527 306 L487 331 L406 323 L343 275Z')
  shape('M367 190 Q421 196 397 292 L359 348 L378 353 Q463 251 396 197Z','#352f37',6)
  shape('M421 294 L427 362 M469 270 L487 353',null,4)
  c.restore()
  segment(246+lean,222+lift,ex,ey+lift,64,51,true)
  segment(ex,ey+lift,hx,hy+lift,48,34,false)
  fist(hx,hy+lift,angle,1)
  c.restore()
}
