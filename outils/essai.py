"""Banc d'essai du jeu sans carte graphique (Chromium + SwiftShader). Lancer depuis la racine du dépôt.
pip install playwright pillow ; npm i three@0.170.0 dans ~/npm (ou N=chemin/node_modules/three/)
Un seul navigateur à la fois (mémoire). from outils.essai import *"""
import os,re,json,threading,functools,http.server,socketserver
from playwright.sync_api import sync_playwright
from PIL import Image
RAC=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));N=os.environ.get('N',os.path.expanduser('~/npm/node_modules/three/'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=RAC));threading.Thread(target=S.serve_forever,daemon=True).start();PORT=S.server_address[1]
def ouvre(p,q='?tel&cine',w=760,h=430,peu=True):
    """charge dev.html, clique sur Jouer, arrête la boucle : on avance avec jeu.step1(dt) et on dessine avec jeu.draw(dt)"""
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':w,'height':h},is_mobile='tel' in q,has_touch='tel' in q);pg=c.new_page();pg.set_default_timeout(280000)
    pg.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('error','warning') and not re.search('GPU stall|ERR_FAILED|KHR_par|véhicule',m.text) else None);pg.on('pageerror',lambda e:print('ERR',str(e)[:400],(e.stack or '')[:300]))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',lambda r:r.fulfill(path=N+r.request.url.split('three@0.170.0/')[1].split('?')[0],content_type='text/javascript'));pg.route('https://fonts.g*/**',lambda r:r.abort())
    if peu:pg.route(re.compile(r'/autos/(a2|etron|cla|tt|patrol|t2|m3|gt|prius|mini|micra)[._]'),lambda r:r.abort())
    pg.add_init_script(open(RAC+'/outils/faux.js').read())
    pg.goto(f'http://127.0.0.1:{PORT}/dev.html'+q);pg.wait_for_function('document.querySelector("#go").disabled===false||/pas pu/.test(document.querySelector("#go").textContent)',timeout=280000)
    pg.evaluate('()=>{document.querySelector("#go").click();jeu.stop();document.querySelector("#gros").style.display="none"}');pg.evaluate("""()=>{const J=jeu,o=J.IMG.rendre;window.VUE=null;J.IMG.rendre=(sc,cam,...r)=>{if(window.VUE){const[p,t,f]=VUE;cam.up.set(0,1,0);cam.position.set(...p);cam.lookAt(...t);cam.fov=f||35;cam.near=.03;cam.updateProjectionMatrix();cam.updateMatrixWorld()}o.call(J.IMG,sc,cam,...r)};let so=0;window.POSE=(n=4)=>{if(!so){so=1;J.sondeTout()}for(let i=0;i<n;i++)J.draw(.016)};document.querySelector('#hud').style.visibility='hidden'}""");return b,pg
def va(pg,x,z,n=14):pg.evaluate('([x,z,n])=>{const P=jeu.P;P.x=x;P.z=z;P.gy=null;for(let i=0;i<n;i++)jeu.step1(.03)}',[x,z,n])
def sol(pg,x,z):return pg.evaluate('([x,z])=>jeu.hAt(x,z)',[x,z])
def prise(pg,oeil,cible,fov=50,f='/tmp/x.png',n=4):
    """photo depuis oeil=[x,y,z] vers cible ; y est absolu : ajouter sol(pg,x,z)"""
    pg.evaluate('([v,n])=>{window.VUE=v;POSE(n)}',[[oeil,cible,fov],n]);pg.screenshot(path=f);return Image.open(f).convert('RGB').copy()
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=ouvre(p);va(pg,92,176);y=sol(pg,92,176);prise(pg,[92,y+1.7,176],[101,y+1.4,195],60).save('/tmp/essai.jpg');print('ok',pg.evaluate('[jeu.P.x,jeu.A.cars.length,jeu.A.peds.length]'));b.close()
