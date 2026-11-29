import base64,pathlib
HERE=pathlib.Path(__file__).resolve().parent
src=(HERE/'kai.src.html').read_text()
A=HERE.parent/'assets'
def uri(f,mime): return f'data:{mime};base64,'+base64.b64encode((A/f).read_bytes()).decode()
art=src.replace('__LOGO__','assets/dojo-earn-it-logo-black-red.png').replace('__KAI_BODY__','assets/kai-body.webp').replace('__KAI_HEAD__','assets/kai-head.webp')
(HERE/'dojo-front-kick.html').write_text(art)
solo=src.replace('__LOGO__',uri('dojo-earn-it-logo-black-red.png','image/png')).replace('__KAI_BODY__',uri('kai-body.webp','image/webp')).replace('__KAI_HEAD__',uri('kai-head.webp','image/webp'))
head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
(HERE/'Dojo-Front-Kick-open-in-Chrome.html').write_text(head+solo+'</body></html>')
