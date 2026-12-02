# Builds the Jab-a-Mole V2 test page: python3 source/jab-v2/build.py
# Reads source/jab-v2/jab2.src.html and writes jab-a-mole-v2/index.html, with the new pictures and the opening video beside it.
# It does not touch the original Jab-a-Mole (source/jab, jab-a-mole/) or the front kick pages.
import base64,pathlib,shutil
HERE=pathlib.Path(__file__).resolve().parent
ROOT=HERE.parent.parent
A=HERE.parent/'assets'
def uri(f,mime): return f'data:{mime};base64,'+base64.b64encode((A/f).read_bytes()).decode()
out=ROOT/'jab-a-mole-v2'
out.mkdir(exist_ok=True)
for f in (HERE/'assets').iterdir(): shutil.copyfile(f,out/f.name)
for f in ('jab-ninja.webp','jab-grandma.webp'): shutil.copyfile(A/f,out/f)   # the owner's original ninja and Grandma, unchanged
src=(HERE/'jab2.src.html').read_text()
solo=src.replace('__LOGO__',uri('dojo-earn-it-logo-black-red.png','image/png')).replace('__KAI_HEAD__',uri('kai-head.webp','image/webp'))
head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
(out/'index.html').write_text(head+solo+'</body></html>')
print('Built jab-a-mole-v2/index.html')
