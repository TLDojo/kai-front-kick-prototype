# Builds the Jab-a-Mole test page: python3 source/jab/build.py
# Reads source/jab/jab.src.html and writes jab-a-mole/index.html at the top of the repository (pictures built in).
# It does not touch the front kick source or pages.
import base64,pathlib
HERE=pathlib.Path(__file__).resolve().parent
ROOT=HERE.parent.parent
A=HERE.parent/'assets'
def uri(f,mime): return f'data:{mime};base64,'+base64.b64encode((A/f).read_bytes()).decode()
src=(HERE/'jab.src.html').read_text()
solo=src.replace('__LOGO__',uri('dojo-earn-it-logo-black-red.png','image/png')).replace('__KAI_BODY__',uri('kai-body.webp','image/webp')).replace('__KAI_HEAD__',uri('kai-head.webp','image/webp')).replace('__NINJA__',uri('jab-ninja.webp','image/webp')).replace('__GRANDMA__',uri('jab-grandma.webp','image/webp')).replace('__GLOVE_L__',uri('jab-glove-left.webp','image/webp')).replace('__GLOVE_R__',uri('jab-glove-right.webp','image/webp'))
head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
out=ROOT/'jab-a-mole'/'index.html'
out.parent.mkdir(exist_ok=True)
out.write_text(head+solo+'</body></html>')
print('Built jab-a-mole/index.html')
