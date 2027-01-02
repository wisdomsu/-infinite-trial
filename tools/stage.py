from openpyxl import load_workbook


def read(path, enemies):
    sheet = load_workbook(path)['试炼']
    rows = iter(sheet.values)
    next(rows)
    if tuple(next(rows)[:4]) != ('id', 'kind', 'enemy', 'hp'):
        raise ValueError('stage.xlsx 第2行字段错误')
    names = {e['name'] for e in enemies}
    stages = []
    for n, row in enumerate(rows, 3):
        number, kind, enemy, hp = row[:4]
        if all(v is None for v in row[:4]):
            continue
        if type(number) != int or number != len(stages)+1:
            raise ValueError(f'试炼第{n}行场次应从 1 连续递增')
        pool=[s.strip() for s in enemy.split('|')] if isinstance(enemy,str) else []
        if not pool or len(set(pool))!=len(pool) or not set(pool)<=names:
            raise ValueError(f'试炼第{n}行敌人池无效')
        if kind not in ('普通','精英','BOSS'):
            raise ValueError(f'试炼第{n}行战斗类型或敌人无效')
        if hp is not None and (type(hp) != int or hp <= 0):
            raise ValueError(f'试炼第{n}行生命应为正整数或留空')
        stages.append(dict(id=number, kind=kind, pool=pool, hp=hp))
    if not stages or stages[-1]['kind'] != 'BOSS' or any(s['kind']=='BOSS' for s in stages[:-1]):
        raise ValueError('试炼仅最后一场应为 BOSS')
    return stages

def prologue(path, stages):
    rows=iter(load_workbook(path)['序章'].values)
    next(rows)
    keys=('id','title','text','choice','next','enemy','need')
    if tuple(next(rows)[:7])!=keys:
        raise ValueError('序章字段错误')
    data=[]
    for i,row in enumerate(rows,3):
        if not any(row): continue
        if not all(isinstance(v,str) and v.strip() and not v.startswith('=') for v in row[:5]):
            raise ValueError(f'序章第{i}行文本无效')
        item=dict(zip(keys,row))
        requirements={}
        for pair in str(item['need'] if item['need'] is not None else '').split():
            stat,_,value=pair.partition(':')
            if stat not in ('str','agi','con','spi','int') or stat in requirements or not value.isdecimal() or int(value)<1:
                raise ValueError(f'序章第{i}行属性要求无效')
            requirements[stat]=int(value)
        item['need']=requirements
        if not item['id'].isascii() or not item['id'].isalnum() or item['id']=='fight':
            raise ValueError('序章节点编号仅允许英文字母或数字，fight 保留')
        if item['next']=='fight':
            if item['enemy'] not in stages[0]['pool']: raise ValueError('序章敌人不在首场池')
        elif item['enemy']: raise ValueError('非战斗选项不能配置敌人')
        data.append(item)
    seen=set()
    def visit(key,path):
        if key in ('fight','bypass'):return
        if key in path:raise ValueError('序章存在循环')
        if key in seen:return
        choices=[o for o in data if o['id']==key]
        if not choices or len({(o['title'],o['text']) for o in choices})!=1:
            raise ValueError('序章缺失或场景不一致 '+key)
        if not any(not o['need'] for o in choices):
            raise ValueError('序章节点需保留无条件选项 '+key)
        seen.add(key)
        for o in choices:visit(o['next'],path|{key})
    visit('start',set())
    if seen!={o['id'] for o in data}:raise ValueError('序章有不可达节点')
    return data

def city(path, stages):
    wb=load_workbook(path)
    def table(name,keys):
        rows=iter(wb[name].values)
        next(rows)
        if tuple(next(rows))!=keys:raise ValueError(name+'字段错误')
        return [dict(zip(keys,r)) for r in rows if any(r)]
    areas=table('区域',('id','name','x','y','stage','hint'))
    edges=table('道路',('from','to'))
    links={r['id']:set() for r in areas}
    if len(links)!=len(areas) or not {'hospital','gate'}<=links.keys():raise ValueError('区域编号重复或缺失')
    for r in areas:
        if not all(isinstance(r[k],str) and r[k].strip() and not r[k].startswith('=') for k in ('name','hint','id')) or not r['id'].isascii() or not r['id'].isalnum():raise ValueError('区域文本无效')
        if not all(type(r[k])==int and 0<r[k]<100 for k in ('x','y')):raise ValueError('区域坐标无效')
        if type(r['stage'])!=int or not 1<=r['stage']<=len(stages) or (r['stage']==len(stages))!=(r['id']=='gate') or (r['id']=='hospital' and r['stage']!=1):raise ValueError('区域遭遇模板错误')
    for edge in edges:
        a,b=edge['from'],edge['to']
        if a not in links or b not in links or a==b or b in links[a]:raise ValueError('道路重复或端点错误')
        if a=='gate' or b=='hospital' or (b!='gate' and any(b in out for out in links.values())):
            raise ValueError('树状区域只能有一个父节点，北门为终点')
        links[a].add(b)
    if any(not out and key!='gate' for key,out in links.items()):raise ValueError('路线必须通向北门')
    seen=set()
    queue=['hospital']
    while queue:
        n=queue.pop()
        if n in seen:continue
        seen.add(n)
        if n!='gate':queue.extend(links[n]-seen)
    if seen!=links.keys():raise ValueError('存在无法到达的区域')
    return dict(areas=areas,edges=edges)

def exploration(path,data):
    wb=load_workbook(path)
    def rows(sheet,keys):
        it=iter(wb[sheet].values)
        next(it)
        if tuple(next(it))!=keys:raise ValueError(sheet+'字段错误')
        for row in it:
            if any(row):yield dict(zip(keys,row))
    regions={o['id'] for o in data['city']['areas']}
    scenes={}
    for r in rows('场景',('id','region','name','requires')):
        key=r['id']
        if not isinstance(key,str) or not key.isascii() or not key.isalnum() or key in scenes or r['region'] not in regions or not r['name']:
            raise ValueError('场景编号或区域无效')
        scenes[key]=dict(**r,events=[])
    allowed={'skip','flag:key','ambush','random:book','random:gear','random:relic','random:state'}|{'item:'+str(o['id']) for o in data['item']}|{'gear:'+str(o['id']) for o in data['equipment']}
    for r in rows('事件',('scene','weight','title','text','a','resultA','b','resultB')):
        if r['scene'] not in scenes or type(r['weight'])!=int or r['weight']<1 or not {r['resultA'],r['resultB']}<=allowed or not all(isinstance(r[k],str) and r[k].strip() for k in ('title','text','a','b')):
            raise ValueError('事件配置无效 '+str(r['title']))
        scenes[r['scene']]['events'].append(r)
    if any(not s['events'] or s['requires'] not in (None,'key') for s in scenes.values()):raise ValueError('场景事件或解锁条件无效')
    data['conditions']=list(rows('探索状态',('name','stat','delta')))
    if not data['conditions'] or any(not r['name'] or r['stat'] not in ('atk','agi','magic','defPhys') or type(r['delta'])!=int or not r['delta'] for r in data['conditions']):
        raise ValueError('探索状态无效')
    for region in regions-{'hospital','gate'}:
        if region+'Entry' not in scenes:raise ValueError('缺少区域入口 '+region)
    return list(scenes.values())

def journey(path,data):
    rows=iter(load_workbook(path)['行程'].values)
    next(rows)
    keys=('step','place','region','action','hint','story','departure')
    if tuple(next(rows))!=keys:raise ValueError('行程字段错误')
    groups=[]
    areas={a['id'] for a in data['city']['areas']}
    scenes={s['id']:s for s in data['scenes']}
    for n,row in enumerate(rows,3):
        if not any(row):continue
        step,place,region,action,hint,story,departure=row
        if not departure:raise ValueError(f"行程第{n}行缺少出发剧情")
        if type(step)!=int or not 1<=step<=len(groups)+1 or region not in areas or not place or not hint:
            raise ValueError(f'行程第{n}行地点或序号错误')
        if type(action)==int:
            if not 1<=action<=len(data['stages']) or not story or (region=='gate')!=(action==len(data['stages'])):
                raise ValueError(f'行程第{n}行战斗配置错误')
        elif action not in scenes or scenes[action]['region']!=region or region=='gate':
            raise ValueError(f'行程第{n}行事件不存在')
        if action!='armory' and not story:raise ValueError(f'行程第{n}行缺少遭遇剧情')
        if step>len(groups):groups.append([])
        groups[-1].append(dict(zip(keys,row)))
    if not groups or any((o['region']=='gate')!=(i==len(groups)-1) for i,g in enumerate(groups) for o in g):
        raise ValueError('行程最后一段必须是北门')
    return groups

def chapter(path):
    book=load_workbook(path)
    values=dict(list(book['灰石市'].values)[2:])
    rows=list(book['灰石市招式'].values)
    values['moves']=[]
    for row in rows[2:]:
        m=dict(zip(rows[1],row))
        if m['effect'] not in (None,'流血','中毒','缓速','加固','止血') or not m['name']:
            raise ValueError('灰石市招式错误 '+str(row))
        if any(not isinstance(m[k],(float,int)) or m[k]<0 for k in 'cost cd power speed heal start value duration'.split()):
            raise ValueError('灰石市招式参数错误 '+str(row))
        values['moves'].append(m)
    for key in 'brief busWait busCrash busGone rescue phone glass miss code solo child bus silent'.split():
        if not isinstance(values.get(key),str) or not values[key]:
            raise ValueError('灰石市剧情缺失 '+key)
    for key in 'crankStrength refund agi slow patient costPercent heavy slap snack gunAtk gunSpeed bladeAtk bladePierce magicRate magicMP hp1 hp2 hp3 hp4 hp5 hp6 hp7 hp8'.split():
        if not isinstance(values.get(key),(float,int)) or values[key]<=0:
            raise ValueError('灰石市数值错误 '+key)
    if not all(values.get('bio_'+name) for name in ('搬砖大叔','精神小妹','宅男')):
        raise ValueError('灰石市缺少初始身份背景')
    if not values.get('theme') or any(type(values.get(k))!=int or values[k]<0 for k in ('normalPoints','elitePoints','bossPoints','clearPoints')):
        raise ValueError('请检查灰石市题材与积分')
    return values
