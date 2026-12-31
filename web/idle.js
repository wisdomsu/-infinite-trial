// Joint coordinates on a 320px battle cell, before mirroring the guard.
// Legs are hip, knee, ankle. Arms are elbow, wrist, radius and swing in radians.
const idleRigs=[
  {cell:2,shoulder:0.105,period:2800,weight:1.5,dip:1.1,
   legs:[[133,173,101,217,86,267],[170,173,204,215,215,268]],
   arms:[[87,132,149,109,47,-.083],[202,144,218,111,44,.13]]},
  {cell:2,period:3350,weight:2.1,dip:.65,
   legs:[[160,151,147,210,117,270],[187,151,200,213,189,268]],
   arms:[[125,131,151,147,32,-.065],[199,128,205,146,28,.05]]},
  null,
  {cell:0,period:3700,weight:1.2,dip:1.2,
   legs:[[144,144,137,202,94,267],[167,144,206,205,202,262]],
   arms:[[91,137,80,201,52,.078],[210,149,234,208,45,-.055]]}
]

// Solve the two fixed-length links from the moving hip to the planted ankle.
function kneeOffset([hx,hy,kx,ky,ax,ay],dx,dy){
  const thigh=(kx-hx)**2+(ky-hy)**2,shin=(kx-ax)**2+(ky-ay)**2
  const x=hx+dx-ax,y=hy+dy-ay,d=Math.hypot(x,y)
  const along=(shin-thigh+d*d)/(2*d)
  const side=Math.sign((hx-ax)*(ky-ay)-(hy-ay)*(kx-ax))
  const across=side*Math.sqrt(Math.max(0,shin-along*along))
  return [ax+(x*along-y*across)/d-kx,ay+(y*along+x*across)/d-ky]
}

function buildIdle(sheet,cell,row,i){
  const rig=idleRigs[i],canvas=document.createElement('canvas')
  canvas.width=canvas.height=320
  const ctx=canvas.getContext('2d')
  ctx.drawImage(sheet,rig.cell*cell,row*cell,cell,cell,0,0,320,320)
  const src=ctx.getImageData(0,0,320,320).data
  // Interpolate premultiplied colour, so transparent borders stay clean.
  for(let j=0;j<src.length;j+=4){
    for(let k=j;k<j+3;k++)src[k]*=src[j+3]/255
  }
  return {rig,canvas,ctx,src,out:ctx.createImageData(320,320),frame:-1}
}
function idleEase(x){
  x=Math.max(0,Math.min(1,x))
  return x*x*(3-2*x)
}
function renderStance({rig,ctx,src,out},phase){
  const shift=rig.weight*Math.sin(phase),dip=rig.dip*Math.sin(phase-.55)
  const knees=rig.legs.map(leg=>kneeOffset(leg,shift,dip))
  const [back,front]=rig.legs
  const mid=(back[0]+front[0])/2
  const lean=.009*Math.sin(phase-.8)
  const swing=Math.sin(phase-1.1)
  // Compute inverse joint motion on a small grid, then interpolate within each cell.
  const field=new Float32Array(41*41*2)
  for(let y=0;y<=320;y+=8)for(let x=0;x<=320;x+=8){
    const j=(y/8*41+x/8)*2
    let dx=shift-lean*(y-back[1]),dy=dip+lean*(x-mid)
    if(y>back[1]){
      dx=dy=0
      const share=idleEase((x-mid+18)/36)
      for(let k=0;k<2;k++){
        const leg=rig.legs[k],weight=k?share:1-share
        const bend=idleEase((y-leg[1])/(leg[3]-leg[1]))
        const shin=1-idleEase((y-leg[3])/(leg[5]-leg[3]))
        dx+=weight*shin*((1-bend)*shift+bend*knees[k][0])
        dy+=weight*shin*((1-bend)*dip+bend*knees[k][1])
      }
    }
    for(const [ex,ey,wx,wy,r,angle] of rig.arms){
      const a=angle*swing*idleEase(1-((x-wx)**2+(y-wy)**2)/(r*r))
      dx-=a*(y-ey)
      dy+=a*(x-ex)
    }
    // A fixed broad shoulder line tapering to the belt, independent of breathing.
    if(rig.shoulder){
      const torso=idleEase((y-53)/39)*idleEase((199-y)/64)
      dx+=Math.max(-10,Math.min(10,(x-159)*rig.shoulder*torso))
    }
    field[j]=dx
    field[j+1]=dy
  }
  const dst=out.data
  for(let y=12;y<312;y++){
    const v=(y%8)/8
    for(let x=8;x<312;x++){
      const g=((y>>3)*41+(x>>3))*2,u=(x%8)/8
      const a=(1-u)*(1-v),b=u*(1-v),d=(1-u)*v,e=u*v
      const sx=x-a*field[g]-b*field[g+2]-d*field[g+82]-e*field[g+84]
      const sy=y-a*field[g+1]-b*field[g+3]-d*field[g+83]-e*field[g+85]
      const p=((sy|0)*320+(sx|0))*4,q=(y*320+x)*4
      const fx=sx-(sx|0),fy=sy-(sy|0)
      for(let k=3;k>=0;k--){
        const l=p+k
        const value=(1-fy)*((1-fx)*src[l]+fx*src[l+4])+fy*((1-fx)*src[l+1280]+fx*src[l+1284])
        if(k===3){
          dst[q+3]=value
          if(!dst[q+3])break
        }else dst[q+k]=value*255/dst[q+3]
      }
    }
  }
  ctx.putImageData(out,0,0)
}
// Scale about the soles. Use the same proportions for every combat action.
const workerSize=[1.27,1.115]
function playIdle(c,idle,t){
  const frame=Math.floor(t/50)%(idle.rig.period/50)
  if(frame!==idle.frame){
    renderStance(idle,frame*50*2*Math.PI/idle.rig.period)
    idle.frame=frame
  }
  c.drawImage(idle.canvas,0,0,660,660)
  return frame
}
