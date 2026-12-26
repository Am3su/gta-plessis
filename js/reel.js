// Vue réelle : les photos 360° de rue (Panoramax, Licence Ouverte) sont projetées en direct sur la ville 3D
// depuis l'endroit exact où elles ont été prises. Près des rues, on voit donc la vraie photo, en relief.
import * as T from 'three';
import {W,hAt,image} from './monde.js';
const N=4,U={rK:{value:0},rC:{value:new T.Vector3()},rP:{value:[...Array(N)].map(()=>new T.Vector4())},rF:{value:new Array(N).fill(0)},rG:{value:new Array(N).fill(0)},rL:{value:new T.Color(1,1,1)}};
const vide=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);vide.needsUpdate=true;for(let i=0;i<N;i++)U['rT'+i]={value:vide};
const G=`uniform float rK;uniform vec3 rC;uniform vec4 rP[${N}];uniform float rF[${N}];uniform float rG[${N}];uniform vec3 rL;${[...Array(N).keys()].map(i=>`uniform sampler2D rT${i};`).join('')}
void rS(sampler2D t,vec4 p,vec3 w,vec3 v,float f,float g,inout vec4 A,inout vec4 B){if(f+g<.002)return;vec3 d=w-p.xyz;float l=length(d);d/=max(l,.001);float e=asin(clamp(d.y,-1.,1.));float r=atan(d.x,-d.z)-p.w;float h=-.3-.245*(.5+.5*cos(r));float m=smoothstep(h+.015,h+.085,e);if(m<.002)return;vec3 c=textureLod(t,vec2(fract(r*.15915494+.5),.5+e*.31830989),0.).rgb;A+=vec4(c,1.)*f*m;float k=g*m*exp(-(1.-dot(d,v))*7.)*smoothstep(13.,7.,l);B+=vec4(c,1.)*k;}
vec4 reel(vec3 w){vec3 v=normalize(w-rC);vec4 A=vec4(0.),B=vec4(0.);${[...Array(N).keys()].map(i=>`rS(rT${i},rP[${i}],w,v,rF[${i}],rG[${i}],A,B);`).join('')}float a=min(1.,A.a);vec3 c=A.rgb/max(A.a,1e-4);float b=smoothstep(.002,.03,B.a);return vec4(mix(B.rgb/max(B.a,1e-4),c,max(a,1.-b)),max(a,b));}`;
export function patch(m){if(m.userData.reel)return;m.userData.reel=1;const o=m.onBeforeCompile,ck=m.customProgramCacheKey.bind(m);const has=o&&o!==T.Material.prototype.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(has)o.call(m,s,r);Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vRW;\nvoid main() {').replace('#include <fog_vertex>',`#include <fog_vertex>
vec4 rw=vec4(transformed,1.);
#ifdef USE_INSTANCING
rw=instanceMatrix*rw;
#endif
vRW=(modelMatrix*rw).xyz;`);s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vRW;\n'+G+'\nvoid main() {').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(rK>.003){vec4 R=reel(vRW);gl_FragColor.rgb=mix(gl_FragColor.rgb,R.rgb*rL,R.a*rK);}')};const k=has?ck():'std';m.customProgramCacheKey=()=>k+'|reel';m.needsUpdate=true}
export function patchCiel(m){Object.assign(m.uniforms,U);m.vertexShader=m.vertexShader.replace('void main(){','varying vec3 vRW;void main(){vRW=(modelMatrix*vec4(position,1.)).xyz;');m.fragmentShader=m.fragmentShader.replace('void main(){','varying vec3 vRW;\n'+G+'\nvoid main(){').replace(/\}\s*$/,'if(rK>.003){vec4 R=reel(vRW);gl_FragColor.rgb=mix(gl_FragColor.rgb,R.rgb*rL,R.a*rK);}\n}');m.needsUpdate=true}
export function habiller(){const s=new Set();W.group.traverse(o=>{for(const m of[].concat(o.material||[]))if(!m.isMeshBasicMaterial&&!m.isSpriteMaterial&&!m.userData.nr)s.add(m)});s.forEach(patch)}

const R={on:true,ok:0,ko:0,k:0,n:0,cur:null};export{R};const grid=new Map(),L=[],cache=new Map(),slots=[...Array(N)].map(()=>({p:null,f:0,t:0}));let act=0,still=0,princ=null;
const hyp=(id)=>id.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');
export async function charger(M,touch,test){R.touch=touch;const add=(x,z,az,u,big,d)=>{const p={x,z,y:0,az:az*Math.PI/180,u,big,d,i:L.length};p.y=hAt(x,z)+2.32;L.push(p);const k=Math.floor(x/20)*999+Math.floor(z/20);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])};
 M.pn.forEach(([n,x,y,az,d],i)=>add(x,-y,az,`img/p${i}.webp`,null,d));if(test){for(const q of test)add(...q);return}
 try{const J=await(await fetch('vues.json')).json();for(const[id,x,y,az,d]of J.p){const b='https://panoramax.ign.fr/api/pictures/'+hyp(id);add(x/10,-y/10,az/10,b+'/sd.jpg',b+'/hd.jpg',J.d[d])}}catch(e){}}
const lies=async(p,big)=>{act++;const c=cache.get(p)||{};cache.set(p,c);c.st=big?3:1;try{let im;const u=big?p.big:p.u;if(/^http/.test(u)){im=new Image();im.crossOrigin='anonymous';im.src=u;await im.decode()}else im=await image(u);const t=new T.Texture(im);t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;const old=c.t;c.t=t;for(let i=0;i<N;i++)if(slots[i].p==p)U['rT'+i].value=t;old?.dispose();c.st=big?4:2;if(/^http/.test(u))R.ok++}catch(e){if(/^http/.test(big?p.big:p.u))R.ko++;c.st=big?2:-1}act--};
const pres=(x,z,r)=>{const o=[],a=Math.floor(x/20),b=Math.floor(z/20),q=Math.ceil(r/20);for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(const p of grid.get((a+i)*999+b+j)||[]){const d=Math.hypot(p.x-x,p.z-z);if(d<r)o.push([d,p])}return o.sort((a,b)=>a[0]-b[0])};
let tk=0;export function suivre(dt,cam,P,nuit,off){U.rC.value.copy(cam.position);const v=P.car?P.car.v:P.sp,a=P.car?P.car.a:P.a;const cx=cam.position.x*.6+P.x*.4,cz=cam.position.z*.6+P.z*.4;let best=1e9;
 if((tk-=dt)<=0&&R.on&&!off){tk=.12;const ax=cx+Math.sin(a)*v*.35,az=cz+Math.cos(a)*v*.35;const A=pres(ax,az,46);
  // choix : les plus proches, espacées, déjà chargées
  const ch=[];const dm=princ&&princ.d;for(const[d,p]of A.map(([d,p])=>[d+(dm&&p.d!=dm?2.5:0),p]).sort((a,b)=>a[0]-b[0])){const c=cache.get(p);if(!c||c.st<2||!c.t)continue;if(ch.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<3.2))continue;ch.push(p);if(ch.length>=(R.touch?3:4))break}
  if(ch.length){const D=p=>Math.hypot(p.x-ax,p.z-az)+(dm&&p.d!=dm?2.5:0);if(!princ||!ch.includes(princ)||D(ch[0])<D(princ)-1.1)princ=ch[0]}for(const s of slots)s.but=s.p&&ch.includes(s.p)?1:0;for(const p of ch)if(!slots.some(s=>s.p==p)){const s=slots.filter(s=>!s.but).sort((a,b)=>a.f-b.f)[0];if(!s||s.f>.25)continue;s.p=p;s.f=0;s.g=0;s.but=1;const i=slots.indexOf(s);U['rT'+i].value=cache.get(p).t;U.rP.value[i].set(p.x,p.y,p.z,p.az)}
  // chargement : autour, puis devant
  if(R.ko<6||R.ok){const F=[...A.slice(0,R.touch?5:8)];if(Math.abs(v)>4)for(const s of[1,2])F.push(...pres(cx+Math.sin(a)*v*s,cz+Math.cos(a)*v*s,10).slice(0,1));for(const[,p]of F)if(act<(R.touch?3:5)&&!cache.get(p))lies(p)}else for(const[,p]of A)if(!/^http/.test(p.u)&&act<3&&!cache.get(p))lies(p);
  // netteté maximale à l'arrêt
  still=Math.abs(v)<2.6?still+.12:0;const p0=A[0]?.[1],c0=p0&&cache.get(p0);if(!R.touch&&still>.5&&c0?.st==2&&p0.big&&act<2)lies(p0,1);
  const lim=R.touch?9:18;if(cache.size>lim){const o=[...cache].filter(([p,c])=>c.t&&!slots.some(s=>s.p==p)).sort((a,b)=>Math.hypot(b[0].x-cx,b[0].z-cz)-Math.hypot(a[0].x-cx,a[0].z-cz));for(const[p,c]of o.slice(0,cache.size-lim)){c.t.dispose();cache.delete(p)}}}
 let tot=0;const kf=Math.min(1,dt*(5+Math.abs(v)*.7));for(const s of slots)if(s.p){const m=s.p==princ&&s.but?1:0;s.f+=(m-s.f)*kf;s.g=(s.g||0)+((s.but&&(!princ||s.p.d==princ.d)?1:0)-(s.g||0))*Math.min(1,dt*4);tot+=s.f;if(!s.but&&s.g<.03&&s.f<.03){s.p=null;s.f=s.g=0}}
 slots.forEach((s,i)=>{U.rF.value[i]=s.p&&tot>0?s.f/tot:0;U.rG.value[i]=s.p?s.g:0});if(princ){best=Math.hypot(princ.x-cx,princ.z-cz);R.cur=princ}
 const cible=R.on&&!off&&best<24?Math.min(1,(24-best)/9)*(nuit>.55?0:1-nuit*.5):0;U.rK.value+=(cible-U.rK.value)*Math.min(1,dt*2.5);R.k=U.rK.value;U.rL.value.setRGB(1,1-.28*nuit,1-.5*nuit);if(R.k<.05)R.cur=null}
