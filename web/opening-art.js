// Standalone page one. Portraits are referenced from the existing game bundle.
function lastTrainPage(){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const art=(id,x,y,w)=>`<image x="${x}" y="${y}" width="${w}" height="${w}" href="${bundled['art/hd/'+id+'/portrait.png']}"/>`
 const strokes=(n,cx,cy,r,color)=>repeat(n,i=>{
   const a=i*2.39996,x=Math.cos(a),y=Math.sin(a),d=r*(1+(i*73%61)/100)
   return `<path fill="${color}" opacity="${.28+i%7*.1}" d="M${cx+d*x} ${cy+d*y}l${x*700-y*(2+i%6)} ${y*700+x*(2+i%6)}l${y*11} ${-x*11}Z"/>`
 })
 const mirror=x=>x+'<g transform="translate(900 0) scale(-1 1)">'+x+'</g>'
 const tunnel=repeat(14,i=>{
   const k=1/(1+i*.49)
   return `<g transform="translate(478 687) scale(${k})">
    <path d="M-620 430V-98Q-618 -476 0 -476T620 -98V430" stroke="#071019" stroke-width="47" fill="none"/>
    <path d="M-607 430V-96Q-608 -458 0 -458T607 -96V430" stroke="#496370" stroke-width="9" fill="none"/>
    ${[-1,1].map(m=>`<g transform="scale(${m} 1)"><path d="M489 -216l-91 33 15 20 112 -28Z" fill="#e6fefe"/><path d="M514 -175v300l40 2v-296Z" fill="#0b1921"/><path d="M530 -175v274" stroke="#64838a" stroke-width="7"/></g>`).join('')}
   </g>`
 })
 const sparks=repeat(82,i=>`<path d="M${i*131%960} ${860+i*83%590}l${-21-i%57} ${13+i%41} 9 -2Z" fill="${i%3?'#ffb542':'#fff7c8'}"/>`)
 return `<section class="firstPage">
 <div class="row"><small>序章　 ／　 01 · 03</small><button class="link" onclick="choose()">跳过序章</button></div>
 <svg viewBox="0 0 900 1420" role="img" aria-label="深夜末班地铁。前方隧道塌方，列车急刹，乘客在火光里抓紧扶手。">
 <defs>
 <linearGradient id="cold" x2="0" y2="1"><stop stop-color="#101827"/><stop offset=".5" stop-color="#315165"/><stop offset="1" stop-color="#071520"/></linearGradient>
 <linearGradient id="chrome"><stop stop-color="#122535"/><stop offset=".22" stop-color="#9cbfc4"/><stop offset=".38" stop-color="#e0fbf4"/><stop offset=".46" stop-color="#527485"/><stop offset="1" stop-color="#0b1927"/></linearGradient>
 <linearGradient id="fire" x2=".7" y2="1"><stop stop-color="#260f1a"/><stop offset=".5" stop-color="#db4327"/><stop offset=".62" stop-color="#ffb751"/><stop offset="1" stop-color="#401929"/></linearGradient>
 <radialGradient id="flare"><stop stop-color="#fff8a9"/><stop offset=".14" stop-color="#ff5828"/><stop offset="1" stop-color="#ff2723" stop-opacity="0"/></radialGradient>
 <radialGradient id="beam"><stop stop-color="#ecfcdb"/><stop offset=".31" stop-color="#afdbde" stop-opacity=".52"/><stop offset="1" stop-color="#89dcea" stop-opacity="0"/></radialGradient>
 <pattern id="print" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.5" fill="#000"/></pattern>
 <pattern id="scratch" width="24" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(-34)"><path d="M0 1H24M0 5H19" stroke="#06101c" stroke-width="2"/></pattern>
 <clipPath id="carriage"><path d="M0 0H900V433L0 515Z"/></clipPath>
 <clipPath id="rails"><path d="M0 527L900 445V940L0 851Z"/></clipPath>
 <clipPath id="brake"><path d="M0 864L537 917L329 1420H0Z"/></clipPath>
 <clipPath id="smash"><path d="M552 919L900 953V1420H345Z"/></clipPath>
 </defs>
 <rect width="900" height="1420" fill="#050912"/>
 <g class="strip inkA" clip-path="url(#carriage)">
 <rect width="900" height="530" fill="url(#cold)"/>
 <g transform="rotate(-4 450 250)">
 <path d="M-50 16H950V542H-50Z" fill="#496473"/>
 ${mirror('<path d="M-40 75H411Q437 75 437 112V526H-45Z" fill="#223846" stroke="#091824" stroke-width="13"/><rect x="-51" y="117" width="449" height="330" rx="44" fill="url(#cold)" stroke="#617982" stroke-width="9"/>')}
 <g class="cityRush">${repeat(56,i=>`<path d="M${(i*337)%1460-380} ${142+i*89%273}h${28+i*41%160}" stroke="${i%4?'#7dbec8':'#ffbf6c'}" stroke-width="${2+i%8}" opacity="${.15+i%6*.1}"/>`)}</g>
 <path d="M-20 130H155L-12 354ZM204 130H278L21 449H-18ZM690 128H818L578 441H472Z" fill="#9eedff" opacity=".1"/>
 <path d="M450 57V524" stroke="#0b1826" stroke-width="21"/>
 <path d="M-30 56H950" stroke="#0c1d27" stroke-width="33"/>
 <path d="M-30 46H950" stroke="#c8f9f7" stroke-width="12"/>
 <path d="M-30 64H950" stroke="#92cee2" stroke-width="4"/>
 ${repeat(4,i=>`<g transform="translate(${i*210+90} 0)" stroke-linejoin="round"><path d="M0 -36V116" stroke="#071b29" stroke-width="24"/><path d="M0 103L-44 177H44Z" fill="none" stroke="#142535" stroke-width="23"/><path d="M0 103L-44 177H44Z" fill="none" stroke="#92b4b9" stroke-width="13"/></g>`)}
 </g>
 <ellipse cx="557" cy="158" rx="516" ry="288" fill="url(#beam)" opacity=".45"/>
 <path d="M337 50L334 216L296 276L387 282L334 216" fill="none" stroke="#0c1a2b" stroke-width="25" stroke-linejoin="round"/>
 <path d="M337 50L334 216L296 276L387 282L334 216" fill="none" stroke="#98b8b8" stroke-width="14" stroke-linejoin="round"/>
 ${art('punk',-62,28,1140)}
 <path d="M786 -20L820 -20L853 482H816Z" fill="url(#chrome)" stroke="#071420" stroke-width="5"/>
 <path d="M0 8H900V510H0Z" fill="#3d82b6" opacity=".12"/>
 <g transform="translate(33 38) skewX(-8)"><path fill="#061622" stroke="#90d0d3" stroke-width="3" d="M0 0H239V124H0Z"/><text x="17" y="66" font-size="67" font-weight="900" fill="#e2fff7" font-family="monospace">23:47</text><text x="20" y="108" font-size="30" letter-spacing="13" fill="#b8efe8">末班地铁</text></g>
 </g>
 <g class="strip inkB" clip-path="url(#rails)">
 <path fill="url(#cold)" d="M0 420H900V960H0Z"/>
 ${tunnel}
 <path d="M0 936L474 682L900 920V966H0Z" fill="#182332"/>
 ${repeat(15,i=>`<path d="M${478-i*i*2.5} ${685+i*i*1.3}h${i*i*4.8}" stroke="#050e1c" stroke-width="${i*1.3}"/>`)}
 <path d="M10 955L478 685L850 961" stroke="#071320" stroke-width="28" fill="none"/>
 <path d="M10 955L478 685L850 961" stroke="#b8cfd2" stroke-width="7" fill="none"/>
 <path d="M0 561L471 681L900 520M0 598L471 681L900 557M0 710L471 681L900 705" stroke="#080e19" stroke-width="9" fill="none"/>
 <ellipse cx="474" cy="716" rx="446" ry="228" fill="url(#beam)"/>
 <g transform="rotate(6 480 680)" stroke="#0c1928" stroke-width="5" stroke-linejoin="round">
 <path fill="#3d5260" d="M242 776L285 700L345 676L329 625L416 619L530 493L633 530L597 659L698 666L729 755L566 798Z"/>
 <path fill="#9aafb0" d="M329 625L383 617L412 615L446 603L533 585L500 647L463 657L454 670L410 681L377 718Z M416 619L448 569L490 558L513 509L530 493L551 577Z M381 721L481 691L500 667L555 650L690 669L614 696L588 716L554 720Z"/>
 <path fill="#1d3040" d="M377 718L500 647L535 586L591 630L555 656Z M555 720L690 669L715 743L581 769Z M269 756L310 703L394 784Z"/>
 <path opacity=".44" fill="url(#scratch)" d="M267 746L355 633L554 541L687 690L612 777Z"/>
 <path d="M477 549L419 514L365 548M566 523L596 493L637 487M515 615L652 582L707 623" fill="none"/>
 <path d="M464 558l11 24 -17 18 11 19 -14 28 26 -30 -8 -17 14 -17ZM380 620l16 20 -5 11 22 21 -14 -26 3 -9ZM556 652l3 24 23 12 -9 14 7 12 -1 -11 16 -18 -27 -14Z" fill="#07131b" stroke="none"/>
 ${repeat(85,i=>`<path d="M${354+i*53%230} ${622+i*113%104}l${4+i%12} -3 -4 6Z" fill="${i%4?'#0a1d28':'#dceddf'}" opacity=".68" stroke="none"/>`)}
 <path d="M286 697l-66 -67 -8 -66M298 692l-57 -57 -11 -74M362 638l-44 -105 -62 -30M373 625l-48 -110 -59 -30M595 654l81 -93 39 -10M601 659l87 -88 34 -9" fill="none" stroke-width="7"/>
 <path d="M286 697l-66 -67 -8 -66M373 625l-48 -110 -59 -30M595 654l81 -93 39 -10" fill="none" stroke="#a66e56" stroke-width="3"/>
 </g>
 ${repeat(24,i=>`<path d="M${161+i*181%590} ${739+i*23%83}l${10+i%21} -15 31 14 -15 10Z" fill="#5e7480" stroke="#122032" stroke-width="4"/>`)}
 <rect x="157" y="548" width="39" height="206" fill="#08141e"/><circle cx="176" cy="590" r="99" fill="url(#flare)" class="alarm"/><circle cx="176" cy="590" r="16" fill="#fff7a3"/>
 ${strokes(135,479,686,234,'#b5e4ee')}
 <path d="M533 783L881 792L862 882L519 868L534 830L489 792Z" fill="#fff1d9" stroke="#10121a" stroke-width="6"/>
 <text x="546" y="842" transform="rotate(2 550 840)" font-size="37" fill="#17182a" font-weight="900">前方出现障碍物！</text>
 </g>
 <g class="strip inkC">
 <g clip-path="url(#brake)"><rect y="830" width="900" height="590" fill="url(#fire)"/>
 ${strokes(98,321,1140,144,'#121124')}
 <g transform="rotate(-12 305 1100)">${art('worker',-716,866,1890)}</g>
 <path d="M0 860L540 917L330 1420H0Z" fill="#fa5521" opacity=".14"/>
 </g>
 <g clip-path="url(#smash)"><rect y="852" width="900" height="570" fill="url(#cold)"/>
 ${strokes(100,626,1130,119,'#d7f6ff')}
 <g transform="rotate(12 621 1090)">${art('otaku',-203,894,1635)}</g>
 <path d="M874 916L904 900V1420H837Z" fill="url(#chrome)"/>
 </g>
 <g clip-path="url(#smash)" class="shatter">${sparks}<path d="M900 1322L820 1293L785 1252L720 1223L638 1150M785 1252L755 1161L781 1132L792 1051L786 973M785 1252L711 1296L671 1368L584 1420M785 1252L856 1195L892 1115M785 1252L816 1340L801 1420M734 1279L755 1236L771 1209L803 1235L831 1212M601 1420L654 1352L623 1322" stroke="#e2faff" opacity=".83" stroke-width="3" fill="none"/></g>
 <path d="M-10 1286L86 1281L59 1214L137 1255L182 1196L202 1247L335 1215L291 1284L401 1297L302 1336L323 1410L225 1388L166 1444L148 1390L0 1436Z" fill="#fff3df" stroke="#160e16" stroke-width="8"/>
 <text x="43" y="1370" transform="rotate(-10 43 1370)" fill="#141119" font-size="86" font-weight="1000" font-style="italic">抓紧！</text>
 </g>
 <rect width="900" height="1420" fill="url(#print)" opacity=".32" pointer-events="none"/>
 </svg><button class="primary" id="turnPage" onclick="spaceIntro(1)">翻页　→</button></section>`
}

