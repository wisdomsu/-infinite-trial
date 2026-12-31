// Both fighters use absolute joint positions in their own illustration space.
// Only the limb between two pivots is foreshortened. Head and trunk stay rigid.
function battlePose(rest,keys,t){
  let start=0,from=rest
  for(const [end,to] of keys){
    if(t<=end){
      const u=idleEase((t-start)/(end-start))
      return from.map((v,i)=>v+(to[i]-v)*u)
    }
    start=end;from=to
  }
  const u=idleEase((t-start)/(1-start))
  return from.map((v,i)=>v+(rest[i]-v)*u)
}
function battleRig(c,image){
  const rad=Math.PI/180
  function path(d,fill,stroke=3,ink='#17131b'){
    const p=new Path2D(d)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.stroke(p)}
  }
  function part(d,outline=0){
    c.save()
    const p=new Path2D(d)
    c.clip(p);c.drawImage(image,0,0)
    if(outline){c.lineWidth=outline;c.strokeStyle='#16121b';c.stroke(p)}
    c.restore()
  }
  function at(x,y,angle,px,py,draw){
    c.save();c.translate(x,y);c.rotate(angle*rad);c.translate(-px,-py)
    draw()
    c.restore()
  }
  function link([ax,ay,bx,by],x,y,u,v,draw){
    c.save()
    c.translate(x,y)
    c.rotate(Math.atan2(v-y,u-x))
    c.scale(Math.hypot(v-y,u-x)/Math.hypot(by-ay,bx-ax),1)
    c.rotate(-Math.atan2(by-ay,bx-ax))
    c.translate(-ax,-ay)
    draw()
    c.restore()
  }
  function joint(x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function pivot(x,y,angle,dx,dy){
    const a=angle*rad
    return [x+dx*Math.cos(a)-dy*Math.sin(a),y+dx*Math.sin(a)+dy*Math.cos(a)]
  }
  return {path,part,at,link,joint,pivot}
}
