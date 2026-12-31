"""Build the current local trial for offline milestone review."""
import base64
import json
import re
from pathlib import Path
import main

def bundle():
    web=main.web
    def read(name):
        return (web/name).read_text(encoding='utf8')
    assets={}
    for actor in ['worker','punk','otaku','zombie_guard']:
        files=['portrait.png','frames.json']
        if actor=='punk': files+=['actions.png','slap.png']
        if actor=='otaku': files+=['parts.png']
        for name in files:
            key=f'art/hd/{actor}/{name}'
            assets[key]=json.loads(read(key)) if name.endswith('.json') else 'data:image/png;base64,'+base64.b64encode((web/key).read_bytes()).decode()
    def inline(match):
        name=match[1]
        js=read(name)
        if name=='sprites.js':
            js='const bundled='+json.dumps(assets)+'\n'+js.replace('img.src=url','img.src=bundled[url]').replace("fetch(root+'frames.json').then(r=>r.json())","bundled[root+'frames.json']")
        if name=='game.js':
            js=js.split('async function sync()')[0]+'\nconfig='+read('m1.json')+';artReady.then(()=>switchMode(true))'
        return '<script>'+js.replace('</script','<\\/script')+'</script>'
    page=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>')
    return re.sub(r'<script src="([a-z-]+\.js)"></script>',inline,page)

if __name__=='__main__':
    main.export()
    (main.root/'art/checks/trial.html').write_text(bundle(),encoding='utf8')

