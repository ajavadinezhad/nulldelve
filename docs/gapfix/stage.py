import os,re,shutil,sys,hashlib,importlib.util,json
ROOT='/home/aj/Projects/game';BK='/tmp/claude-1000/s/585044069585/scratchpad/fix/published';OUT=sys.argv[1]
spec=importlib.util.spec_from_file_location('lp',ROOT+'/tools/local-play.py');lp=importlib.util.module_from_spec(spec)
src=open(ROOT+'/tools/local-play.py').read().split('class Handler')[0]
ns={'__file__':ROOT+'/tools/local-play.py'};exec(src,ns);PATCHES=ns['PATCHES']
shutil.rmtree(OUT,ignore_errors=True);changed=[]
for d in ['src','styles']:
    for dirpath,_,names in os.walk(f'{ROOT}/{d}'):
      for f in sorted(names):
        if not (f.endswith('.js') or f.endswith('.css')):continue
        rel=os.path.relpath(os.path.join(dirpath,f),ROOT);data=open(f'{ROOT}/{rel}','rb').read()
        old=open(f'{BK}/{rel}','rb').read() if os.path.exists(f'{BK}/{rel}') else None
        if data==old:continue
        text=data.decode()
        for pat,rep in PATCHES.get('/'+rel,[]):
            text,n=re.subn(pat,rep,text,count=1)
            if not n:print('PATCH MISS',rel,pat)
        os.makedirs(os.path.dirname(f'{OUT}/{rel}'),exist_ok=True);open(f'{OUT}/{rel}','w').write(text);changed.append(rel)
for rel in ['index.html']:
    if open(f'{ROOT}/{rel}','rb').read()!=open(f'{BK}/{rel}','rb').read():
        shutil.copy(f'{ROOT}/{rel}',f'{OUT}/{rel}');changed.append(rel)
print(json.dumps([{"as":r,"path":f'{OUT}/{r}'} for r in changed]))
