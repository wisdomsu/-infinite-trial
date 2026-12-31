from check_art import run
run('arms',"""
 document.querySelectorAll('link,style').forEach(n=>n.remove())
 document.body.style='background:#455168;margin:0;font-size:0'
 document.body.replaceChildren()
 const edges=new Set()
 for(const [id,key] of [[201,'shoot'],[202,'cut'],[203,'cast']]){
   const n=document.createElement('canvas')
   n.width=n.height=660;n.dataset.kind=0;n.dataset.weapon=id;n.aim=-17
   const c=n.getContext('2d')
   for(const k of ['idle',key,'hit','dodge','death','cast']){
     for(let j=0;j<=40;j++){
       spriteFrame(n,k,j/40)
       const size=n.width,b=size*4,p=c.getImageData(0,0,size,size).data
       for(let m=0;m<size;m++)if(Math.max(p[m*b+3],p[(m+1)*b-1],p[m*4+3],p[(size-1)*b+m*4+3])>80){edges.add(id+k);break}
     }
   }
   for(const t of [0,.24,.35,.43,.57,.78]){
     const sample=document.createElement('canvas')
     sample.width=sample.height=660;sample.style.width='180px'
     spriteFrame(n,t?key:'idle',t)
     const pen=sample.getContext('2d')
     if(key==='cut'){
       pen.scale(.72,.72);pen.translate(56,171)
     }
     pen.drawImage(n,n.width===660?0:-220,n.width===660?0:-422)
     document.body.append(sample)
   }
 }
 check(!edges.size,[...edges].join(','))
""",1120,740)
for weapon,key,t in [(201,'shoot',.395),(202,'cut',.43),(203,'cast',.397)]:
    run('weapon-'+key,f"""
 initKit(0)
 const gun=config.equipment.find(o=>o.basic==={weapon})
 put(gun);equip(0,1)
 check(document.querySelector('.fitting').dataset.weapon=={weapon},'fitting')
 start(0)
 const p=fight.p
 check(p.basic.id==={weapon},'equip')
 fight.play('punch')
 const ev=frames.find(f=>f.side==='hero')
 check(ev.name===p.basic.name,'strike')
 await animateMove(ev,{{frame:{t}}})
 check($('hero').querySelector('canvas').dataset.clip==='{key}','clip')
 check(!!$('hero').style.transform===('{key}'==='cut'),'range')
 """,940,920)

run('cut-mobile',"""
 initKit(0);put(config.equipment[2]);equip(0,1)
 start(0)
 const p=fight.p
 await animateMove({side:'hero',name:p.basic.name,value:'−10',p},{frame:.43})
 check($('hero').querySelector('canvas').dataset.clip==='cut','cut')
 """,520,915)
run('arms-mobile',"""
 initKit(0);put(config.equipment[4]);equip(0,1)
 start(0)
 const p=fight.p
 p.extra=[skillBy(122)]
 await animateMove({side:'hero',name:p.extra[0].name,value:'−10',p},{frame:.40})
 check($('hero').querySelector('canvas').dataset.clip==='freecast','spell')
 """,520,915)
from browser_check import CheckHandler,run_page,test_folder
import main,threading
from pathlib import Path
with test_folder() as tmp:
    site=Path(tmp)
    page=(main.root/'art/checks/arms.html').read_text(encoding='utf8')
    page+="""
<script>
window.onload=async()=>{
 try{
 await artReady
 for(const n of [1,2,0])for(const id of [201,202,203]){
   role=n
   selectWeapon(id)
   if(fight.p.basic.id!==id || index!==n)throw Error('equip')
   await inspectMotion(false)
   if($('hero').querySelector('canvas').dataset.clip!=='idle')throw Error('reset')
 }
 await inspectMotion(true)
 if(document.querySelectorAll('#library button').length!==27)throw Error('library')
 const fired=new Set(),hit=new Set(),originalPaint=paintSkill
 const originalRAF=window.requestAnimationFrame
 window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),16)
 paintSkill=(ctx,plan,ms,...args)=>{
   plan.hits.forEach((at,i)=>{
     if(ms>=at-plan.flight && ms<at)fired.add(i)
     if(ms>=at && ms<at+90)hit.add(i)
   })
   originalPaint(ctx,plan,ms,...args)
 }
 selectWeapon(202)
 if(!document.querySelector('[data-skill="104"]').disabled)throw Error('weapon gate')
 selectWeapon(201)
 await inspectMotion(104)
 window.requestAnimationFrame=originalRAF
 if(document.querySelector('[data-skill="104"]').textContent!=='三连点射')throw Error('name')
 if(fired.size!==3||hit.size!==3||$('hero').dataset.weapon!=='201')throw Error('burst '+fired.size+' / '+hit.size)
 document.title='PASS-ARMS'
 }catch(e){document.title='FAIL '+e}
 await fetch('/test-result',{method:'POST',body:document.title})
}
</script>"""
    (site/'index.html').write_text(page,encoding='utf8')
    with main.ThreadingHTTPServer(('127.0.0.1',0),main.partial(CheckHandler,directory=str(site))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        edge=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
        run_page(server,[edge,'--headless','--disable-gpu','--no-first-run','--user-data-dir='+str(site/'profile'),'--virtual-time-budget=24000','--dump-dom','http://127.0.0.1:'+str(server.server_port)],'PASS-ARMS')
        server.shutdown()
        print('PASS-ARMS')
