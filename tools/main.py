import sys, json, time, threading, webbrowser
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools/vendor'))

book = root/'excel/m1.xlsx'
web = root/'web'
out = web/'m1.json'

def export(folder=None):
    from m1 import read
    data = read(book)
    import m2, stage
    data.update(m2.read(folder or root/'excel'))
    data['stages']=stage.read((folder or root/'excel')/'stage.xlsx',data['敌人'])
    data['city']=stage.city((folder or root/'excel')/'stage.xlsx',data['stages'])
    data['scenes']=stage.exploration((folder or root/'excel')/'stage.xlsx',data)
    data['chapter']=stage.chapter((folder or root/'excel')/'stage.xlsx')
    data['journey']=stage.journey((folder or root/'excel')/'stage.xlsx',data)
    data['prologue']=stage.prologue((folder or root/'excel')/'stage.xlsx',data['stages'])
    innate={s['id'] for s in data['skills'] if s['kind']=='天生'}
    for actor in data['角色']:
        if actor['skill'] not in innate:
            raise ValueError(actor['name']+' 天生技能 ID 无效')
    tmp=out.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    tmp.replace(out)
    print(time.strftime('%H:%M:%S'),'导表成功',len(data['角色']),'名角色',flush=True)

def watch():
    previous=None
    while True:
        try:
            import m2
            stamp=[p.stat().st_mtime_ns for p in [book]+[root/'excel'/(n+'.xlsx') for n in m2.books+['stage']]]
            if stamp!=previous:
                time.sleep(.3)
                export()
                previous=stamp
        except Exception as e:
            print('导表失败，保留原配置',e,flush=True)
            time.sleep(3)
        time.sleep(.6)

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

if __name__=='__main__':
    if '--export' in sys.argv: export()
    else:
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(web)))
        threading.Thread(target=watch,daemon=True).start()
        url='http://127.0.0.1:'+str(server.server_port)
        print(url,'保持窗口开启，Ctrl+C 退出',flush=True)
        webbrowser.open(url)
        server.serve_forever()
