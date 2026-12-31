// Run from root with Node. Use the shipped combat and inventory functions.
const fs=require('fs'),vm=require('vm')
const config=JSON.parse(fs.readFileSync('web/m1.json','utf8'))
const code=['combat','kit','trial'].map(x=>fs.readFileSync('web/'+x+'.js','utf8')).join('\n')
vm.runInNewContext(code+'\nworkshop=rewardPanel=()=>{};('+simulate.toString()+')()', {config,console,reserve:process.argv.includes("--reserve"),index:0,fight:null,frames:[],window:{scrollTo(){}},esc:String,replay(){},capture(){}})
function simulate(){
  function seed(n){
    Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
  }
  const runs=300
  for(let role=0;role<3;role++)for(const policy of ['放弃','装备','技能','随身']){
    const outcomes=Array(9).fill(0)
    let dry=0,rounds=0
    for(let run=1;run<=runs;run++){
      seed(run*7919)
      trial=null;trialMode=true;newTrial(role)
      let won=0
      for(let pos=0;pos<8;pos++){
        seed(run*7919+pos*101+1)
        const p=fight.p,e=fight.e
        while(!fight.over){
          if(fight.n>150)throw Error('stalemate')
          const skills=[p.move,...p.extra].map((s,i)=>({s,i})).filter(x=>fight.canCast(p,x.i))
          let best=skills.find(({s})=>s.heal&&p.maxHP-p.hp>=healing(p,s)&&p.hp>e.atk)
          if(!best&&(!reserve||pos>=6||e.hp>damage(p,e)&&p.mp>=p.move.cost*4))best=skills.filter(({s})=>damage(p,e,s)>damage(p,e)).sort((x,y)=>damage(p,e,y.s)-damage(p,e,x.s))[0]
          fight.play(best?'skill'+(best.i||''):'punch')
        }
        rounds+=fight.n
        if(!p.hp)break
        won++
        if(won===8)break
        seed(run*7919+pos*101+2)
        trialResult()
        const offer=trial.offers
        let j=-1
        if(policy==='随身')j=2
        if(policy==='装备'&&qualifies(config.角色[role],offer[0]))j=0
        if(policy==='技能'&&offer[1].ref&&trial.kit.moves.length<4){
          const s=skillBy(offer[1].ref)
          if(qualifies(p,s)&&!weaponWarning(p,s))j=1
        }
        if(policy!=='放弃'&&j<0)j=2
        claimReward(j)
        const o=offer[j],i=kit.bag.findIndex(b=>b.o===o)
        if(o?.type)equip(i,o.type===9&&kit.gear[8]?9:slotOf(o))
        if(o?.ref)learn(i)
        if(o?.kind==='消耗品')useAid(i)
        seed(run*7919+(pos+1)*101)
        advanceTrial()
        if(pos===6&&fight.p.mp<fight.p.move.cost)dry++
      }
      outcomes[won]++
    }
    console.log(config.角色[role].name,policy,outcomes.join('/'),(rounds/runs).toFixed(1),dry)
  }
}

