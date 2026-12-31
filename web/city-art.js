// Keep CSS references short even when the offline page embeds the full artwork.
const cityUrls = new Map()
function cityPlate(id){
  if(cityImages[id]?.startsWith("./"))return 'url("'+cityImages[id]+'")'
  if(!cityUrls.has(id)){
    const bytes = Uint8Array.from(atob(cityImages[id]), char=>char.charCodeAt(0))
    const file = new Blob([bytes], {type:'image/jpeg'})
    cityUrls.set(id, URL.createObjectURL(file))
  }
  return 'url("'+cityUrls.get(id)+'")'
}
function paintRegion(id){
 document.documentElement.style.setProperty('--place',cityPlate(id))
}

function symbol(code){
 if(typeof code==='object'){
   if(code.type||code.ref)return '<div class="q'+(code.quality||skillBy(code.ref).quality)+'">'+glyph(code)+'</div>'
   code=code.kind==='遗物'?'random:relic':'item:'+code.id
 }
 const [color,d]=({
  'item:1301':['#fa8477','M9 17h46v34H9z M24 17V9h16v8 M28 22h8v8h8v8h-8v8h-8v-8h-8v-8h8z'],
  'item:1302':['#6fbeff','M23 5h18v8H23z M25 16h14v8q28 25-7 34Q-3 49 25 24z M17 36h30'],
  'random:gear':['#ffbf71','M10 19L24 8Q32 22 40 8L54 19l-7 14-5-3v24H22V30l-5 3z'],
  'random:book':['#c0a1ff','M13 8h38v47H13z M20 9v46 M35 17l8 12-8 13-8-13z'],
  'random:relic':['#f6ce70','M32 5L56 30 32 59 8 30z M32 16l12 14-12 17-12-17z'],
  'random:state':['#6cdeb7','M21 7h22v6h-5v12L55 51H9l17-26V13h-5z M18 38h28'],
  'flag:key':['#ffc767','M26 34A16 16 0 1 1 35 26l22 22-8 8-7-7-4 4-6-6 4-4z M16 16h8v8h-8z'],
  ambush:['#ee896d','M12 54l-3-5 30-34 17-7-5 16zM9 21l9-10 33 38-6 7z'],
  up:['#79edb6','M32 6L8 32h14v23h20V32h14z'],
  down:['#ff8677','M32 58L8 32h14V9h20v23h14z']
 })[code]||['#a4b3c6','M9 29h32L29 17l6-6 22 21-22 21-6-6 12-12H9z']
 return `<svg class="token" viewBox="0 0 64 64" aria-hidden="true"><path fill="${color}" fill-rule="evenodd" stroke="#091624" stroke-width="2" stroke-linejoin="round" d="${d}"/></svg>`
}
function optionCard(r,slot){
 const result=r['result'+slot]
 if(['random:gear','random:book'].includes(result)){
   const k=trial.kit,record=trial.city.events.get(trial.city.active)
   const pool=result==='random:gear'?config.equipment:config.item.filter(b=>b.ref&&!k.moves.includes(skillBy(b.ref)))
   const a=preview(index)
   const usable=pool.filter(o=>o.type?qualifies(config.角色[index],o):qualifies(a,skillBy(o.ref))&&!weaponWarning(a,skillBy(o.ref)))
   const options=usable.length?usable:pool
   const o=record['result'+slot]??=freshDrop(options,trial.kit)
   trial.city.shown.add(o.id)
   const s=o.ref?skillBy(o.ref):null
   const desc=s?s.details+' · '+s.cost+' MP':attrs(o)+(o.basic?' · '+skillBy(o.basic).name:'')
   return `<button class="option q${o.quality||s.quality}" id="pick${slot}" onclick="resolveEvent('result${slot}')">${symbol(o)}<b>${esc(slot==="A"?r.a:r.b)}</b><small>${esc(titleOf(o))}</small><small>${esc(desc)}</small></button>`
 }
 const title={'random:relic':'随机遗物','random:gear':'随机装备','random:book':'随机技能书','random:state':'增益或减益','item:1301':'生命 +30','item:1302':'法力 +30','ambush':'立即战斗','flag:key':'解锁武器库','gear:501':'袖珍手枪',skip:'不领取'}[result]
 return `<button class="option" id="pick${slot}" onclick="resolveEvent('result${slot}')">${symbol(result)}<b>${esc(slot==='A'?r.a:r.b)}</b><small>${esc(title||'未知')}</small></button>`
}
