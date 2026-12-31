from openpyxl import load_workbook

books = ['skills','equipment','item']
stats = 'str int spi con agi atk magic defPhys defMagic maxHP maxMP regen mana'.split()
base = stats[:5]
schemas = {
    'skills':'id name details cd damage attackrate magicrate rounds cost speed heal restore drain pierce hits need kind theme quality weapon weaponBonus',
    'equipment':'id equipmentname details type str int spi con agi atk magic basic defPhys defMagic need maxHP maxMP regen mana family theme quality',
    'item':'id name details kind ref stack theme '+' '.join(stats)+' healHP healMP hitMP winMP'
}

def read(folder):
    data={}
    for book in books:
        ws=load_workbook(folder/(book+'.xlsx')).worksheets[0]
        rows=iter(ws.values)
        next(rows)
        keys=schemas[book].split()
        if list(next(rows))[:len(keys)]!=keys:
            raise ValueError(book+' 第2行字段不匹配')
        table=data[book]=[]
        seen=set()
        for i,row in enumerate(rows,3):
            if not any(v is not None for v in row): continue
            d=dict(zip(keys,row))
            def require(ok,label):
                if not ok: raise ValueError(f'{book} 第{i}行 {label} 无效')
            for k,v in list(d.items()):
                if k=='weapon':
                    require(v=='不限' or (d['kind']=='主动' and v in ('手枪','刀剑','法杖/魔法书')),k)
                    continue
                if k=='quality':
                    fixed=book=='skills' and d['kind']!='主动'
                    require(v=='固定' if fixed else v in ('白','蓝','紫','橙'),k)
                    continue
                if k=='cd': continue
                if k=='need':
                    d[k]={}
                    for pair in str(v or '').split():
                        a,_,n=pair.partition(':')
                        require(a in base and n.isdigit() and int(n)>0,k)
                        d[k][a]=int(n)
                elif k in ('name','equipmentname','details','kind','theme','family'):
                    require(isinstance(v,str) and v.strip() and not v.startswith('='),k)
                else:
                    require(type(v) in (int,float) and 0<=v<=99999,k)
                    if k not in ('cd','attackrate','magicrate','speed','heal','drain'):
                        require(type(v)==int,k)
            require(d['id']>0 and d['id'] not in seen,'id')
            seen.add(d['id'])
            if book=='skills':
                require(d['kind'] in ('主动','普攻','天生') and 1<=d['hits']<=10 and max(d['drain'],d['heal'])<=1,'技能')
                if d['kind']=='普攻': require(not any(d[k] for k in ('cost','rounds','need','heal','restore','drain')),'普攻')
            elif book=='equipment':
                require(1<=d['type']<=9,'type')
                require(d['basic'] in basics if d['type']<=2 else not d['basic'],'basic')
            else:
                require(d['kind']=='遗物' or not (d['hitMP'] or d['winMP']), '遗物回蓝')
                potion=d['kind']=='消耗品'
                require(potion==bool(d['healHP'] or d['healMP']), '恢复量')
                if potion: require(not any(d[k] for k in stats),'消耗品属性')
                require(d['stack']>0 and ((d['kind']=='技能书' and d['ref'] in active) or (d['kind'] in ('遗物','消耗品') and not d['ref'])), '物品引用')
            table.append(d)
        if not table: raise ValueError(book+' 空表')
        if book=='skills':
            basics={s['id'] for s in table if s['kind']=='普攻'}
            active={s['id'] for s in table if s['kind']=='主动'}
    return data
