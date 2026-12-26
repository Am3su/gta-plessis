// Vue réelle : les photos 360° de rue (Panoramax, Licence Ouverte) sont projetées en direct sur la ville 3D
// depuis l'endroit exact où elles ont été prises. Près des rues, on voit donc la vraie photo, en relief.
import * as T from 'three';
import {W,hAt,image} from './monde.js';
const N=4,U={rK:{value:0},rC:{value:new T.Vector3()},rP:{value:[...Array(N)].map(()=>new T.Vector4())},rF:{value:new Array(N).fill(0)},rG:{value:new Array(N).fill(0)},rL:{value:new T.Color(1,1,1)},rX:{value:[...Array(N)].map(()=>new T.Vector4(1,1,1,0))},rS0:{value:null},rSb:{value:new T.Vector4(0,0,1,0)}};
const vide=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);vide.needsUpdate=true;U.rS0.value=vide;for(let i=0;i<N;i++)U['rT'+i]={value:vide};
const SL=`uniform sampler2D rS0;uniform vec4 rSb;`;
// contour du toit de la voiture de prise de vue (relevé sur les photos) : au-dessous, la photo ne montre plus la rue
const HC=`float rH(float r){float c=.5+.5*cos(r);return -.17-.385*(1.-pow(1.-c,2.9));}
vec3 rT_(sampler2D t,vec2 u,vec4 x){vec3 c=textureLod(t,vec2(fract(u.x),u.y),0.).rgb;return c*x.rgb/(1.+c*(x.rgb-1.));}`;
const G=`uniform float rK;uniform vec3 rC;uniform vec4 rP[${N}];uniform vec4 rX[${N}];uniform float rF[${N}];uniform float rG[${N}];uniform vec3 rL;${SL}${[...Array(N).keys()].map(i=>`uniform sampler2D rT${i};`).join('')}
${HC}
void rS(sampler2D t,vec4 p,vec4 x,vec3 w,vec3 v,float f,float g,float up,inout vec4 A,inout vec4 B,inout vec4 F){if(f+g<.002)return;vec3 d=w-p.xyz;float l=length(d);d/=max(l,.001);float e=asin(clamp(d.y,-1.,1.)),r=atan(d.x,-d.z)-p.w,h=rH(r+x.w);vec2 u0=vec2(r*.15915494+.5,.5+e*.31830989);
 float m=smoothstep(h+.02,h+mix(.045,.14,up),e);
 if(m<.998&&f>.002){// secours : la chaussée voisine de la même photo
  float q=h+.07-e,k=abs(fract(q/.16)*2.-1.),y=.5+(h+.07)*.31830989;vec3 c1=rT_(t,vec2(u0.x,.5+(h+.07+.08*(1.-k))*.31830989),x);
  vec3 c2=(rT_(t,vec2(u0.x-.05,y),x)+rT_(t,vec2(u0.x-.02,y),x)+rT_(t,vec2(u0.x+.02,y),x)+rT_(t,vec2(u0.x+.05,y),x))*.25,c3=(rT_(t,vec2(.38,.355),x)+rT_(t,vec2(.46,.345),x)+rT_(t,vec2(.54,.345),x)+rT_(t,vec2(.62,.355),x))*.25;
  F+=vec4(mix(mix(c1,c2,smoothstep(.02,.18,q)),c3,smoothstep(.12,.45,q)),1.)*f;}
 if(m<.002)return;vec3 c=rT_(t,u0,x);A+=vec4(c,1.)*f*m;if(up<.5){float k=g*m*exp(-(1.-dot(d,v))*7.)*smoothstep(16.,9.,l);B+=vec4(c,1.)*k;}}
vec4 reel(vec3 w,float up){vec3 v=normalize(w-rC);vec4 A=vec4(0.),B=vec4(0.),F=vec4(0.);${[...Array(N).keys()].map(i=>`rS(rT${i},rP[${i}],rX[${i}],w,v,rF[${i}],rG[${i}],up,A,B,F);`).join('')}
 float a=min(1.,A.a);vec3 c=A.rgb/max(A.a,1e-4);if(a>.998)return vec4(c,1.);vec3 z=F.rgb/max(F.a,1e-4);float o=step(.002,F.a);
 float b=smoothstep(.002,.03,B.a);z=mix(z,B.rgb/max(B.a,1e-4),b);o=max(o,b);
 if(up>.5){vec2 q=(w.xz-rSb.xy)/rSb.z;vec2 k=abs(q);if(max(k.x,k.y)<.5){vec4 s=texture2D(rS0,q*vec2(1.,-1.)+.5);float n=smoothstep(2e-6,4e-5,s.a)*smoothstep(.5,.44,max(k.x,k.y))*rSb.w;z=mix(z,s.rgb/max(s.a,1e-7),n);o=max(o,n);}}
 return vec4(mix(z,c,a),max(a,o));}`;
// ---------- plan du sol : chaque morceau de chaussée est repris de la photo qui l'a vu de plus près
let rt=null,qs,qc,qm,qg,solN='',sx=1e9,sz=1e9;
function sol(x,z,date){const ren=R.ren;if(!ren)return;const TA=R.touch?40:56,px=R.touch?1024:2048;x=Math.round(x/4)*4;z=Math.round(z/4)*4;
 if(!rt){rt=new T.WebGLRenderTarget(px,px,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:R.touch?2:8});U.rS0.value=rt.texture;qs=new T.Scene();qc=new T.OrthographicCamera(-.5,.5,.5,-.5,0,2);qc.position.z=1;qg=new T.PlaneGeometry(1,1,28,28);qg.setAttribute('hy',new T.BufferAttribute(new Float32Array(29*29),1));
  qm=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,uniforms:{t:{value:null},p:{value:new T.Vector4()},x:{value:new T.Vector4()},b:{value:new T.Vector4()},g:{value:1}},
   vertexShader:'attribute float hy;uniform vec4 b;varying vec3 w;void main(){w=vec3(b.x+position.x*b.z,hy,b.y-position.y*b.z);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D t;uniform vec4 p,x;uniform float g;varying vec3 w;${HC}
void main(){vec3 d=w-p.xyz;float l=length(d);d/=l;float e=asin(clamp(d.y,-1.,1.)),r=atan(d.x,-d.z)-p.w,h=rH(r+x.w);float k=smoothstep(h+.045,h+.1,e)*smoothstep(15.,10.,l)*g/(l*l*l*l);if(k<=0.)discard;gl_FragColor=vec4(rT_(t,vec2(r*.15915494+.5,.5+e*.31830989),x)*k,k);}`});qs.add(new T.Mesh(qg,qm));qs.children[0].frustumCulled=false}
 const l=[...cache].filter(([p,c])=>c.t&&Math.hypot(p.x-x,p.z-z)<TA*.5+10);const id=x+'_'+z+'_'+date+l.map(([p,c])=>p.i+'.'+c.st).join();if(id==solN)return;solN=id;
 if(sx!=x||sz!=z){const h=qg.attributes.hy,q=qg.attributes.position;for(let i=0;i<h.count;i++)h.array[i]=hAt(x+q.getX(i)*TA,z-q.getY(i)*TA)+.03;h.needsUpdate=true;sx=x;sz=z}
 const o=ren.getRenderTarget(),ac=ren.autoClear,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha(),sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.autoClear=false;ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();qm.uniforms.b.value.set(x,z,TA,0);
 l.forEach(([p,c],i)=>{const u=qm.uniforms;u.t.value=c.t;u.p.value.set(p.x,p.y,p.z,p.az);u.x.value.copy(c.x);u.g.value=p.d==date?1:.03;qm.uniformsNeedUpdate=true;rt.texture.generateMipmaps=i==l.length-1;ren.render(qs,qc)});
 ren.setRenderTarget(o);ren.autoClear=ac;ren.setClearColor(cc,ca);ren.shadowMap.autoUpdate=sh;U.rSb.value.set(x,z,TA,l.length?1:0)}
// ---------- mesure de chaque photo : exposition, sens de la voiture ; et reflets de la vraie rue sur les carrosseries
const mc=document.createElement('canvas');mc.width=64;mc.height=32;const mg=mc.getContext('2d',{willReadFrequently:true});
function mesure(im){const v=new T.Vector4(1,1,1,0);try{mg.drawImage(im,0,0,64,32);const d=mg.getImageData(0,0,64,32).data;let s=0,n=0;const l=(x,y)=>{const i=(y*64+x)*4;return(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255};for(let y=11;y<19;y++)for(let x=0;x<64;x++){const q=l(x,y);if(q<.82){s+=q;n++}}const m=n?s/n:.4,g=Math.max(.85,Math.min(2.1,.43/m*.75+.25));v.set(g,g,g,0);
 const av=(l(30,20)+l(32,20)+l(34,20))/3,ar=(l(0,20)+l(63,20)+l(2,20))/3;if(av>.6&&ar<av*.7)v.w=Math.PI}catch(e){}return v}
let ec,eg,eT=null,eP=null,eK=0,pm;function reflet(sc,p,c){const im=c.t.image;ec=ec||Object.assign(document.createElement('canvas'),{width:512,height:256});eg=eg||ec.getContext('2d');const o=((p.az/6.2831853-.25)%1+1)%1*512;eg.filter=`brightness(${Math.min(1.5,c.x.x).toFixed(2)})`;for(const k of[0,-512])eg.drawImage(im,o+k,0,512,256);eg.filter='none';const q=eg.getImageData(0,141,512,4).data;let r=0,g=0,b=0;for(let i=0;i<q.length;i+=4){r+=q[i];g+=q[i+1];b+=q[i+2]}const n=q.length/4;const gr=eg.createLinearGradient(0,140,0,160);gr.addColorStop(0,`rgba(${r/n|0},${g/n|0},${b/n|0},0)`);gr.addColorStop(1,`rgb(${r/n|0},${g/n|0},${b/n|0})`);eg.fillStyle=gr;eg.fillRect(0,140,512,116);
 const t=new T.CanvasTexture(ec);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;pm=pm||new T.PMREMGenerator(R.ren);const e=pm.fromEquirectangular(t);t.dispose();R.env0=R.env0||sc.environment;sc.environment=e.texture;eT?.dispose();eT=e}
export function eclairer(sc,dt){eK-=dt;if(R.k>.5&&princ&&princ!=eP&&eK<=0){const c=cache.get(princ);if(c?.t){eP=princ;eK=R.touch?4:1;try{reflet(sc,princ,c)}catch(e){}}}else if(R.k<.2&&eT){sc.environment=R.env0;eT.dispose();eT=eP=null}}
export function patch(m){if(m.userData.reel)return;m.userData.reel=1;const o=m.onBeforeCompile,ck=m.customProgramCacheKey.bind(m);const has=o&&o!==T.Material.prototype.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(has)o.call(m,s,r);Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vRW;\nvoid main() {').replace('#include <fog_vertex>',`#include <fog_vertex>
vec4 rw=vec4(transformed,1.);
#ifdef USE_INSTANCING
rw=instanceMatrix*rw;
#endif
vRW=(modelMatrix*rw).xyz;`);s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vRW;\n'+G+'\nvoid main() {').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(rK>.003){vec4 R=reel(vRW,step(.7,abs(normalize(cross(dFdx(vRW),dFdy(vRW))).y)));gl_FragColor.rgb=mix(gl_FragColor.rgb,R.rgb*rL,R.a*rK);}')};const k=has?ck():'std';m.customProgramCacheKey=()=>k+'|reel';m.needsUpdate=true}
export function patchCiel(m){Object.assign(m.uniforms,U);m.vertexShader=m.vertexShader.replace('void main(){','varying vec3 vRW;void main(){vRW=(modelMatrix*vec4(position,1.)).xyz;');m.fragmentShader=m.fragmentShader.replace('void main(){','varying vec3 vRW;\n'+G+'\nvoid main(){').replace(/\}\s*$/,'if(rK>.003){vec4 R=reel(vRW,0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,R.rgb*rL,R.a*rK);}\n}');m.needsUpdate=true}
export function habiller(){const s=new Set();W.group.traverse(o=>{for(const m of[].concat(o.material||[]))if(!m.isMeshBasicMaterial&&!m.isSpriteMaterial&&!m.userData.nr)s.add(m)});s.forEach(patch)}

const R={on:true,ok:0,ko:0,k:0,n:0,cur:null};export{R};const grid=new Map(),L=[],cache=new Map(),slots=[...Array(N)].map(()=>({p:null,f:0,t:0}));let act=0,still=0,princ=null;
const hyp=(id)=>id.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');
export async function charger(M,touch,test){R.touch=touch;const add=(x,z,az,u,big,d)=>{const p={x,z,y:0,az:az*Math.PI/180,u,big,d,i:L.length};p.y=hAt(x,z)+2.32;L.push(p);const k=Math.floor(x/20)*999+Math.floor(z/20);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])};
 M.pn.forEach(([n,x,y,az,d],i)=>add(x,-y,az,`img/p${i}.webp`,null,d));if(test){for(const q of test)add(...q);return}
 try{const J=await(await fetch('vues.json')).json();for(const[id,x,y,az,d]of J.p){const b='https://panoramax.ign.fr/api/pictures/'+hyp(id);add(x/10,-y/10,az/10,b+'/sd.jpg',b+'/hd.jpg',J.d[d])}}catch(e){}}
const lies=async(p,big)=>{act++;const c=cache.get(p)||{};cache.set(p,c);c.st=big?3:1;try{let im;const u=big?p.big:p.u;if(/^http/.test(u)){im=new Image();im.crossOrigin='anonymous';im.src=u;await im.decode()}else im=await image(u);c.x=c.x||mesure(im);const mw=Math.min(R.touch?4096:5760,R.mt||4096);let bm=0;if(big&&im.width>1){try{const q=await createImageBitmap(im,{resizeWidth:Math.min(mw,im.width),resizeHeight:Math.min(mw,im.width)/2,resizeQuality:'high',imageOrientation:'flipY'});im=q;bm=1}catch(e){if(im.width>mw)throw e}}const t=new T.Texture(im);if(bm)t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;const old=c.t;c.t=t;for(let i=0;i<N;i++)if(slots[i].p==p)U['rT'+i].value=t;old?.dispose();c.st=big?4:2;if(/^http/.test(u))R.ok++}catch(e){if(/^http/.test(big?p.big:p.u))R.ko++;c.st=big?2:-1}act--};
const pres=(x,z,r)=>{const o=[],a=Math.floor(x/20),b=Math.floor(z/20),q=Math.ceil(r/20);for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(const p of grid.get((a+i)*999+b+j)||[]){const d=Math.hypot(p.x-x,p.z-z);if(d<r)o.push([d,p])}return o.sort((a,b)=>a[0]-b[0])};
let tk=0;export function suivre(dt,cam,P,nuit,off){U.rC.value.copy(cam.position);const v=P.car?P.car.v:P.sp,a=P.car?P.car.a:P.a;const cx=cam.position.x*.6+P.x*.4,cz=cam.position.z*.6+P.z*.4;let best=1e9;
 if((tk-=dt)<=0&&R.on&&!off){tk=.12;const ax=cx+Math.sin(a)*v*.35,az=cz+Math.cos(a)*v*.35;const A=pres(ax,az,46);
  // choix : les plus proches, espacées, déjà chargées
  const ch=[];const dm=princ&&princ.d;for(const[d,p]of A.map(([d,p])=>[d+(dm&&p.d!=dm?2.5:0),p]).sort((a,b)=>a[0]-b[0])){const c=cache.get(p);if(!c||c.st<2||!c.t)continue;if(ch.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<3.2))continue;ch.push(p);if(ch.length>=(R.touch?3:4))break}
  if(ch.length){const D=p=>Math.hypot(p.x-ax,p.z-az)+(dm&&p.d!=dm?2.5:0);if(!princ||!ch.includes(princ)||D(ch[0])<D(princ)-1.1)princ=ch[0]}for(const s of slots)s.but=s.p&&ch.includes(s.p)?1:0;for(const p of ch)if(!slots.some(s=>s.p==p)){const s=slots.filter(s=>!s.but).sort((a,b)=>a.f-b.f)[0];if(!s||s.f>.25)continue;s.p=p;s.f=0;s.g=0;s.but=1;const i=slots.indexOf(s);U['rT'+i].value=cache.get(p).t;U.rX.value[i].copy(cache.get(p).x);U.rP.value[i].set(p.x,p.y,p.z,p.az)}
  // chargement : autour, puis devant
  if(R.ko<6||R.ok){const F=[...A.slice(0,R.touch?5:8)];if(Math.abs(v)>4)for(const s of[1,2])F.push(...pres(cx+Math.sin(a)*v*s,cz+Math.cos(a)*v*s,10).slice(0,1));for(const[,p]of F)if(act<(R.touch?3:5)&&!cache.get(p))lies(p)}else for(const[,p]of A)if(!/^http/.test(p.u)&&act<3&&!cache.get(p))lies(p);
  // netteté maximale à l'arrêt
  still=Math.abs(v)<2.6?still+.12:0;const p0=A[0]?.[1],c0=p0&&cache.get(p0);const hd=[...cache].filter(([,c])=>c.st>=3).length;if(c0?.st==2&&p0.big&&act<2&&(R.touch?still>.8:Math.abs(v)<7))lies(p0,1);else if(!R.touch&&still>1&&act<1){const n=A.slice(1,4).find(([,p])=>p.big&&cache.get(p)?.st==2);if(n&&hd<5)lies(n[1],1)}
  if(hd>(R.touch?1:5)){const o=[...cache].filter(([p,c])=>c.st==4&&!slots.some(s=>s.p==p)).sort((a,b)=>Math.hypot(b[0].x-cx,b[0].z-cz)-Math.hypot(a[0].x-cx,a[0].z-cz))[0];if(o){o[1].t.dispose();cache.delete(o[0])}}
  if(princ)sol(cx,cz,princ.d);
  const lim=R.touch?9:18;if(cache.size>lim){const o=[...cache].filter(([p,c])=>c.t&&!slots.some(s=>s.p==p)).sort((a,b)=>Math.hypot(b[0].x-cx,b[0].z-cz)-Math.hypot(a[0].x-cx,a[0].z-cz));for(const[p,c]of o.slice(0,cache.size-lim)){c.t.dispose();cache.delete(p)}}}
 let tot=0;const kf=Math.min(1,dt*(5+Math.abs(v)*.7));for(const s of slots)if(s.p){const m=s.p==princ&&s.but?1:0;s.f+=(m-s.f)*kf;s.g=(s.g||0)+((s.but&&(!princ||s.p.d==princ.d)?1:0)-(s.g||0))*Math.min(1,dt*4);tot+=s.f;if(!s.but&&s.g<.03&&s.f<.03){s.p=null;s.f=s.g=0}}
 slots.forEach((s,i)=>{U.rF.value[i]=s.p&&tot>0?s.f/tot:0;U.rG.value[i]=s.p?s.g:0});if(princ){best=Math.hypot(princ.x-cx,princ.z-cz);R.cur=princ}
 const cible=R.on&&!off&&best<24?Math.min(1,(24-best)/9)*(nuit>.55?0:1-nuit*.5):0;U.rK.value+=(cible-U.rK.value)*Math.min(1,dt*2.5);R.k=U.rK.value;U.rL.value.setRGB(1,1-.28*nuit,1-.5*nuit);if(R.k<.05)R.cur=null}
