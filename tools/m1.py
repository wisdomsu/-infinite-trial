from openpyxl import load_workbook

tables = {
    '规则': 'base hp mp atk magic victoryMP',
    '角色': 'name str agi con spi int defPhys defMagic regen mana skill',
    '敌人': 'name str agi con spi int defPhys defMagic regen mana skill',
    '技能': 'name cost cd power speed heal',
}

def read(path):
    wb = load_workbook(path)
    data = {}
    for sheet, fields in tables.items():
        keys = fields.split()
        rows = list(wb[sheet].values)
        if len(rows)<3 or list(rows[1][:len(keys)]) != keys:
            raise ValueError(f'{sheet} 缺少数据或第2行字段错误')
        items = data[sheet] = []
        for n, row in enumerate(rows[2:], 3):
            if all(v is None for v in row[:len(keys)]):
                continue
            item = dict(zip(keys,row))
            for k,v in item.items():
                if sheet=='角色' and k=='skill':
                    ok=type(v)==int and v>0
                elif k in ('name','skill'):
                    ok = isinstance(v,str) and v.strip() and not v.startswith('=')
                else:
                    minimum = 1 if k in ('base','hp','mp','atk','magic','agi','con') else 0
                    ok = type(v) in (int,float) and minimum <= v <= 99999
                    if k not in ('power','speed','heal'):
                        ok = ok and type(v)==int
                if k=='victoryMP': ok=ok and v<=100
                if not ok:
                    raise ValueError(f'{sheet} 第{n}行 {k} 无效')
            if sheet in ('敌人','技能') and rows[1][len(keys):len(keys)+1]==('details',):
                desc=row[len(keys)]
                if not isinstance(desc,str) or not desc.strip() or desc.startswith('='):
                    raise ValueError(f'{sheet} 第{n}行介绍无效')
                item['details']=desc
            items.append(item)
        if not items or len({x.get('name') for x in items}) != len(items):
            raise ValueError(f'{sheet} 不能为空或有重名，规则只填一行')

    for actor in data['敌人']:
        if actor['skill']!='-' and not any(s['name']==actor['skill'] for s in data['技能']):
            raise ValueError(f"{actor['name']} 技能不存在")
    return data
