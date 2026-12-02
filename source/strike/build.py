# Builds the Strike-a-Mole test page (was Jab-a-Mole V2): python3 source/strike/build.py
# Reads source/strike/strike.src.html and writes strike-a-mole/index.html, with the new pictures and the opening video beside it.
# Also writes jab-a-mole-v2/index.html, which sends the old V2 link to the new address.
# It does not touch the original Jab-a-Mole (source/jab, jab-a-mole/) or the front kick pages.
import base64,pathlib,shutil
HERE=pathlib.Path(__file__).resolve().parent
ROOT=HERE.parent.parent
A=HERE.parent/'assets'
def uri(f,mime): return f'data:{mime};base64,'+base64.b64encode((A/f).read_bytes()).decode()
out=ROOT/'strike-a-mole'
out.mkdir(exist_ok=True)
for f in (HERE/'assets').iterdir(): shutil.copyfile(f,out/f.name)
for f in ('jab-ninja.webp','jab-grandma.webp'): shutil.copyfile(A/f,out/f)   # the owner's original ninja and Grandma, unchanged
src=(HERE/'strike.src.html').read_text()
solo=src.replace('__LOGO__',uri('dojo-earn-it-logo-black-red.png','image/png')).replace('__KAI_HEAD__',uri('kai-head.webp','image/webp'))
head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
(out/'index.html').write_text(head+solo+'</body></html>')
old=ROOT/'jab-a-mole-v2';old.mkdir(exist_ok=True)
(old/'index.html').write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Strike-a-Mole</title><script>location.replace("../strike-a-mole/"+location.hash)</script></head><body><a href="../strike-a-mole/">Jab-a-Mole V2 is now Strike-a-Mole</a></body></html>')
print('Built strike-a-mole/index.html')
