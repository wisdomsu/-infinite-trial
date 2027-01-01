"""Local art review only. Never included in the published page."""
from pathlib import Path

folder=Path(__file__).resolve().parents[1]/'art/checks'
chapter=(folder/'chapter.html').read_text(encoding='utf8')
review="""
<style>
#review{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px 0}
#review button{padding:6px;font-size:14px}
#review button.active{color:#ffc562;border-color:#ffc562}
#stageReview{display:block;width:min(100%,385px);margin:auto;background:linear-gradient(#1627393d,#08162766),var(--place) center/cover;border-radius:16px}
</style>
<script>
chapterReady.then(()=>{
  choose()
  openChapter(0)
  trial.city.taughtBattle=trial.city.taughtTurns=true
  paintRegion('gate')
  $('app').innerHTML='<h2>灰石市 · 敌人试演</h2><div id="review"></div><canvas width="660" height="660" id="stageReview"></canvas><div id="clips" class="row"></div><h2 id="moveName"></h2><p id="notes"></p><button class="primary" id="introZero">首领登场</button>'
  $('stageReview').insertAdjacentHTML('afterend','<div id="spar" hidden></div><div class="row"><button id="demo">播放实战连招</button><button id="rage" hidden>切换狂化</button></div>')
  let key='idle',start=performance.now(),busy=false
  const select=name=>{
    fight=new Fight({...config,敌人:config.敌人.filter(e=>e.name===name)},0)
    $('rage').hidden=!fight.e.phaseMove
    $('rage').textContent='切换狂化'
    start=performance.now()
    $('moveName').textContent=fight.e.move.name
    $('notes').textContent=fight.e.move.details
    for(const b of $('review').children)b.classList.toggle('active',b.textContent===name)
  }
  const add=(id,text,fn)=>{
    const b=document.createElement('button')
    b.textContent=text;b.onclick=fn;$(id).append(b)
  }
  for(const name in cityBones)add('review',name,()=>select(name))
  for(const [id,label] of Object.entries({idle:'待机',attack:'普攻',punch:'技能',hit:'受击',death:'死亡'})){
    add('clips',label,()=>{key=id;start=performance.now()
      for(const b of $('clips').children)b.classList.toggle('primary',b.textContent===label)})
  }
  $('clips').firstChild.click()
  $('introZero').onclick=()=>{select('零号携带者');bossArrival()}
  $('rage').onclick=()=>{
    if(fight.e.enraged)select(fight.e.name)
    else{
      fight.e.move=fight.e.phaseMove
      fight.e.enraged=true
      $('rage').textContent='恢复一阶段'
      $('moveName').textContent=fight.e.move.name
      $('notes').textContent=fight.e.move.details
    }
    $('clips').children[2].click()
  }
  $('demo').onclick=async()=>{
    if(busy)return
    busy=true
    const {p,e}=fight
    const controls=document.querySelectorAll('#app button')
    controls.forEach(b=>b.disabled=true)
    $('stageReview').style.display='none'
    $('spar').hidden=false
    $('spar').innerHTML=arena(0,p,e,true)
    $('spar').querySelectorAll('button').forEach(b=>b.disabled=true)
    refreshActors()
    const wait=ms=>new Promise(done=>setTimeout(done,ms))
    try{
      for(const [side,s] of [['guard',null],['guard',e.move],['hero',p.move]]){
        const [a,b]=side==='guard'?[e,p]:[p,e]
        const hit=damage(a,b,s||undefined)
        if(side==='hero')b.hp=hit
        b.hp=Math.max(0,b.hp-hit)
        await animateMove({side,name:s?.name||'挥拳',value:'−'+hit,p,e,skill:s})
        await wait(320)
      }
      await fall('guard')
      await wait(480)
    }finally{
      p.hp=p.maxHP;e.hp=e.maxHP
      $('spar').replaceChildren()
      $('spar').hidden=true
      $('stageReview').style.display=''
      controls.forEach(b=>b.disabled=false)
      busy=false
    }
  }
  select('滞行感染者')
  function frame(now){
    if(busy){requestAnimationFrame(frame);return}
    const ms=now-start
    const length=key==='hit'?490:enemyDuration(fight.e.name,key)
    const t=key==='idle'?now:Math.min(1,ms%(length+450)/length)
    drawCityEnemy($('stageReview'),key,t)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})
</script>
"""
(folder/'enemy-preview.html').write_text(chapter.replace('</html>',review+'</html>'),encoding='utf8')
