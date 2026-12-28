// Qui regarde qui : on croise le regard des passants, ceux qui discutent se regardent, un sourire ou un signe de tête se rend
import {vise,mine,mineur} from './gens.js';
const tete=(h,o)=>{const g=h.g,k=g.scale.y;o.x=g.position.x;o.y=g.position.y+(h.B.root.position.y+.70*(h.m.H.h/1.8))*k;o.z=g.position.z;return o},pt=()=>({x:0,y:0,z:0});
const angle=(p,x,z)=>{const a=Math.atan2(x-p.x,z-p.z)-p.a;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))},vu=h=>h.B&&h.g.visible&&!h.un&&!h.rag;
export const oui=h=>{h.ho=.75};
let J={t:0,cd:1.5,p:null,o:pt()};
export function regards(dt,P,h,peds,libre=true){const a=P.car?null:P;
 for(const p of peds){const q=p.h,R=p.rg=p.rg||{t:0,cd:Math.random()*2,o:pt(),k:Math.random()};if(!vu(q))continue;const d=Math.hypot(p.x-P.x,p.z-P.z);if(d>16||p.velo){if(R.t){R.t=0;vise(q,null)}continue}
  if(a&&/riposte|recul|ecarte|parle|police/.test(p.et||'')&&d<9){vise(q,tete(h,R.o));R.t=.4;continue}
  // conversation : les yeux dans les yeux, avec de courts détours
  if(p.fixe&&q.pose=='parle'){R.cd-=dt;if(R.cd<0){R.loin=!R.loin&&Math.random()<.45;R.cd=R.loin?.5+Math.random()*.9:1.6+Math.random()*2.8;let L=peds.filter(e=>e!=p&&e.fixe&&e.h.pose=='parle'&&vu(e.h)&&Math.hypot(e.x-p.x,e.z-p.z)<2.6);R.q=L.length?L[Math.random()*L.length|0]:null;if(!R.loin&&Math.random()<.35)mine(q,Math.random()<.7?'sourire':'sourcils',1.6,.45+.3*Math.random());else if(q.dit===false&&Math.random()<.4)oui(q)}if(R.q&&!R.loin&&vu(R.q.h)&&peds.includes(R.q)){vise(q,tete(R.q.h,R.o));R.t=.3}else{vise(q,null);R.t=0}continue}
  if(R.t>0){R.t-=dt;if(R.t<=0||!a){R.t=0;vise(q,null);R.cd=5+Math.random()*9}else vise(q,tete(h,R.o));continue}
  R.cd-=dt;if(R.cd>0)continue;R.cd=.25;if(!a||!libre||q.pose=='ecran'||q.pose=='tel'||p.flee>0)continue;const vite=Math.abs(h.v||0)>3.4;if(d<(vite?9:5.2)&&angle(p,P.x,P.z)<1.3){R.t=(vite?1.4:.8)+Math.random()*1.3;const face=d<4.2&&angle(P,p.x,p.z)<.8,k=Math.random();if(vite)mine(q,'surprise',1.2,.45);else if(face&&k<.5){mine(q,'sourire',1.9,.55);if(k<.24&&!mineur(q))setTimeout(()=>oui(q),260);J.rend=.5}else if(k<.65)mine(q,'sourcils',1.,.5)}}
 // le personnage du joueur regarde lui aussi autour de lui
 if(!a||!vu(h)){if(J.p){J.p=null;vise(h,null)}return}
 if(J.rend>0&&(J.rend-=dt)<=0)mine(h,'sourire',1.7,.5);
 if(J.p){J.t-=dt;const p=J.p,d=Math.hypot(p.x-P.x,p.z-P.z);if(J.t<=0&&P.et!='parle'||!peds.includes(p)||!vu(p.h)||d>7||angle(P,p.x,p.z)>1.6){J.p=null;J.cd=2.5+Math.random()*4;vise(h,null)}else vise(h,tete(p.h,J.o));return}
 J.cd-=dt;if(J.cd>0||Math.abs(h.v||0)>3.4)return;J.cd=.3;let b=null,bd=P.et=='parle'?3:4.6;for(const p of peds){if(!vu(p.h)||p.velo)continue;const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<bd&&angle(P,p.x,p.z)<1.05){bd=d;b=p}}if(b){J.p=b;J.t=1.1+Math.random()*1.7}}
