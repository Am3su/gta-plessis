// Relie au jeu : se pencher, insectes, joggeurs, missions scénarisées. Un seul point d'entrée pour jeu.js
import * as T from 'three';
import {W,hAt,pied,nearRoad} from './monde.js';
import {GL} from './rendu.js';
import {VOIE} from './place.js';
import {insectes} from './insectes.js';
import {regarder} from './regarder.js';
import {pietons,joggeurs} from './joggeurs.js';
import {missions} from './missions2.js';
import {voisins} from './voisins.js';
import {interactions} from './interactions.js';
export function vie2(C){const{P,A,S}=C,SC=C.SC;const E=()=>GL.zgE.value;C.eau=()=>C.inside()?0:E().x;C.pluie=()=>E().z;C.soleil=()=>Math.max(0,(1-C.cur.gris*1.3)*(1-C.cur.k*1.4));C.nuit=()=>C.cur.k;
 // ---------- sons
 const{beep,souffle}=C.bruits;const SON={photo(){souffle(.03,5200,2600,.35,0,1);souffle(.05,3400,1800,.28,.06,1)},flic(){souffle(.09,900,2400,.16,0,.9);beep(420+Math.random()*160,.07,'sine',.03)},valide(){beep(988,.09,'sine',.07);beep(1319,.16,'sine',.07,.08)},rate(){beep(196,.28,'triangle',.10);beep(147,.5,'triangle',.10,.2)},alarme(){for(let i=0;i<10;i++)beep(i%2?920:1240,.22,'square',.022,i*.24)},gare(){[523,659,784,659].forEach((f,i)=>beep(f,.42,'sine',.06,i*.26))},top(){beep(660,.14,'sine',.10)},fusee(){souffle(1.3,900,3200,.10,0,3)},boum(){souffle(.9,150,45,.9,.12,.6);souffle(.35,420,110,.5,.12,.7)},crepite(){for(let i=0;i<26;i++)souffle(.03,3500+Math.random()*3500,2500,.10*Math.random()+.03,i*.035+Math.random()*.03,2)}};C.son=k=>{const f={boum:1,alarme:.4,crepite:.5}[k];if(f)C.inter?.bruit(P.x,P.z,f);return SON[k]?SON[k]():C.bruit(k)};
 // ---------- repères de mission
 let bal=null;C.balise=(x,z,r)=>{if(!bal){bal=C.beam(x,z,0xff4a2f,1,40);bal.material.opacity=.30}bal.visible=true;bal.position.set(x,hAt(x,z)-.2,z);bal.scale.set(r,r<1?3:26,r)};C.sansBalise=()=>{if(bal)bal.visible=false};let pt=null;C.point=(x,z)=>{C.way(x,z,1)};C.chemin=(x,z)=>C.way(x,z,0);C.sansChemin=()=>C.way(null);C.colonne=(x,z)=>C.beam(x,z,0xffc91f,.85,2.4);C.sol=(x,z)=>pied(x,z);
 C.pres=(x,z)=>nearRoad(x,z,150,1)||{x,z,dir:[0,1]};
 const PT=pietons(A),ins=C.ins=insectes(C.G,P,C.touch,C);PT.voie=()=>{const l=VOIE.map(([x,y])=>[x,-y]),o=[];for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,L/6|0);for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n-(b[1]-a[1])/L*.55,a[1]+(b[1]-a[1])*k/n+(b[0]-a[0])/L*.55])}const r=[...o].reverse().map((q,i,A)=>{const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[q[0]-(b[1]-a[1])/L*1.1,q[1]+(b[0]-a[0])/L*1.1]});return[...o.slice(4),...r.slice(1,-4)]};
 let M=null;C.indices=()=>M?.indices()||[];C.surRegard=s=>M?.surRegard(s);C.surPhoto=s=>M?.surPhoto(s);C.occupe=()=>M?.parle||M?.pris();
 const REG=regarder(C);M=missions(C,PT,REG);const JOG=joggeurs(C,PT),VOI=voisins(C,PT),INT=C.inter=interactions(C);C.reste=()=>M.J?.left??1e9;
 const rare=o=>PT.place(o.x+(o.n[0]||.7)*.8,o.z+(o.n[2]||0)*.8,.28)&&Math.abs(o.y-pied(o.x,o.z))<1;C.ou=n=>ins.ou(n,rare)||[P.x,P.z,P.y];
 C.robotPhoto=(n,g)=>{if(M.J.photo?.n==n){if(REG.actif)REG.ferme();return}if(REG.actif){if(REG.R.et=='voit'){if(M.J.photo?.n==n)REG.ferme();else REG.photo()}return}if(P.et)return;P.x=g[0]+.6;P.z=g[1]+.5;P.gy=null;const o=ins.K[n].L.filter(o=>Math.hypot(o.x-P.x,o.z-P.z)<2.4)[0];if(!o){ins.force();return}REG.ouvre({x:o.x,z:o.z,y:o.y})};
 // ---------- passants : nos états s'ajoutent à ceux de la rue
 const ped0=A.crochet.ped;A.crochet.ped=(p,dt)=>p.et=='jogge'?JOG.pas1(p,dt):p.et=='m2'?M.ped(p,dt):p.et=='vois'?VOI.pas1(p,dt):ped0(p,dt);const jo0=SC.joueur;SC.joueur=dt=>{if(P.et=='regarde'&&REG.actif)return REG.joueur(dt);if(P.et=='m2')return M.joueur(dt);jo0(dt)};
 M.place();
 return{M,REG,ins,JOG,VOI,INT,PT,C,prets(){M.maj()},
  pas(dt){if(C.inside())return;ins.pas(dt);REG.pas(dt);JOG.pas(dt);VOI.pas(dt);M.pas(dt);INT.pas(dt)},
  camera(dt){return REG.camera(dt)||M.camera(dt)},tient:()=>REG.actif||M.parle&&!P.car&&!C.inside(),proche:()=>REG.actif,net:()=>REG.net()||M.net(),reflet:(r,s)=>REG.reflet(r,s),
  touche(c){if(M.touche(c))return true;if(REG.actif){if(/^(KeyE|Escape|KeyL|Space)$/.test(c))REG.ferme();else if(c=='KeyP'||c=='Enter')REG.photo();return true}if(c=='KeyL'){REG.ouvre();return true}return false},
  regarde:(dx,dy)=>REG.tourne(dx,dy)||M.parle,lance:m=>M.lance(m),fin:(ok,w)=>M.fin(ok,w),hud:o=>M.hud(o)}}
