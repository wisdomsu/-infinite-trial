from check_art import run
run('party',"""
 document.body.replaceChildren()
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='margin:0;background:#48536a;font-size:0'
 for(const i of [1,2]){
   for(const [id,key] of [[201,'shoot'],[202,'cut'],[203,'cast']]){
     for(const t of [0,.23,.43,.6,.9]){
       const n=document.createElement('canvas')
       n.dataset.kind=i;n.dataset.weapon=id;n.width=n.height=660;n.aim=-14
       spriteFrame(n,t?key:'idle',t)
       const sample=document.createElement('canvas')
       sample.width=sample.height=800;sample.style.width='200px'
       sample.getContext('2d').drawImage(n,n.width===660?40:-180,n.width===660?90:-332)
       document.body.append(sample)
     }
   }
 }
""",1040,1370)
for i in [1,2]:
    run('weapons-'+str(i),f"const heroIndex={i};"+"""
 initKit(heroIndex)
 for(const [id,k] of [[201,'shoot'],[202,'cut'],[203,'cast']]){
   put(config.equipment.find(o=>o.basic===id))
   equip(kit.bag.length-1,1)
   check(+document.querySelector('.fitting').dataset.weapon===id,'fitting')
   start(heroIndex)
   const canvas=$('hero').querySelector('canvas')
   check(+canvas.dataset.kind===heroIndex,'role')
   for(const clip of ['idle','hit','dodge',k,'death']){
     for(const t of [0,.15,.43,.68,1]){
       check(spriteFrame(canvas,clip,t),clip)
       const ctx=canvas.getContext('2d'),size=canvas.width
       const border=ctx.getImageData(size-1,0,1,size).data
       check(!border.some((v,k)=>k%4===3&&v>80),clip+' cropped '+id+' '+t)
     }
   }
   spriteFrame(canvas,'idle',0)
   const p=fight.p
   fight.play('punch')
   const event=frames.find(f=>f.side==='hero')
   await animateMove(event,{frame:.40})
   check(canvas.dataset.clip===k,'weapon clip')
   choose()
   initKit(heroIndex)
 }
 start(heroIndex)
 const p=fight.p
 p.extra=[skillBy(122)]
 await animateMove({side:'hero',name:p.extra[0].name,value:'−10',p},{frame:.4})
 check($('hero').querySelector('canvas').dataset.clip==='freecast','spell')
 """,520,930)
