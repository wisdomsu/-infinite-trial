// Per-skill staging. Durations are visual milliseconds, independent of combat rounds.
// Motion, palette, first hit, hit spacing, projectile flight.
const skillCues={
  131:['cast','#b9fdff',450,190,150],
  132:['self','#75e9c1',390],
  133:['ram','#ffcc84',365],
  134:['shoot','#ff9045',320,145,80],
  135:['cut','#ff5158',340,230],
  136:['lob','#9eeaff',570,0,320],
  104:['shoot','#ffbc48',350,210,88],
  105:['shoot','#ff6340',490,0,112],
  106:['self','#71f5ad',420],
  107:['self','#43ffda',360],
  108:['cast','#e46586',535,0,235],
  109:['cast','#58ddff',545,0,205],
  110:['thrust','#a1efff',320],
  111:['lob','#ff8738',630,270,355],
  112:['ram','#ffad4d',365],
  113:['self','#39cfff',410],
  114:['cast','#84fff0',525,230,260],
  115:['dash','#dcfaff',330],
  116:['self','#8dff91',500],
  117:['palm','#ffcd73',400],
  118:['self','#6ff5ef',480],
  119:['cut','#ff3351',350],
  120:['cast','#ffac31',605,0,290],
  121:['cast','#95ff76',495,138,235],
  122:['cast','#ff692a',650,0,330],
  123:['cast','#78dfff',545,0,220],
  124:['self','#ffe491',550],
  125:['cast','#c899ff',545,0,245],
  126:['cast','#b98aff',525,170,265],
  127:['cast','#ffe37c',575],
  128:['thrust','#c68aff',325],
  129:['self','#64b3ff',480],
  130:['cast','#ff5025',525,290,235]
}
function choreography(s,weapon=0){
  if(!s || s.kind!=='主动'||!skillCues[s.id])return null
  const [style,color,first,gap=180,flight=0]=skillCues[s.id]
  const hits=Array.from({length:s.hits},(_,i)=>first+i*(gap||185))
  const last=hits.at(-1),length=last+(s.drain?720:style==='self'?640:475)
  const close=['thrust','cut','dash','ram','palm'].includes(style)
  let clip=style==='self'?'focus':style==='lob'?'toss':style==='dash'||style==='ram'||style==='palm'?'drive':style
  if(weapon && ['cast','toss','focus','drive'].includes(clip))clip='free'+clip
  function time(ms){
    if(style==='shoot'){
      const start=first-flight,end=last-flight
      if(ms<start)return .34*ms/start
      if(ms<end){
        const u=((ms-start)%gap)/gap
        return .34+.1*Math.sin(Math.PI*Math.pow(u,.65))
      }
      return .34+.66*(ms-end)/(length-end)
    }
    const launch=first-flight
    if(ms<launch)return .43*ms/launch
    if(ms<last)return .43+.08*(ms-launch)/(last-launch)
    const hold=last>launch ? .51 : .43
    return hold+(1-hold)*(ms-last)/(length-last)
  }
  return {id:s.id,style,color,hits,first,last,length,flight,close,weapon,clip,time}
}

function paintSkill(c,plan,ms,point,aim,sx,sy,x,y,r){
  const {id,style,color,hits,first,last,flight}=plan
  const tau=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v))
  const unit=r/70
  const at=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
  const dot=(x,y,d,col=color)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,d,0,tau);c.fill()}
  function line(coords,col=color,width=2,fill=false){
    c.beginPath()
    for(const p of coords)c.lineTo(...p)
    if(fill){c.fillStyle=col;c.fill()}
    else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  }
  function ring(d,col=color,width=2,aspect=1){
    c.beginPath();c.ellipse(0,0,d,d*aspect,0,0,tau);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  function halo(rad,col=color){
    const g=c.createRadialGradient(0,0,0,0,0,rad)
    g.addColorStop(0,'#fffddc');g.addColorStop(.26,col);g.addColorStop(1,col+'00')
    dot(0,0,rad,g)
  }
  function sparks(t,n=14,size=1){
    for(let j=0;j<n;j++)at(0,0,j*2.4,()=>{
      const a=(.1+t*(.5+j%5*.17))*r*size
      line([[a,-2],[a+r*.39*(1-t),0],[a,2]],j%3?color:'#ffffff',0,true)
    })
  }
  function cross(size,col){
    c.fillStyle=col
    c.fillRect(-size,-size*.26,size*2,size*.52)
    c.fillRect(-size*.26,-size,size*.52,size*2)
  }
  function leaf(size,col){
    c.fillStyle=col;c.beginPath();c.moveTo(-size,0)
    c.quadraticCurveTo(-3,-size,size,0);c.quadraticCurveTo(4,size,-size,0);c.fill()
    line([[-size,0],[size,0]],'#fff8c6',1)
  }
  function sword(size){
    c.save();c.scale(size,size)
    line([[-20,-5],[19,-4],[34,0],[19,4],[-20,5]],'#fffde2',0,true)
    line([[-21,2],[26,0]],color,3);line([[-21,-13],[-21,13]],'#ffbc47',5)
    line([[-37,0],[-21,0]],'#ffbc47',5);c.restore()
  }
  function bolt(ax,ay,bx,by,n){
    const pts=[]
    for(let j=0;j<=12;j++){
      const u=j/12,off=Math.sin(j*47+n*3+Math.floor(ms/45))*Math.sin(u*Math.PI)*15
      pts.push([ax+(bx-ax)*u+off*.4,ay+(by-ay)*u+off])
    }
    line(pts,color,5);line(pts,'#ecffff',1.6)
  }
  function flame(size){
    for(let k=0;k<9;k++){
      const z=k/9
      dot(-z*size*2.7,Math.sin(ms*.037+k*5)*z*size*.42,size*(1-z)*.88,k%2?'#ffa71e':'#ff4110')
    }
    dot(0,0,size,'#ff4811');dot(2,0,size*.76,'#ffac19');dot(4,-2,size*.49,'#fffbc1')
  }
  const u=clamp(ms/first),after=clamp((ms-last)/(plan.length-last))
  c.save();c.lineCap='round';c.lineJoin='round';c.shadowBlur=10;c.shadowColor=color
  if(style==='self'){
    at(sx,sy,0,()=>{
      c.globalAlpha=Math.min(1,u*2,2*(1-after))
      const spin=ms*.005,pulse=.78+.22*Math.sin(spin)
      at(0,r*.88,0,()=>ring(r*(.55+u*.37),color,3,.24))
      if(id===106){
        for(let j=0;j<4;j++)at(0,(j-2)*13,-.2,()=>ring(r*.56,'#f9ffe8',6,.23))
        cross(17,color)
      }else if(id===107){
        at(r*.42,-r*.95+u*r*.64,-.8,()=>{
          c.fillStyle='#c8fbff';c.fillRect(-9,-31,18,41);c.fillStyle='#159889';c.fillRect(-6,-22,12,27)
          line([[-13,-32],[13,-32]],'#ffffff',4);line([[0,10],[0,30]],'#ffffff',2)
        })
        line([[-55,12],[-24,12],[-12,-10],[0,24],[9,-26],[20,12],[57,12]],color,3)
      }else if(id===113){
        for(let j=0;j<7;j++){
          const a=j*tau/7+spin*.2,dx=Math.cos(a)*r*.76,dy=Math.sin(a)*r*.83
          line([[0,0],[dx*.45,dy*.45],[dx,dy*.45],[dx,dy]],color,2);dot(dx,dy,4,'white')
        }
      }else if(id===116){
        for(let j=0;j<13;j++){
          const v=(j/13+ms/1100)%1
          at(Math.sin(v*6+j*3)*r*.68,r*(1-2.1*v),spin+j,()=>leaf(10,j%2?'#6acf52':'#e2ff8c'))
        }
      }else if(id===118){
        at(0,0,spin,()=>{
          const d=r*.61*pulse
          ring(d,'#a2fff5',2)
          for(let j=0;j<2;j++)at(0,0,j*Math.PI,()=>{
            c.fillStyle=j?'#1c3144':'#d8fffa';c.beginPath();c.arc(0,0,d,0,Math.PI);c.fill()
            dot(d/2,0,d/2,c.fillStyle);dot(d/2,0,4,color)
          })
        })
      }else if(id===124){
        c.fillStyle='#ffe3994d';c.fillRect(-r*.5,-sy,r,r*.85+sy)
        at(0,-r,0,()=>ring(r*.52,'#fffbe3',4,.25))
        cross(25,'#fff6ab')
        for(const dir of [-1,1])for(let k=0;k<5;k++)at(dir*(26+k*6),12-k*8,dir*-.8,()=>leaf(21,'#fff6d2'))
      }else{
        for(let j=0;j<4;j++)at(0,r*(.8-((ms/420+j*.45)%1.8)),0,()=>ring(r*(.46+j*.06),j%2?color:'#afeaff',2,.28))
        for(let j=0;j<10;j++)dot(Math.sin(spin+j*27)*r*.7,r*(1-((ms/400+j*.25)%2)),3,'#e2faff')
      }
      if(ms>=first)for(let j=0;j<5;j++)at((j-2)*24,-after*68+Math.sin(j*15)*24,0,()=>cross(6,plan.id===129||plan.id===113?'#90ceff':'#b6ffcc'))
    })
    c.restore();return
  }
  const gun=style==='shoot'
  const pose=armedPose(plan.weapon,plan.clip,plan.time(ms),aim)
  
  const [mx,my]=gun?point(469+128*Math.cos(aim*Math.PI/180)+41*Math.sin(aim*Math.PI/180),166+128*Math.sin(aim*Math.PI/180)-41*Math.cos(aim*Math.PI/180)):plan.clip.startsWith('free')?point(pose[9],pose[10],true):point(pose[5],pose[6])
  if(flight&&!gun&&ms<last){
    at(mx,my,0,()=>{c.globalAlpha=.8*u;halo(24*unit);ring(12+6*Math.sin(ms*.018),color,1.6)})
  }
  if(id===127 && ms>first*.22 && after<.66){
    const drop=idleEase((u-.58)/.42)
    c.save()
    c.globalAlpha=Math.min(1,(u-.22)*4,1-after/.66)
    at(x,y-(1-drop)*r*1.36,Math.PI/2,()=>sword(2.1*unit))
    if(u===1){
      line([[x,0],[x,y+r]],'#ffec94',9)
      line([[x-r,y],[x+r,y]],'#fffbe4',3)
    }
    c.restore()
  }
  if(plan.close && ms>first*.52 && after<.66){
    at(x,y,0,()=>{
      c.globalAlpha=Math.min(1,(u-.52)*3,1-after/.66)
      if(id===110||id===128){
        const dir=id===110?1:-1
        for(let j=-1;j<=1;j++)line([[-dir*r*2.2,j*16],[dir*r*(u-.55),j*5]],j?'#ffffff':color,j?2:8)
        if(id===128)for(let j=0;j<8;j++)at(Math.sin(j*8+ms*.01)*r*.6,j*11-45,j,()=>leaf(9,'#48216b'))
      }else if(id===112){
        for(let j=-2;j<=2;j++)line([[-2.6*r,j*13],[-r*.14,j*11]],color,4)
        at(0,0,0,()=>ring(r*(.2+after),color,6,.98))
      }else if(id===115){
        for(let j=0;j<14;j++)at(-r*(j/7)+u*20,Math.cos(j*37+ms*.006)*r*.81,j,()=>{
          for(let k=0;k<3;k++){c.rotate(Math.PI/3);line([[-6,0],[6,0]],'#ddffff',1.8)}
        })
        line([[-2*r,r*.5],[r*.6,-r*.5]],'#faffff',4)
      }else if(id===117){
        at(0,0,-.35,()=>{
          dot(0,4,19,color)
          for(let j=0;j<5;j++)line([[-17+j*8,0],[-21+j*10,-25-Math.sin(j*.8)*12]],'#ffe0a0',7)
        })
        for(let j=0;j<8;j++)at(0,0,j*.785,()=>line([[18,0],[36,7],[40,-2],[68,5]],'#392532',3))
      }else if(id===119){
        at(0,0,.8,()=>{line([[-r*1.4,0],[0,-12],[r,0],[0,6]],'#c20433',0,true);line([[-r,0],[r,0]],'#ffccc5',3)})

      }
    })
  }
  for(const [j,hit] of hits.entries()){
    const age=ms-hit,v=clamp((age+flight)/flight),impact=clamp(age/335)
    const ty=y+(j-(hits.length-1)/2)*11
    if(flight && age>=-flight && age<0){
      const rise=({111:-r*1.16,114:j?r:-r,121:(j%2?1:-1)*r*(.33+.1*j),126:(j-1)*r*.84})[id]||0
      const pos=q=>[mx+(x-mx)*q,my+(ty-my)*q+4*rise*q*(1-q)]
      const [px,py]=pos(v),angle=Math.atan2(ty-my+4*rise*(1-2*v),x-mx)
      if(gun){
        at(mx,my,angle,()=>{
          for(let k=0;k<7;k++)at(0,0,k*tau/7,()=>line([[0,0],[14+(k%3)*7,0]],color,5))
          dot(0,0,9,'#fffade')
          if(id===105)for(let k=0;k<3;k++)at(k*21,0,0,()=>ring(15-k*3,'#ff864a',2,.95))
        })
        line([[mx,my],[px,py]],color,id===105?8:3)
        line([pos(v*.54),[px,py]],'#ffffcb',2)
      }else if(id===109||id===131){
        for(let k=0;k<3;k++)bolt(mx,my,px,py,k)
      }else if(id===108||id===125){
        line([[mx,my],[px,py]],color,3)
        at(px,py,angle,()=>{if(id===108)line([[-20,-9],[5,0],[-20,9]],color,5);else halo(22)})
      }else if(id===130){
        at(mx,my,angle,()=>{
          const d=Math.hypot(px-mx,py-my)
          c.shadowBlur=5
          for(let k=0;k<3;k++){
            const points=[]
            for(const sign of [1,-1])for(let l=0;l<=28;l++){
              const q=sign>0?l/28:1-l/28
              const spread=(5+q*38)*(1-.3*k)
              const noise=1+.22*Math.sin(l*17+sign+ms*.05)
              points.push([q*d*(1-k*.1),sign*spread*noise])
            }
            line(points,['#ff4911aa','#ff8715d0','#ffdf68'][k],0,true)
          }
          for(let k=0;k<16;k++)dot(d*(1+Math.sin(k*12+ms*.01)*.08),Math.sin(k*3+ms*.03)*40,2+k%5,'#ffb848')
        })
      }else if(id!==111||!j){
        for(let k=8;k>0;k--)at(...pos(Math.max(0,v-k*.025)),0,()=>{
          c.globalAlpha=.55-k*.06;dot(0,0,12-k,color)
        })
        at(px,py,angle,()=>{
          c.scale(unit,unit)
          if(id===111){
            c.rotate(v*tau);c.fillStyle='#302926';c.fillRect(-9,-12,18,24);c.fillStyle='#ffa234';c.fillRect(-8,-7,16,6);dot(0,-15,4,'#ffeb8b')
          }else if(id===114)sword(1.12)
          else if(id===120){
            c.rotate(v*4);c.fillStyle='#ffe189';c.fillRect(-11,-20,22,40)
            line([[-6,-11],[5,-11],[-4,1],[6,1],[0,12]],'#aa260e',3)
            line([[0,-16],[0,7]],'#bd3412',2)
          }else if(id===121)leaf(18,j%2?'#f7ec98':'#91fa77')
          else if(id===122){c.shadowColor='#ff3700';c.shadowBlur=22;flame(21)}
          else if(id===123||id===136){
            line([[-32,-7],[0,-10],[34,0],[0,10],[-32,7],[-18,0]],'#69dfff',0,true)
            line([[-24,-4],[32,0],[-10,3]],'#eeffff',0,true)
          }else if(id===126){halo(22);ring(12,'#eacfff',2);dot(0,0,6,'#fffaff')}
        })
      }
    }
    if(age>=0&&impact<1)at(x,ty,0,()=>{
      c.globalAlpha=1-impact
      if([111,120,122,130].includes(id)){
        for(let k=0;k<9;k++)at(Math.cos(k*2.4)*r*.61*impact,Math.sin(k*2.4)*r*.57*impact-impact*20,k,()=>flame(17*(1-impact)+6))
      }
      if(id===109||id===131)for(let k=0;k<6;k++)bolt(0,0,Math.sin(k)*r,Math.cos(k)*r,k)
      if(id===123||id===136)for(let k=0;k<8;k++)at(0,0,k*tau/8,()=>line([[12,-7],[24+r*impact,0],[12,7]],'#c4faff',0,true))
      if(id===105)line([[0,0],[r,-r*.22]],'#ffba56',6)
      if(id===121)at(0,0,j*2,()=>leaf(26,color))
      halo(r*(.22+impact*.47));ring(r*(.14+impact*.72),color,3*(1-impact))
      sparks(impact,hits.length>1?9:16)
    })
  }
  if([108,119,125].includes(id)&&ms>last){
    for(let k=0;k<8;k++){
      const v=clamp(after*1.6-k*.077)
      if(!v||v===1)continue
      const targetX=plan.close?mx-60:sx
      at(x+(targetX-x)*v,y+((plan.close?my:sy)-y)*v+Math.sin(v*Math.PI)*r*Math.cos(k*3)*.68,0,()=>{
        if(id===125)halo(14)
        else dot(0,0,6,id===119?'#ff1e43':'#ee779b')
      })
    }
  }
  c.restore()
}
