// Plantations faites main : cartes de feuillage, longues feuilles, tiges fines, haies et lierre, regroupées en deux maillages
import * as T from 'three';
import {Mate} from './rendu.js';
import {W,hAt,rnd,ajoute} from './monde.js';
import {tx} from './matieres.js';
import {Pan} from './bati.js';
import {hiver} from './place.js';
import {solide} from './objets.js';
export const T1=(r,v,b)=>new T.Color(r,v,b);
let mf=null,mb=null;
export function plantes(petit){
 // ---- plantations : cartes de feuillage, longues feuilles et tiges fines
 const f=new Pan(),br=new Pan(),cel=(c,u,v)=>[(c%4+.004+u*.992)/4,(2-(c>>2)+.004+v*.992)/3];
 const carte=(x,y,z,d,s,lg,la,c,K,ce)=>{const L=Math.hypot(...d);d=d.map(v=>v/L);let k=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];const m=Math.hypot(...k)||1;k=k.map(v=>v/m);const nn=[x-ce[0],(y-ce[1])*1.2+.25,z-ce[2]],q=Math.hypot(...nn)||1;const i=[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([u,v])=>f.v(x+k[0]*la*u+d[0]*lg*v,y+k[1]*la*u+d[1]*lg*v,z+k[2]*la*u+d[2]*lg*v,nn[0]/q,nn[1]/q,nn[2]/q,K,...cel(c,u+.5,v)));f.q(...i)};
 const buisson=(x,y,R,H,c,K,n,s=1)=>{if(H>=.6)solide({t:'buisson',x,z:-y,y:hAt(x,-y),h:H,r:R*.62,m:1e6,seuil:999});const g0=hAt(x,-y)+.08,ce=[x,g0+H*.35,-y];if(petit)n=n*.4|0;for(let i=0;i<n;i++){const a=rnd(x+i*.37)*6.2832,e=Math.acos(1-1.0*rnd(y+i*.73)),r=.35+.62*rnd(i*.19+x),o=[Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a)],k=.62+.5*r*(.6+.4*o[1])+.18*(rnd(i*.51)-.5),d=[o[0]+.7*(rnd(i*.23+1)-.5),o[1]*.8+.35,o[2]+.7*(rnd(i*.29+2)-.5)],lg=(.34+.22*rnd(i*.47))*s;carte(x+o[0]*R*r-d[0]*lg*.4,g0+o[1]*H*r*.92-lg*.2,-y+o[2]*R*r-d[2]*lg*.4,d,[rnd(i)-.5,rnd(i+.3)-.5,rnd(i+.6)-.5],lg,lg*.95,c,K.clone().multiplyScalar(k*.5),ce)}};
 const lame=(p,x,y,z,a,e,L,w,K,K2,to=.5)=>{const u=[Math.cos(a),Math.sin(a)],s=[-u[1]*w,u[0]*w],n=4;let o=-1;for(let i=0;i<=n;i++){const t=i/n,r=L*t*Math.cos(e)+L*to*t*t*.35,h=L*t*Math.sin(e)-L*to*t*t*.42,k=1-t*.94,c=K.clone().lerp(K2,t),j=p.v(x+u[0]*r+s[0]*k,y+h,z+u[1]*r+s[1]*k,u[0]*.4,.8,u[1]*.4,c,.5,.5);p.v(x+u[0]*r-s[0]*k,y+h,z+u[1]*r-s[1]*k,u[0]*.4,.8,u[1]*.4,c,.5,.5);if(o>=0)p.q(o,o+1,j+1,j);o=j}};
 // paroi de feuillage de (x0,y0) à (x1,y1) : haie de thuya ou mur de lierre, face tournée vers n
 const paroi=(x0,y0,x1,y1,H,n,c,K,dens,ep=.25,lg0=.42)=>{const L=Math.hypot(x1-x0,y1-y0),u=[(x1-x0)/L,(y1-y0)/L],xm=(x0+x1)/2+n[0]*ep*.15,ym=(y0+y1)/2+n[1]*ep*.15;solide({t:'haie',x:xm,z:-ym,y:hAt(xm,-ym),h:H,hx:L/2,hz:Math.max(.14,ep*.5),dx:u[0],dz:-u[1],m:1e6,seuil:999});const N=Math.round(L*dens*(petit?.45:1));for(let i=0;i<N;i++){const s=rnd(i*.71+x0)*L,h=Math.pow(rnd(i*.37+y0),.85)*H,e=(rnd(i*.53+x1)-.35)*ep*(1-.35*h/H),x=x0+u[0]*s+n[0]*e,y=y0+u[1]*s+n[1]*e,g=hAt(x,-y),d=[n[0]*.55+(rnd(i*.19)-.5)*1.1,.15+rnd(i*.83)*.9-(c>=7?.7:0),-n[1]*.55+(rnd(i*.29)-.5)*1.1],lg=lg0*(.75+.6*rnd(i*.47)),k=.55+.45*h/H+.25*(rnd(i*.61)-.5);carte(x,g+h,-y,d,[rnd(i)-.5,rnd(i+.3)-.5,rnd(i+.6)-.5],lg,lg*.95,c,K.clone().multiplyScalar(k*.5),[x-n[0]*1.2,g+h*.7,-y+n[1]*1.2])}};
 const poser=(k,d=260)=>{mf=mf||new Mate({color:new T.Color(2,2,2),map:tx('feuilles'+(hiver?'_h':'')+(petit?'_s':''),1,petit?2:4),alphaTest:.42,side:T.DoubleSide,vertexColors:true,alphaToCoverage:true});mb=mb||new Mate({vertexColors:true,side:T.DoubleSide});for(const o of[f.mesh(mf),br.mesh(mb)])if(o){o.receiveShadow=o.castShadow=true;ajoute(k,o,d)}};
 return{f,br,carte,buisson,lame,paroi,poser}}
