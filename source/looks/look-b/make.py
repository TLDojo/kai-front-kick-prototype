# Builds LOOK B (the visual kit) from the approved prototype source. Never writes into the prototype folder.
import base64,pathlib
HERE=pathlib.Path(__file__).resolve().parent
ROOT=HERE.parent.parent
K=ROOT/'brand-kit'/'source'
s=(ROOT/'prototype'/'kai.src.html').read_text()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
def uri(f,mime): return f'data:{mime};base64,'+base64.b64encode((K/f).read_bytes()).decode()
FONTS=''.join(f'@font-face{{font-family:"Airbnb Cereal App";font-style:normal;font-weight:{w};font-display:swap;src:url("{uri("brand/"+f,"font/woff")}") format("woff")}}\n' for w,f in [(700,'cereal-bold.woff'),(500,'cereal-medium.woff'),(400,'cereal-book.woff')])
CSS=FONTS+r'''
/* ===== LOOK B: The Dojo visual kit. White header, red rule, training room, black fading in from the left. ===== */
:root{--font:"Airbnb Cereal App","Avenir Next",Arial,sans-serif}
#stage{background:#000 url("__ROOM__") center 101px/1440px 810px no-repeat}
#stage::before{content:"";position:absolute;inset:101px 0 0 0;background:linear-gradient(90deg,#000 0,rgba(0,0,0,.94) 26%,rgba(0,0,0,.72) 44%,rgba(0,0,0,.25) 60%,transparent 72%);pointer-events:none}
#stage.dim::before{background:rgba(0,0,0,.82)}
#hud{position:absolute;left:0;right:0;top:0;height:96px;background:#fff;border-bottom:5px solid var(--red);z-index:6}
#hud img{position:absolute;left:64px;top:21px;height:56px;width:auto}
#lookTag{position:absolute;left:50%;top:34px;translate:-50% 0;font-size:13px;font-weight:700;letter-spacing:.14em;color:#000;border:1.5px solid #c7c7c7;border-radius:5px;padding:7px 12px;white-space:nowrap}
.plate{display:none}
.btn{font-weight:700;border-radius:6px;box-shadow:0 5px 0 #9a9a9a;font-size:22px;padding:17px 26px}
.btn:active{transform:translateY(4px);box-shadow:0 1px 0 #9a9a9a}
.btn.red{box-shadow:0 5px 0 #8a0000}.btn.red:active{box-shadow:0 1px 0 #8a0000}
.btn.line{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75);background:rgba(0,0,0,.45)}
#fsBtn{z-index:7;top:27px;right:64px;background:#fff;color:#171717;box-shadow:inset 0 0 0 1px #c7c7c7;border-radius:5px;font-weight:500;font-size:16px;padding:11px 16px}
/* welcome */
.rays,.disc,.belt,.slash{display:none!important}
.eyebrow{position:absolute;left:96px;top:222px;font-weight:700;font-size:17px;letter-spacing:.16em;display:flex;gap:12px;align-items:center}
.eyebrow i{width:34px;height:12px;display:block;background:repeating-linear-gradient(110deg,var(--red) 0 5px,transparent 5px 9px)}
.title{left:92px;top:258px;font-style:normal;font-weight:700;font-size:150px;line-height:.86;letter-spacing:-.045em;transform:none}
.title .b{color:var(--red);text-shadow:none}
.bubble{left:96px;top:532px;width:560px;min-height:0;background:transparent;color:#fff;border:0;border-left:5px solid var(--red);border-radius:0;box-shadow:none;padding:2px 0 2px 18px;font-size:25px;font-weight:700;line-height:1.25}
.bubble::before{color:#fff;opacity:.7;font-weight:700}
.step{left:96px;top:676px;gap:10px}
#stepStart{top:560px!important}
#startBtn{font-size:26px;padding:20px 30px}
#nameIn{font-weight:500;font-size:22px;padding:17px 18px;border:1.5px solid rgba(255,255,255,.75);border-radius:6px;width:300px;background:rgba(0,0,0,.5)}
.cam-row{left:96px;top:782px}
#stage.dim #lookTag{left:760px;translate:0 0}
#camBtn{font-size:24px;padding:19px 28px}
.link{font-weight:500;font-size:18px}
#kaiBody{left:880px;top:238px;height:620px;width:341px;filter:drop-shadow(0 18px 14px rgba(0,0,0,.45))}
.poof{left:900px;top:400px}
#kaiTag{position:absolute;left:965px;top:858px;display:flex;align-items:center;gap:10px;background:#000;padding:6px 14px 6px 6px;transform:skewX(-8deg);font-weight:700;font-size:17px;opacity:0}
#kaiTag b{background:var(--red);padding:3px 8px;font-size:13px;letter-spacing:.08em}
#welcome.out #kaiTag{animation:slam .4s cubic-bezier(.2,1.4,.3,1) .6s both}
/* training */
.t-title{left:330px;top:27px;z-index:7;color:#000;font-style:normal;font-weight:700;font-size:34px}
.t-title b{color:var(--red)}
.chip{left:560px;top:33px;z-index:7;color:#000;border:1.5px solid #000;font-weight:700;border-radius:5px}
.chip.demo{background:#000;color:#fff}
.who{z-index:7;right:64px;top:22px;color:#000;font-weight:700}
.who small{color:var(--red)}
.frame{top:116px;height:596px}
.phases{top:720px}.ph{font-weight:700;font-size:18px;padding:6px 4px}
.coach{top:776px;height:106px;border-radius:8px}
.coach strong,#cap{font-weight:700}
.rail{top:116px}
#num,#shout,#streak,.stamp{font-style:normal;font-weight:700}
#numLabel{font-weight:700}
/* finish */
#finish img.k{left:900px;top:238px;height:620px;width:341px;filter:drop-shadow(0 18px 14px rgba(0,0,0,.45))}
#finish h2{left:96px;top:250px;font-style:normal;font-weight:700;transform:none;font-size:132px}
#finish h2 b{color:var(--red)}
#recap{left:96px;top:520px;font-weight:500}
#finish .step{left:96px;top:740px}
'''.replace('__ROOM__',uri('brand/motion.webp','image/webp'))
rep('</style>',CSS+'</style>')
rep('<title>Dojo Front Kick</title>','<title>Dojo Front Kick Look B</title>')
rep('<canvas id="amb" width="1440" height="900"></canvas>','<canvas id="amb" width="1440" height="900"></canvas>\n<div id="hud"><img src="__LOGO__" alt="Dojo Earn It"><span id="lookTag">LOOK B · MOCK-UP · VISUAL KIT</span></div>')
rep('<h1 class="title"><span class="a">Front</span><span class="b">Kick</span></h1>','<div class="eyebrow"><i></i>TRAIN WITH MASTER KAI</div>\n  <h1 class="title"><span class="a">Front</span><span class="b">Kick</span></h1>\n  <div id="kaiTag"><b>COACH</b>Master Kai</div>')
rep('<button id="fsBtn">Full screen</button>','')
rep('<section class="screen" id="welcome">','<button id="fsBtn">Full screen</button>\n<section class="screen" id="welcome">')
rep("function show(id){for(const s of ['welcome','train','finish'])$(s).hidden=s!==id}","function show(id){for(const s of ['welcome','train','finish'])$(s).hidden=s!==id;$('stage').classList.toggle('dim',id==='train');$('fsBtn').hidden=id==='train'}")
rep("for(let i=0;i<46;i++)sparks.push","for(let i=0;i<14;i++)sparks.push")
rep("const LOOK='A';","const LOOK='B';")
out=s.replace('__LOGO__',uri('brand/dojo-logo.png','image/png')).replace('__KAI_BODY__',uri('art/kai.webp','image/webp')).replace('__KAI_HEAD__',uri('art/kai-face.webp','image/webp'))
head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
(HERE/'index.html').write_text(head+out+'</body></html>')
(HERE/'look-b-artifact.html').write_text(out)
print(len(out))
