"""Gray City combat + pose checks in the offline chapter."""
from check_art import main,run,test_folder,Path

with test_folder() as tmp:
    main.web=Path(tmp)
    (main.web/'index.html').write_bytes((main.root/'art/checks/chapter.html').read_bytes())
    setup="""
    await chapterReady
    choose()
    openChapter(0)
    const battle=name=>new Fight({...config,敌人:config.敌人.filter(a=>a.name===name)},0,()=>.25)
    """
    run('enemy-poses',setup+"""
    document.body.style='max-width:none;width:auto;margin:0;padding:0;background:#233141'
    document.body.innerHTML='<div id="poses" style="display:grid;grid-template-columns:120px repeat(5,180px);align-items:center"></div>'
    for(const name of Object.keys(cityBones)){
      fight=battle(name)
      const label=document.createElement('div')
      label.innerText=name+'\\n'+fight.e.move.name
      $('poses').append(label)
      for(const [key,t] of [['idle',300],['attack',.43],['punch',.45],['hit',.22],['death',.85]]){
        const c=document.createElement('canvas')
        c.width=c.height=660;c.id='stageReview';c.style.width='180px'
        $('poses').append(c)
        check(drawCityEnemy(c,key,t),'pose '+name)
      }
    }
    """,1040,1750)
    run('enemy-states',setup+"""
    let f=battle('防暴感染者')
    f.play('punch')
    check(f.e.defPhys===7,'armor')
    f.play('punch');f.play('punch')
    check(f.e.defPhys===3,'armor expires')
    f=battle('滞行感染者')
    f.e.agi=5;f.first=true;f.p.agi=10;f.left=2;f.e.hp=f.e.maxHP=200
    for(let i=0;i<4;i++)f.play('punch')
    check(f.p.agi===8&&f.left===1,'slow recalculates')
    f.play('dodge');f.play('punch')
    check(f.p.agi===10&&f.left===2,'slow expires')
    f=battle('追猎者')
    f.play('punch')
    check(f.p.states.流血&&f.stats.taken===damage(f.e,f.p,f.e.move)+2,'bleed')
    f.inflict(f.p,f.e,skillBy(132))
    check(!f.p.states.流血,'cleanse')
    f=battle('重装清道夫')
    f.inflict(f.p,f.e,skillBy(108))
    f.e.ready=5;f.e.hp=2;f.p.atk=0;f.play('punch')
    check(f.e.hp===2,'delayed poison')
    f.play('dodge')
    check(f.stats.dealt===2,'poison credited')
    check(f.over,'lethal')
    f=battle('重装清道夫')
    f.inflict(f.e,f.p,f.e.move)
    f.p.hp=3;f.n=2;f.finishStates(f.p)
    check(f.over&&f.stats.taken===3,'lethal poison')
    check(!battle('饥饿病患').p.states,'new fight')
    f=battle('零号携带者')
    f.e.hp=60;f.play('punch')
    check(f.e.enraged&&f.e.move.effect==='中毒','phase change')
    teachCondition(skillBy(107),true)
    check($('guide').open,'learn tutorial')
    $('guide').querySelector('button').click()
    teachCondition(skillBy(109),false)
    check(!$('guide'),'teach once')
    """,470,850)
    run('enemy-boss',setup+"""
    trial.position=0;trial.city.template=8;trial.phase='battle'
    trial.routeEnemies[0]='零号携带者'
    paintRegion('gate')
    trial.city.taughtBattle=true;trial.city.taughtTurns=true
    const nativeTimer=window.setTimeout
    window.setTimeout=(cb,ms,...args)=>nativeTimer(cb,ms===2950?30000:ms,...args)
    enterStage()
    window.setTimeout=nativeTimer
    const intro=document.querySelector('.arrival')
    check(intro?.open&&fight.n===1&&!frames.length,'boss intro')
    for(const a of intro.getAnimations({subtree:true})){a.pause();a.currentTime=1800}
    """,470,850)
