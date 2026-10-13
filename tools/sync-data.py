from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
data=root/'data'

# Static browsers cannot enumerate a folder. Keep a tiny generated index of
# the actual news JSON files so the homepage/news page can discover them.
news_dir=data/'news'
if news_dir.exists():
    news_ids=sorted(p.stem for p in news_dir.glob('*.json') if p.name!='index.json')
    (news_dir/'index.json').write_text(json.dumps({'items':news_ids},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

values={p.relative_to(data).as_posix():json.loads(p.read_text(encoding='utf-8')) for p in sorted(data.rglob('*.json'))}
out='/* Generated file:// preview snapshot. Edit detail JSON / support catalog, then run tools/sync-data.py. */\n'
out+='if(location.protocol === "file:"){\n'
out+='  window.IKOMA_LOCAL_DATA = '+json.dumps(values,ensure_ascii=False)+';\n'
out+='}\n'
(data/'local-data.js').write_text(out,encoding='utf-8')
print('Updated local preview snapshot:',len(values),'JSON files')
