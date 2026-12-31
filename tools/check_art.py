"""Preview the local M1 build with an isolated Edge profile and a temporary web copy."""
import main, shutil, sys, threading
from pathlib import Path
from browser_check import CheckHandler, run_page, test_folder
ids=['worker','punk','otaku','zombie_guard']
def run(name,js,width=900,height=940):
    with test_folder() as tmp:
        folder=Path(tmp)
        site=folder/'web'
        shutil.copytree(main.web,site)
        test="""
<script>
const timer=setInterval(async ()=>{
 if(!config)return
 clearInterval(timer)
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 try{
 """+js+"""
 document.title='PASS-ART'
 }catch(e){document.title='FAIL '+e;document.body.textContent=e.stack}
 await fetch('/test-result',{method:'POST',body:document.title})
},50)
</script>"""
        with (site/'index.html').open('a',encoding='utf8') as page:
            page.write(test)
        with main.ThreadingHTTPServer(('127.0.0.1',0),main.partial(CheckHandler,directory=str(site))) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            edge=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
            cmd=[edge,'--headless','--disable-gpu','--no-first-run','--hide-scrollbars',
                 '--window-size=%s,%s'%(width,height),'--user-data-dir='+str(folder/'profile'),
                 '--virtual-time-budget=10500','--dump-dom','--screenshot='+str(main.root/'art/checks'/(name+'.png')),
                 'http://127.0.0.1:'+str(server.server_port)+('/?art=legacy' if name=='legacy' else '')]
            try:
                run_page(server,cmd,'PASS-ART')
                print('PASS',name)
            finally:
                server.shutdown()
if __name__=='__main__':
    for name in sys.argv[1:] or ids+['gamer-actions','guard-actions','worker-actions','worker-size','idle-playback','selection','mobile','finish','legacy','redraw']:
        if name=='comparison':
            run(name,"""
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='background:#141c29;margin:0'
 const page=document.createElement('canvas')
 page.width=920;page.height=1152
 document.body.replaceChildren(page)
 const g=page.getContext('2d')
 g.textAlign='center'
 g.font='bold 21px Microsoft YaHei'
 g.fillStyle='#f4f7fc'
 ;['搬砖大叔','精神小妹','宅男','失控巡卫'].forEach((name,i)=>g.fillText(name,201+i*204,45))
 const keys=['idle','punch','skill','dodge','hit','death']
 const labels=['待机','普攻','专属','闪躲','受击','倒地']
 keys.forEach((action,j)=>{
   const y=70+j*179
   g.fillStyle=j%2?'#303e55':'#37465d'
   g.fillRect(12,y,896,175)
   g.fillStyle='#ffc970'
   g.fillText(labels[j],60,y+96)
   for(let i=0;i<4;i++){
     const n=document.createElement('canvas')
     n.width=n.height=660;n.dataset.kind=i
     const key=action==='skill'?['heavy_strike','slap','snack','pounce'][i]:action==='punch'&&i===3?'attack':action
     check(spriteFrame(n,key,[900,.43,.43,.43,.16,1][j]),key)
     const w=i===0?workerSize[0]*150:150,h=i===0?workerSize[1]*150:150
     g.drawImage(n,201+i*204-w/2,y+163-h*.962,w,h)
   }
 })
 """,950,1248)
        elif name in ('gamer-actions','guard-actions'):
            run(name,"const i="+str(2 if name=='gamer-actions' else 3)+";"+"""
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='background:#46526b;margin:0;font-size:0'
 document.body.replaceChildren()
 const clipped=[]
 const probe=document.createElement('canvas')
 probe.width=probe.height=660;probe.dataset.kind=i
 const ctx=probe.getContext('2d',{willReadFrequently:true})
 for(const key of Object.keys(packs.get(i).clips)){
   const edges=new Set()
   for(let f=0;f<=64;f++){
     spriteFrame(probe,key,key==='idle'?f*60:f/64)
     const p=ctx.getImageData(0,0,660,660).data
     for(let j=0;j<660;j++){
       if(p[j*2640+3]>80)edges.add('left')
       if(p[j*2640+2639]>80)edges.add('right')
       if(p[j*4+3]>80)edges.add('top')
       if(p[(659*660+j)*4+3]>80)edges.add('bottom')
     }
   }
   if(edges.size)clipped.push(key+' '+[...edges])
   for(const t of [0,.22,.43,.55,.72,1]){
     const n=document.createElement('canvas')
     n.width=n.height=660;n.style='width:166px';n.dataset.kind=i
     document.body.append(n)
     spriteFrame(n,key,key==='idle'?(i===2?525*Math.PI*2:3700)*t:t)
   }
 }
 check(!clipped.length,clipped.join('; '))
 """,1026,1092)
        elif name=='worker-actions':
            run(name,"""
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='background:#46526b;margin:0;font-size:0'
 document.body.replaceChildren()
 for(const key of Object.keys(packs.get(0).clips)){
   for(const t of [0,.22,.43,.55,.72,1]){
     const n=document.createElement('canvas')
     n.width=n.height=660;n.style='width:166px';n.dataset.kind=0
     document.body.append(n)
     spriteFrame(n,key,key==='idle'?2800*t:t)
     n.style.scale='none'
     const p=n.getContext('2d').getImageData(0,0,660,660).data
     for(let j=0;j<660;j++){
       check(Math.max(p[j*2640+3],p[j*2640+2639],p[j*4+3],p[(659*660+j)*4+3])<64,'worker edge '+key+' '+t)
     }
   }
 }
 """,1026,1092)
        elif name=='worker-size':
            run(name,"""
 document.body.style.cssText='width:390px;margin:0'
 start(0)
 const unit=$('hero'), body=unit.firstElementChild, stage=unit.parentElement
 const ctx=body.getContext('2d')
 const area=stage.getBoundingClientRect()
 const move=animateMove({side:'hero',name:'大力重击',value:'−24'})
 await new Promise(done=>setTimeout(done,240))
 const contact=body.getBoundingClientRect()
 await move
 const rest=body.getBoundingClientRect()
 for(const key of Object.keys(packs.get(0).clips)){
   const r=['heavy_strike','punch'].includes(key)?contact:rest
   const helmetWidths=[]
   let left=660,right=0,top=660,bottom=0
   for(let f=0;f<=56;f++){
     spriteFrame(body,key,key==='idle'?f*50:f/56)
     const pixels=ctx.getImageData(0,0,660,660).data
     if(key==='idle'){
       let x0=660,x1=0
       for(let j=0;j<660*112*4;j+=4)if(pixels[j+3]>128){
         x0=Math.min(x0,(j>>2)%660);x1=Math.max(x1,(j>>2)%660)
       }
       helmetWidths.push(x1-x0)
     }
     for(let j=3;j<pixels.length;j+=4)if(pixels[j]>100){
       const x=(j>>2)%660
       left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,Math.floor(j/2640));bottom=Math.max(bottom,Math.floor(j/2640))
     }
   }
   if(key==='idle')check(Math.max(...helmetWidths)-Math.min(...helmetWidths)<=2,'helmet size '+helmetWidths)
   check(left>0 && right<659 && top>0 && bottom<659,'canvas edge '+key+' '+[left,right,top,bottom])
   if(key==='idle')check(r.left+right*r.width/660<stage.querySelector('.ally').getBoundingClientRect().left,'worker behind panel')
   check(r.left+left*r.width/660>=area.left && r.right-(660-right)*r.width/660<=area.right && r.top+top*r.height/660>=area.top,'cropped '+key)
 }
 spriteFrame(body,'idle',0)
 """,520,900)
        elif name=='idle-playback':
            run(name,"""
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='background:#455063;margin:0;font-size:0'
 document.body.replaceChildren()
 for(let i=0;i<4;i++){
   const period=[2800,3350,525*2*Math.PI,3700][i]
   for(let k=0;k<4;k++){
     const n=document.createElement('canvas')
     n.width=n.height=660;n.style='width:187px;transform-origin:50% 96%';n.dataset.kind=i
     document.body.append(n)
     spriteFrame(n,'idle',period*k/4)
     if(i===0)n.style.scale=workerSize.join(' ')
   }
 }
 """,778,844)
        elif name=='redraw':
            run(name,'''
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='background:#393f56;margin:0'
 document.body.replaceChildren()
 for(const i of [1,2]){
   for(const t of [0,.23,.45,.78]){
     const n=document.createElement('canvas')
     n.width=n.height=660
     n.style='width:25vw;height:auto'
     n.dataset.kind=i
     document.body.append(n)
     spriteFrame(n,t===0?'idle':i===1?'slap':'punch',t)
     const rgba=n.getContext('2d').getImageData(0,0,660,660).data
     for(let y=0;y<660;y++)check(!rgba[2640*y+3]&&!rgba[2640*y+2639],'clipped '+i+' '+t)
   }
 }
 ''',990,576)
        elif name in ('otaku-profile','otaku-card'):
            run(name,"""
 const profile="""+('true' if name=='otaku-profile' else 'false')+"""
 if(profile)details(2)
 else document.body.style.cssText='width:390px;margin:0'
 const face=document.querySelector(profile?'#info .art2 canvas':'article .art2 canvas')
 check(face.dataset.clip==='portrait','otaku portrait')
 const data=face.getContext('2d').getImageData(0,0,660,660).data
 let top=660,bottom=0
 for(let j=3;j<data.length;j+=4)if(data[j]>128){
   const y=Math.floor(j/2640)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 check(top>0 && bottom<659 && bottom-top>600,'portrait height')
 """,520,1080)
        elif name=='selection':
            run(name,"check(document.querySelectorAll('[data-clip=portrait]').length===3,'portraits')",940,830)
        elif name=='mobile':
            run(name,"document.body.style.cssText='width:390px;margin:0';start(1);check($('hero').offsetTop>$('guard').offsetTop && $('hero').offsetLeft<$('guard').offsetLeft,'mobile')",520,900)
        elif name=='finish':
            run(name,"start(1);fight.e.hp=1;play('punch');await new Promise(r=>setTimeout(r,2550));check($('guard').firstElementChild.dataset.clip==='death' && $('guard').firstElementChild.dataset.frame==='7','death hold')")
        elif name=='legacy':
            run(name,"check(packs.size===0,'rollback');start(1)")
        else:
            i=ids.index(name)
            run(name,'const i='+str(i)+';'+"""
 const pack=packs.get(i)
 check(pack && pack.cell===320,'HD loaded')
 const atlas=pack.sheet||await loadPNG('art/hd/'+artIds[i]+'/actions.png')
 check(!!pack.sheet===(i===1),'HD atlas usage')
 const node=document.createElement('canvas')
 node.width=node.height=660;node.dataset.kind=i
 const ctx=node.getContext('2d')
 for(const [key,[line,count]] of Object.entries(pack.clips)){
   for(let k=0;k<count;k++){
     ctx.clearRect(0,0,160,160)
     ctx.drawImage(atlas,k*320,line*320,320,320,0,0,160,160)
     const pixels=ctx.getImageData(0,0,160,160).data
     let area=0,bottom=0
     for(let j=3;j<pixels.length;j+=4)if(pixels[j]>80){
       const x=(j>>2)%160,y=Math.floor(j/640)
       check(x>0&&x<159&&y>0&&y<159,key+' clipped')
       bottom=y;area++
     }
     check(area>420 && Math.abs(bottom-153)<=3,key+' alpha/feet '+k+' '+bottom)
   }
   check(spriteFrame(node,key,key==='death'?1:0),'render '+key)
   if(key==='death')check(+node.dataset.frame===count-1,'death hold')
 }
 if(i<3)check(document.querySelectorAll('article canvas')[i].dataset.clip==='portrait','portrait')
 ctx.drawImage(pack.portrait,0,0)
 const rgba=ctx.getImageData(0,0,660,660).data
 check(rgba[3]===0 && rgba[rgba.length-1]===0 && rgba[(330*660+330)*4+3]>180,'portrait alpha')
 // Sample the real animation callback under headless Chromium's virtual clock.
 window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),24)
 window.cancelAnimationFrame=clearTimeout
 const seen=new Set()
 const render=spriteFrame
 spriteFrame=(n,key,t)=>{
   const result=render(n,key,t)
   if(result)seen.add(n.dataset.kind+'-'+key)
   return result
 }
 const random=Math.random
 Math.random=()=>0
 start(i%3)
 Math.random=random
 const actorNode=$(i===3?'guard':'hero').querySelector('canvas')
 check(actorNode.dataset.clip==='idle','idle')
 const samples=new Set(),idleFrames=new Set()
 const tops=[],feet=new Set(),knees=new Set()
 const pixels=actorNode.getContext('2d')
 for(let n=0;n<15;n++){
   await new Promise(done=>setTimeout(done,100))
   idleFrames.add(actorNode.dataset.frame)
   const data=pixels.getImageData(0,0,660,660).data
   let top=3
   while(top<data.length && data[top]<128)top+=4
   tops.push(Math.floor(top/(660*4)))
   let hash=0
   for(let j=3;j<data.length;j+=316)hash=(hash*31+data[j])|0
   samples.add(hash)
   let knee=0
   for(let j=410*660*4+3;j<495*660*4;j+=4)knee=(knee*31+data[j])|0
   knees.add(knee)
   let foot=0
   for(let j=580*660*4+3;j<data.length;j+=4)foot=(foot*31+data[j])|0
   feet.add(foot)
 }
 check(idleFrames.size>=3,'idle is playing '+i)
 check(knees.size>=5,'frozen legs '+i)
 check(feet.size===1,'foot drift '+i)
 check(Math.max(...tops)-Math.min(...tops)<=5 && samples.size>=(i===2?4:3),'idle loop '+i+' heights '+tops.join(','))
 const starts=[],ends=[]
 const playMove=animateMove
 animateMove=async event=>{
   starts.push(performance.now())
   const unit=$(event.side),pose=unit.querySelector('canvas')
   const travel=[],positions=new Set()
   const sample=setInterval(()=>{
     if(pose.dataset.state==='cast' && pose.dataset.clip!=='idle'){
       positions.add(unit.style.transform)
     }
   },30)
   const animate=unit.animate
   unit.animate=function(keys,options){
     travel.push([pose.dataset.clip,performance.now(),unit.style.transform])
     return animate.call(this,keys,options)
   }
   await playMove(event)
   clearInterval(sample)
   unit.animate=animate
   if(event.value!=='闪躲' && !event.value.startsWith('+')){
     check(travel.length===2 && travel[1][0]==='idle','return pose')
     check(positions.size===1 && positions.has(travel[1][2]),'stationary attack')
     check(travel[1][2].startsWith('translate') && !unit.style.transform,'contact and return')
   }
   ends.push(performance.now())
 }
 if(i===3){fight.random=()=>0;play('punch')}
 else play('skill')
 await new Promise(resolve=>setTimeout(resolve,4250))
 check(!frames.length,'animation unlock')
 const expected=[1390,1250,940,1000][i]
 check(Math.abs(ends[0]-starts[0]-expected)<20,'move duration '+(ends[0]-starts[0]))
 if(i!==1)check(Math.abs(starts[1]-ends[0]-340)<20,'handoff pause')
 if(i===0 || i===3)check(seen.has('3-pounce')&&seen.has('0-hit')&&seen.has('3-hit'),'pounce/hit')
 if(i===0)check(seen.has('0-heavy_strike'),'heavy')
 if(i===1)check(seen.has('1-slap')&&seen.has('3-hit'),'new slap')
 if(i===2){
   check(seen.has('2-snack'),'snack')
   play('punch')
   await new Promise(resolve=>setTimeout(resolve,2900))
   check(!frames.length && seen.has('2-punch'),'new punch')
 }
 if(i===0){
   fight.random=()=>.99
   const before=starts.length
   play('dodge')
   check(frames[0]?.side==='guard' && !seen.has('0-dodge'),'no preparation animation')
   await new Promise(resolve=>setTimeout(resolve,1100))
   check(!seen.has('0-dodge')&&seen.has('3-attack')&&!fight.p.dodge && starts.length===before+1,'failed dodge')
   fight.e.ready=fight.n+2
   fight.random=()=>0
   const hp=fight.p.hp
   play('dodge')
   await new Promise(resolve=>setTimeout(resolve,1100))
   check(seen.has('0-dodge')&&!fight.p.dodge&&fight.p.hp===hp,'successful dodge')
 }
 if(i===1){
   start(1)
   play('dodge')
   check(fight.p.dodge && !frames.length && !document.querySelector('.fx'),'instant arm')
 }
 check($(i===3?'guard':'hero').querySelector('canvas').dataset.clip==='idle','rest')
 """)

