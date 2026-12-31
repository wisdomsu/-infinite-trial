from check_art import run
run('m2',"""
 check(config.skills.filter(s=>s.kind==='主动').length===33 && config.skills.filter(s=>s.kind==='天生').length===3 && config.equipment.length===60,'counts')
 document.querySelector('.prepare').click()
 const gear=config.equipment
 for(const o of gear){
   put(o)
   const a=preview(0)
   check(a.atk===14,'bag inactive')
   consume(0)
 }
 for(const s of config.skills){
   const f=new Fight(config,0)
   f.p.hp=60
   if(s.kind==='普攻')f.p.basic=s
   else f.p.move=s
   f.resolve(f.p,f.e,s.kind==='普攻'?'punch':'skill')
   check(Number.isFinite(f.p.hp+f.p.mp+f.e.hp),'resolve '+s.name)
 }
 grant(0);equip(0,1)
 grant(3);equip(0,2)
 check(!kit.gear[2] && kit.bag.length===1,'reject second weapon')
 equip(0,1)
 check(preview(0).basic.name==='斩击' && kit.bag[0].o===gear[0] && preview(0).agi===8,'replace weapon')
 equip(0,1)
 check(preview(0).basic.name==='射击','replace back')
 filterSlot=1;workshop()
 check(document.querySelectorAll('.piece').length===18 && !/左手|右手/.test($('app').textContent),'weapon filter')
 filterSlot=0
 for(let i=0;i<31;i++)put(gear[18])
 takeOff(1)
 check(kit.gear[1] && kit.bag.length===32,'full')
 equip(0,1)
 check(kit.bag.length===32 && kit.bag[31].o===gear[0],'full swap')
 equip(31,1)
 equip(0,8);equip(0,9)
 check(preview(0).str>=18,'jewels')
 kit.bag=[]
 const relic=config.item.find(o=>o.kind==='遗物')
 check(put(relic)&&!put(relic)&&preview(0).regen>=2,'relic')
 const book=id=>config.item.find(o=>o.ref===id)
 put(book(104));put(book(104))
 check(kit.bag[1].count===2,'stack')
 learn(1)
 takeOff(8);takeOff(9);takeOff(1)
 check(!preview(0).basic,"unarmed")
 check(!new Fight(prepared(0),0).canCast(preview(0),1),'requirements')
 for(const id of [105,106,107]){
   put(book(id))
   window.confirm=()=>true
   learn(kit.bag.length-1,kit.moves.length===4?0:undefined)
 }
 check(kit.moves.length===4&&kit.moves[0].id===107,'replace')
 start(0)
 check(document.querySelectorAll('.action').length===6,'battle slots')
 details(0);$('sheet').close()
 initKit(1);put(gear[0]);equip(0,1);put(book(104));learn(0)
 start(1)
 fight.play('skill1')
 check(fight.n===1 && !fight.canCast(fight.p,1)&&fight.canCast(fight.p),'independent cooldown')
 fight.play('punch')
 check(fight.n===2&&!fight.canCast(fight.p,1),'round 2')
 fight.play('punch');fight.play('punch')
 check(fight.n===3&&fight.canCast(fight.p,1),'round 3')
 choose();initKit(0);tab='背包';workshop()
 document.body.style.cssText='width:390px;margin:0'
 check($('app').scrollWidth<=$('app').clientWidth && document.documentElement.scrollWidth<=innerWidth,'overflow')
""",430,1040)
run('m2-kit',"""document.querySelectorAll('.prepare')[2].click()
document.querySelector('#shelf button').click()
check(kit.bag.length===1,'claim')
 const click=t=>[...document.querySelectorAll('.kit button')].find(b=>b.textContent.includes(t)).click()
 click('背包');click('穿戴');click('技能书')
 document.querySelectorAll('#shelf button')[0].click()
 click('背包');click('学习')
 check(kit.moves.length===2,'learn click')
 click('进入战斗')
 document.querySelector('.skill1').click()
 check(fight.p.mp===94 && fight.e.hp<120,'cast click')
 await new Promise(done=>setTimeout(done,3800))
 check(!frames.length,'replay')
 choose();initKit(2);tab='装备';workshop()
""",950,990)
profile="""
 initKit(2)
 for(const [j,n] of [0,6,8,30,52,14,36,18,19].entries()){
   put(config.equipment[n])
   equip(0,j+1)
 }
 const grades=rows=>[...'白蓝紫橙'].map(q=>rows.filter(o=>o.quality===q).length).join(',')
 check(grades(config.equipment)==='12,24,18,6','gear grades')
 check(grades(config.skills)==='6,13,10,4','skill grades')
 put(config.item[0]);learn(0)
 put(config.item.find(o=>o.ref===122));learn(0)
 start(2);details(2)
 check($('info').querySelector('.scale-magic') && $('info').querySelector('.scale-atk'),'skill scaling')
 const worn=document.querySelectorAll('#rack button:enabled')
 check(worn.length===9,'gear slots '+worn.length)
 worn.forEach((btn,j)=>{
   btn.click()
   check($('inspection').textContent.includes(attrs(kit.gear[j+1])),'bonus')
 })
 check($('sheet').scrollWidth<=$('sheet').clientWidth,'dialog overflow')
"""
run('m2-profile',profile,990,1470)
run('m2-phone',"""$('sheet').style.width='375px';""" + profile,520,1350)
run('m2-books',"""
 initKit(2);tab='技能书';workshop()
 check(document.querySelectorAll('.piece svg').length===33,'covers')
 const icons=new Set([...document.querySelectorAll('.piece svg')].map(n=>n.innerHTML))
 check(icons.size===3,'three book designs')
 for(const o of config.item.filter(o=>[106,114,130,108,118,122,111,119,124].includes(o.ref)))put(o)
 tab='背包';workshop()
""",960,1100)
