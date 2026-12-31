// 48-unit die-cut motifs. The item's grade controls the surrounding frame.
const motifs=[
 ['M4 13H43V22H27L24 26H19L14 39H5L11 22H4Z','M6 14H41V17H6Z M13 22H18L13 36H8Z','M20 22V29H28L31 22 M10 14L8 19M15 14L13 19M20 14L18 19M35 10V13'],
 ['M10 32L34 6L44 4L42 15L17 38Z','M14 32L44 4L42 15L17 38Z','M5 23L25 43M5 42L14 33M4 38L10 44'],
 ['M4 40L31 13L35 17L8 44Z M20 11L32 3L44 6L45 18L36 28L24 23Z','M26 13L35 6L41 9L41 18L33 22Z','M27 14L40 10L34 21Z M11 32L16 37M15 28L20 33'],
 ['M4 12L15 5L24 11L33 5L44 12L39 23L35 22V42L24 45L13 42V22L9 23Z','M14 7L24 14L34 7L32 22L24 29L16 22Z','M14 29L24 34L34 29M14 35L24 40L34 35M24 14V28'],
 ['M11 38L10 27L5 17L9 14L15 20L13 7L18 6L22 16V4H27L29 16L32 6L37 8L36 19L41 14L45 17L37 31L33 41Z','M12 31L35 34L34 44L10 42Z M16 23L25 17L34 23L25 30Z','M15 37L31 39M25 20V26'],
 ['M3 13Q24 23 45 13V30Q24 39 3 30Z','M15 16H33V35H15Z','M20 21H28V30H20Z M25 25H33M8 22V28M40 21V27'],
 ['M17 4H38L34 27L42 35V43H4V34L16 26Z','M4 36L42 35V43H4Z M14 5H40V13H14Z','M17 17L26 19M16 22L25 24M14 27L23 29M33 17L30 27'],
 ['M5 26Q4 5 24 4Q44 5 43 26L39 41L30 44L29 32H19L18 44L8 40Z','M8 20L24 24L40 20L37 29L24 31L11 29Z','M21 5L24 21L27 5M15 14L10 18M33 14L38 18M24 24V31'],
 ['M12 5H36L42 42L28 44L24 23L20 44L6 42Z','M12 5H36V12H12Z M9 24L20 26L19 35L8 33Z M28 26L39 24L40 33L29 35Z','M24 12V20M12 19L18 14M30 14L36 19'],
 ['M12 16A16 16 0 1 0 36 16L31 20A10 10 0 1 1 17 20Z','M9 12L16 4H32L39 12L24 26Z','M10 12H38M19 5L16 12L24 25L32 12L29 5']
]
const seals=[
 '<path d="M21 12H29V21H38V29H29V38H21V29H13V21H21Z" fill="#fff3cd"/><path d="M17 16L33 34" stroke="#a53732" stroke-width="2"/>',
 '<path d="M19 7H32V40H19Z" fill="#ffe59b"/><path d="M21 12H30L22 20H30L23 29M26 10V27M23 33H28V37H23Z" fill="none" stroke="#b4452f" stroke-width="1.8"/>',
 '<path d="M26 9L29 20L39 24L29 28L26 39L22 28L12 24L22 20Z" fill="#ffdf91"/><path d="M26 17L30 24L26 31L22 24Z" fill="#62eaff"/>'
]
const gradeName={白:'普通',蓝:'精良',紫:'稀有',橙:'史诗',固定:'固定'}
function glyph(o){
  let art
  if(o.type){
    const i=o.basic?o.basic-201:o.type
    const [body,light,lines]=motifs[i]||motifs[2]
    art='<g stroke="#101822" stroke-width="2.2" stroke-linejoin="round"><path fill="#839eb4" d="'+body+'"/><path fill="'+(i===2||i===9?'#64e2d7':'#ffda85')+'" d="'+light+'"/><path fill="none" stroke="#fff4da" d="'+lines+'"/></g>'
  }else if(o.ref){
    const i=Math.max(0,['生化危机','中式玄幻','西方魔幻'].indexOf(o.theme))
    art='<path fill="#fff1c1" stroke="#141622" stroke-width="2" d="M6 6H39V45H6Z"/><path stroke="#151629" stroke-width="2" fill="'+['#b54239','#168577','#51409b'][i]+'" d="M6 3H42V41H6Z"/><path fill="#efbf6c" d="M9 4H12V40H9Z M33 4H41V12Z M33 40H41V32Z"/>'+seals[i]
  }else return ''
  return '<svg class="loot" viewBox="0 0 48 48" aria-hidden="true">'+art+'</svg>'
}
function inspectGear(button){
  document.querySelectorAll('#rack button').forEach(el=>el.setAttribute('aria-pressed',el===button))
  const o=config.equipment.find(x=>x.id===Number(button.dataset.id))
  $('inspection').innerHTML='<b class="q'+o.quality+'">'+esc(titleOf(o))+' · '+gradeName[o.quality]+'</b><p>'+esc(o.details)+' · '+need(o)+'</p><strong>'+attrs(o)+'</strong>'+(o.basic?'<p>替换普攻 · '+esc(skillBy(o.basic).name)+'</p>':'')
}
function rack(a){
  return '<div><h3>穿戴装备　<small>点击查看加成</small></h3><div id="rack">'+slots.slice(1).map((label,j)=>{
    const o=a.gear?.[j+1],slot=label+(j>=7?j-6:'')
    return o?'<button class="q'+o.quality+'" data-id="'+o.id+'" onclick="inspectGear(this)">'+glyph(o)+'<span><small>'+slot+'</small>'+esc(titleOf(o))+'</span></button>':'<button disabled>'+slot+'　—</button>'
  }).join('')+'</div><div id="inspection" aria-live="polite">尚未穿戴装备</div></div>'
}
