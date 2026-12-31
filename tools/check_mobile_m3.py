"""Narrow layout, actual trial controls, no state edits."""
from check_art import run
for i,width in enumerate([360,390,430]):
    run('mobile-m3-'+str(width),f'const role={i},width={width};'+"""
 document.body.style.cssText='width:'+width+'px;margin:0'
 const fits=label=>check($('app').scrollWidth<=$('app').clientWidth&&$('app').getBoundingClientRect().right<=width,label)
 let seed=7919
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 $('trial-mode').click()
 $('quick').click()
 fits('selection')
 document.querySelectorAll('.begin')[role].click()
 for(let n=0;n<8;n++){
   fits('battle '+n)
   check(fight.n===1,'entry')
   while(!fight.over){
     check(fight.n<100,'round limit')
     const p=fight.p
     document.querySelector(fight.canCast(p)&&(role!==2||p.hp<=p.maxHP-healing(p))?'.skill':'.punch').click()
   }
   if(trial.phase!=='won')break
   fits('offers')
   document.querySelectorAll('.reward')[2].click()
   fits('camp')
   details(-1)
   check($('sheet').scrollWidth<=$('sheet').clientWidth,'dialog')
   $('sheet').close()
   const use=[...document.querySelectorAll('#shelf button')].find(b=>b.textContent==='使用')
   if(use)use.click()
   $('advance').click()
 }
 check($('report')&&trial.history.length>=7,'finish')
 fits('report')
 check(role!==2||trial.phase==='complete','clear')
 document.querySelector('.arena').style.display='none'
 """,width,1500)
