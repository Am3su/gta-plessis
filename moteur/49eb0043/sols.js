// Sols : terre, gravier, enrobé, trottoirs ; fissures, reprises, regards en fonte, flaques, traces de pneus et de pas ; gazon en brins calculé par la carte graphique
import * as T from 'three';
import {Mate,PETIT,VENT_GLSL} from './rendu.js';
import {W,U,HX,HY,Z0} from './monde.js';
import {tx,reel} from './matieres.js';
const RE=!PETIT;

// ---------- mémoire du sol : ce qui a été écrasé (rouge) et la gomme laissée sur l'enrobé (vert), dans un carré qui suit le joueur
const N=PETIT?1024:2048,RES=.0625,COT=N*RES;
export const TR={t:null,d:null,u:{tTr:{value:null},uTr:{value:new T.Vector4(1/COT,0,0,COT*.5)}},R:[],cx:1e9,cz:1e9,
 init(){this.d=new Uint8Array(N*N*2);const t=this.t=new T.DataTexture(this.d,N,N,T.RGFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;this.u.tTr.value=t},
 rect(x,z,w,h){const l=this.R[this.R.length-1];if(l&&this.R.length>10){const a=Math.min(l[0],x),b=Math.min(l[1],z);l[2]=Math.max(l[0]+l[2],x+w)-a;l[3]=Math.max(l[1]+l[3],z+h)-b;l[0]=a;l[1]=b}else this.R.push([x,z,w,h])},
 // trait de largeur w entre deux points : p = écrasement, g = gomme
 ligne(x0,z0,x1,z1,w,p,g){if(!this.d)return;const r=w/2,a0=Math.floor((Math.min(x0,x1)-r)/RES)-1,a1=Math.ceil((Math.max(x0,x1)+r)/RES)+1,b0=Math.floor((Math.min(z0,z1)-r)/RES)-1,b1=Math.ceil((Math.max(z0,z1)+r)/RES)+1;if(a1-a0>120||b1-b0>120)return;const dx=x1-x0,dz=z1-z0,q=dx*dx+dz*dz||1e-9,D=this.d,M=N-1;for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const X=(i+.5)*RES-x0,Z=(j+.5)*RES-z0,t=Math.max(0,Math.min(1,(X*dx+Z*dz)/q)),d=Math.hypot(X-dx*t,Z-dz*t),c=Math.max(0,Math.min(1,(r-d)/RES+.5));if(c<=0)continue;const k=((j&M)*N+(i&M))*2;D[k]=Math.max(D[k],c*p*255);D[k+1]=Math.max(D[k+1],c*g*255)}this.rect(a0,b0,a1-a0+1,b1-b0+1)},
 // le carré suit le joueur : les bandes qui entrent sont remises à neuf
 suit(x,z){const c=64,X=Math.round(x/RES/c)*c,Z=Math.round(z/RES/c)*c;if(X==this.cx&&Z==this.cz)return;const D=this.d,M=N-1,H=N/2;if(Math.abs(X-this.cx)>=N||Math.abs(Z-this.cz)>=N||this.cx>1e8){D.fill(0);this.tout=1}else{const raz=(a,b,w,h)=>{for(let j=b;j<b+h;j++)for(let i=a;i<a+w;i++){const k=((j&M)*N+(i&M))*2;D[k]=D[k+1]=0}this.rect(a,b,w,h)};const dx=X-this.cx,dz=Z-this.cz;if(dx)raz(dx>0?this.cx+H:X-H,Z-H,Math.abs(dx),N);if(dz)raz(X-H,dz>0?this.cz+H:Z-H,N,Math.abs(dz))}this.cx=X;this.cz=Z;this.u.uTr.value.set(1/COT,X*RES,Z*RES,COT*.5)},
 envoie(ren){if(!this.t||!this.R.length&&!this.tout)return;const w=ren.properties.get(this.t).__webglTexture;if(this.tout||!w){this.t.needsUpdate=true;this.tout=0;this.R.length=0;return}const g=ren.getContext(),M=N-1;ren.state.activeTexture(g.TEXTURE0);ren.state.bindTexture(g.TEXTURE_2D,w);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_ROW_LENGTH,N);for(const[a,b,L,H]of this.R)for(let y=b;y<b+H;){const v=y&M,h=Math.min(H-(y-b),N-v);for(let x=a;x<a+L;){const u=x&M,l=Math.min(L-(x-a),N-u);g.pixelStorei(g.UNPACK_SKIP_PIXELS,u);g.pixelStorei(g.UNPACK_SKIP_ROWS,v);g.texSubImage2D(g.TEXTURE_2D,0,u,v,l,h,g.RG,g.UNSIGNED_BYTE,this.d);x+=l}y+=h}g.pixelStorei(g.UNPACK_ROW_LENGTH,0);g.pixelStorei(g.UNPACK_SKIP_PIXELS,0);g.pixelStorei(g.UNPACK_SKIP_ROWS,0);g.pixelStorei(g.UNPACK_ALIGNMENT,4);this.R.length=0}};
// ---------- fonctions partagées
const LIB=`
float sgH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 sgH2(vec2 p){float n=sgH(p);return vec2(n,sgH(p+n+7.3));}
uniform sampler2D tTr;uniform vec4 uTr;
vec2 sgTr(vec2 p){vec2 d=abs(p-uTr.yz);float k=1.-smoothstep(uTr.w*.8,uTr.w*.96,max(d.x,d.y));return k>0.?texture2D(tTr,p*uTr.x).rg*k:vec2(0.);}
// distance à la plus proche arête d'un pavage irrégulier : fissures
float sgFis(vec2 p){vec2 n=floor(p),f=fract(p),mr;float md=8.;vec2 mg;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=sgH2(n+g),r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=mg+vec2(float(i),float(j)),o=sgH2(n+g),r=g+o-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
float sgHt=0.,sgRo=-1.,sgPx=0.,sgMe=0.;vec2 sgOn=vec2(0.),sgNm=vec2(0.);
${RE?`precision highp sampler2DArray;uniform sampler2DArray tRe,tRn;
// grain relevé sur place : visible de près, deux orientations mêlées pour ne jamais se répéter
vec3 sgReel(vec2 p,float l,float f,float g,float n){float k=1.-smoothstep(.0014,.0085,sgPx);if(k<=0.)return vec3(1.);mat2 r=mat2(.7986,-.6018,.6018,.7986);vec2 q=r*p*f*.94+.37;vec2 dx=dFdx(p*f),dy=dFdy(p*f);float m=smoothstep(.46,.54,n);vec3 a=textureGrad(tRe,vec3(p*f,l),dx,dy).rgb,b=textureGrad(tRe,vec3(q,l),dx,dy).rgb;vec2 u=textureGrad(tRn,vec3(p*f,l),dx,dy).xy*2.-1.,v=(textureGrad(tRn,vec3(q,l),dx,dy).xy*2.-1.)*r;sgNm+=mix(u,v,m)*k*g;return mix(vec3(1.),mix(a,b,m)*2.,k*.92);}
`:'vec3 sgReel(vec2 p,float l,float f,float g,float n){return vec3(1.);}'}
`;
// eau : film sur tout le sol, flaques dans les creux, ronds des gouttes
const EAU=(creux,poreux)=>`{float hu=zgE.x;if(hu>.005){float cr=${creux};float fl=smoothstep(.50,.60,cr)*smoothstep(.15,.7,hu);diffuseColor.rgb*=mix(1.,${poreux},hu*(1.-fl*.35));zEau=clamp(hu*.42+fl*.58,0.,1.)*smoothstep(.0,.35,normalize(vNormal).y+1.);sgRo=mix(mix(.9,.34,hu),.035,fl);sgHt*=1.-fl*.96;
 if(zgE.z>.02&&sgPx<.02){vec2 g=vec2(0.);for(int k=0;k<2;k++){float f=5.5+float(k)*3.;vec2 q=vS*f+float(k)*3.7,c=floor(q);float h=sgH(c+float(k)*17.),t=fract(zgE.y*(.9+.4*h)+h*7.);vec2 o=q-c-.5-(sgH2(c)-.5)*.5;float d=length(o)*2.;float w=sin((d-t)*32.)*smoothstep(.10,.0,abs(d-t))*(1.-t);g+=o/(d+.01)*w;}sgOn=g*zgE.z*mix(.10,.34,fl);}}}`;
const FIN=s=>{s.fragmentShader=s.fragmentShader.replace('void main() {',`vec3 sgRel(vec3 N,float h){vec3 P=-vViewPosition,sx=dFdx(P),sy=dFdy(P);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(abs(d)*N-g);}
void main() {`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(sgRo>=0.)roughnessFactor=sgRo;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=max(metalnessFactor,sgMe);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=1.-smoothstep(.006,.030,sgPx);if(k>0.)normal=normalize(mix(normal,sgRel(normal,sgHt),k));if(zEau>0.)normal=normalize(mix(normal,normalize(vNormal),zEau*.8)+(viewMatrix*vec4(sgOn.x,0.,sgOn.y,0.)).xyz);if(sgNm!=vec2(0.))normal=normalize(normal+(viewMatrix*vec4(sgNm.x,0.,sgNm.y,0.)).xyz*(1.-zEau*.85));}`)};
// ---------- couleur de l'herbe, commune au sol et aux brins
const HERBE=`
vec3 sgHerbe(vec2 p,vec3 h1,vec3 h2,vec3 h3,float q,float n2,float n3){vec3 he=mix(h1*1.5,h1*h2*17.,.45);he=mix(he,h3*2.1,smoothstep(.50,.74,n2*.62+n3*.38+(1.-q)*.12)*.72);he*=.78+.5*n2;return mix(vec3(dot(he,vec3(.3,.6,.1))),he,.90)*vec3(.62,.74,.50);}
float sgVert(vec3 q,float n1,float n3){return smoothstep(.27,.46,max(q.r,smoothstep(.40,.66,q.b)*.50)+(n1-.5)*.5+(n3-.5)*.34);}`;
export function matSol(plan,petit,tBruit){plan.colorSpace=T.NoColorSpace;plan.wrapS=plan.wrapT=T.ClampToEdgeWrapping;TR.init();
 const u=W.uSol={tS:{value:plan},tG:{value:tBruit()},tH:{value:tx('herbe',1,petit?4:8)},tH2:{value:tx('herbe2',1,4)},tV:{value:tx('gravier',1,8)},tB:{value:tx('bitume',1,8)},...TR.u,...(RE?reel(petit):{})};
 const m=new Mate({color:0xffffff,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=position.xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tS,tH,tH2,tG,tV,tB;varying vec2 vS;'+LIB+HERBE).replace('#include <color_fragment>',`
{sgPx=max(length(dFdx(vS)),length(dFdy(vS)));vec3 q=texture2D(tS,vec2((vS.x+${HX}.)/${2*HX}.,(${HY}.-vS.y)/${2*HY}.)).rgb;float n1=texture2D(tG,vS*.031).r,n2=texture2D(tG,vS*.0057+.3).r,n3=texture2D(tG,vS*.23).r;
vec3 h1=texture2D(tH,vS*.42).rgb,h2=texture2D(tH,vS.yx*.093+.37).rgb,h3=texture2D(tH2,vS*.31).rgb;float v=sgVert(q,n1,n3);vec3 he=sgHerbe(vS,h1,h2,h3,q.r,n2,n3);
// allées : mélange de gravillons, de sable tassé et d'enrobé usé ; cailloux en relief
mat2 ro=mat2(.829,-.559,.559,.829);vec3 g1=texture2D(tV,vS*.55).rgb,g2=texture2D(tV,ro*vS*.37+.21).rgb;float mg=smoothstep(.42,.58,texture2D(tG,vS*.11+.6).r);vec3 gr=mix(g1,g2,mg),bi=texture2D(tB,vS*.31).rgb;float mb=smoothstep(.35,.8,q.b+(n1-.5)*.2);vec3 mi=mix(bi*1.30*sgReel(vS,0.,1.55,.75,n1),gr*.66,mb)*(.76+.46*n1);
float lm=dot(mi,vec3(.3,.6,.1));sgHt=mix(lm*.010,lm*.030,mb);
// terre nue au bord de l'herbe et sous les passages répétés
vec3 te=vec3(.105,.078,.052)*(.55+1.1*dot(gr,vec3(.33))*2.)*(.8+.4*n3);vec2 tr=sgTr(vS);float bo=smoothstep(.0,.45,v)*(1.-smoothstep(.45,1.,v));mi=mix(mi,te,bo*.55);
he*=1.-${petit?'.10':'.30'}*(1.-smoothstep(7.,26.,length(vViewPosition)));
vec3 ec=mix(he*.62,te*.80,smoothstep(.35,.85,tr.r+(n3-.5)*.5));he=mix(he,ec,smoothstep(.10,.55,tr.r));mi=mix(mi,mi*.70,tr.r*.8);mi=mix(mi,vec3(.018),tr.g*.5);
float hh=dot(h1,vec3(.3,.6,.1));sgHt=mix(sgHt,hh*.05-tr.r*.018,v)-tr.r*.010*(1.-v);
diffuseColor.rgb=mix(mi,he,v)*(1.-.42*q.g);sgRo=mix(.92-.10*lm,.86,v);
${EAU('n1*.55+n3*.25+(1.-v)*.12+tr.r*.35+(.5-n2)*.35','.62')}}`);FIN(s)};m.customProgramCacheKey=()=>'sol7';return m}
// ---------- chaussée, reprises, trottoirs ; kind : 0 bas-côté, 1 chaussée, 2 marquage, 3 trottoir enrobé, 4 dalles
export function matRue(tBruit){return(o,kind,bord)=>{const m=new Mate(o),L=kind==1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,TR.u,RE&&kind!=2?reel(PETIT):{});s.uniforms.tG={value:tBruit()};s.uniforms.uH=U.hor;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vS;'+(L?'attribute vec2 la;varying vec2 vL;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvS=position.xz;'+(L?'vL=la;':''));s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tG;uniform vec3 uH;varying vec2 vS;'+(L?'varying vec2 vL;':'')+LIB).replace('#include <color_fragment>',`
#ifdef USE_COLOR
diffuseColor.rgb*=vColor*1.12;
#endif
{sgPx=max(length(dFdx(vS)),length(dFdy(vS)));float n1=texture2D(tG,vS*.043).r,n2=texture2D(tG,vS*.0091+.4).r,n3=texture2D(tG,vS*.31).r,n4=texture2D(tG,vS*1.7).r;vec2 tr=sgTr(vS);
`+(kind==2?`diffuseColor.a*=smoothstep(.27,.47,n3*.6+n1*.55);diffuseColor.rgb*=.80+.22*n1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03),max(tr.g*.7,tr.r*.3));sgRo=.72;float cr0=0.;${EAU('n1*.5','.72')}`:
L?`float x=(vL.x-.5)*vL.y,b=vL.y*.5-abs(x),e=abs(abs(x)-.24*vL.y),lo=vMapUv.y*3.;
mat2 ro=mat2(.829,-.559,.559,.829);vec3 t2=texture2D(map,ro*vS*.29+.13).rgb;vec3 c=mix(diffuseColor.rgb,t2,smoothstep(.40,.60,texture2D(tG,vS*.083+.2).r))*1.12;float ag=dot(c,vec3(.3,.6,.1));vec3 re=sgReel(vS,0.,1.55,.85,texture2D(tG,vS*.37+.6).r);c*=re;t2*=re;
c*=.80+.42*n2;c*=1.-.13*exp(-pow((e-.74)/.27,2.))*step(3.5,vL.y);c*=1.-.09*exp(-pow(e/.22,2.));float ht=ag*.012;float rg=.90-.25*ag;
// reprises d'enrobé : rectangles sciés, joint de bitume ; tranchées de réseau en long
{float i=floor(lo/8.5);vec2 h=sgH2(vec2(i,floor(vL.y*7.)));if(h.x>.52&&vL.y>3.){vec2 hs=vec2(.45+.75*h.y,.7+1.6*fract(h.x*13.)),p=vec2(x-(h.y-.5)*(vL.y-2.2),lo-(i+.5)*8.5-(fract(h.y*17.)-.5)*3.);p.x+=(n3-.5)*.02;float d=max(abs(p.x)-hs.x*.5,abs(p.y)-hs.y*.5);float in_=smoothstep(sgPx,-sgPx,d),w=.016;c=mix(c,(t2*.62+vec3(.006))*(.85+.3*n1),in_);ht=mix(ht,ag*.006-.002,in_);float j=smoothstep(w+sgPx,w*.4,abs(d))*min(1.,w*2./max(sgPx,1e-4));c=mix(c,vec3(.016,.016,.017),j*.85);rg=mix(rg,.42,j);}
 float k=floor(lo/52.);float g=sgH(vec2(k,floor(vL.y*11.)+3.));if(g>.62&&vL.y>4.){float x0=(fract(g*31.)-.5)*(vL.y-1.8),d=max(abs(x-x0)-.30,abs(lo-(k+.5)*52.)-17.);float in_=smoothstep(sgPx,-sgPx,d);c=mix(c,t2*.72*(.85+.3*n1),in_*.9);float j=smoothstep(.013+sgPx,.004,abs(d))*min(1.,.03/max(sgPx,1e-4));c=mix(c,vec3(.017),j*.8);}}
// fissures : faïençage dans les bandes de roulement, longues lézardes, certaines pontées au bitume
{vec2 p=vS+vec2(n3-.5,n4-.5)*.16;float a=smoothstep(.60,.74,n1*.5+n2*.5+.10*exp(-pow((e-.6)/.5,2.)));if(a>0.&&sgPx<.05){vec2 pf=p*2.3+(vec2(texture2D(tG,vS*.9).r,texture2D(tG,vS*.9+.37).r)-.5)*.55;float f=sgFis(pf)/2.3;float w=.0022+.0030*n4;c*=1.-.50*a*smoothstep(.30,.62,n3*.6+n4*.4)*smoothstep(w+sgPx,w*.3,f)*min(1.,w*2.4/max(sgPx,1e-4));ht-=.004*a*smoothstep(.007,.0,f);}
 float a2=smoothstep(.44,.54,n2);if(sgPx<.12){float f=sgFis(vS*.21+vec2(n1,n2)*.55+n3*.03)/.21,w=.006;float po=step(.55,sgH(floor(vS*.07)));float W_=mix(w,.045,po),cv=smoothstep(W_+sgPx,W_*.6,f)*min(1.,W_*2./max(sgPx,1e-4))*a2;c=mix(c,vec3(.018),cv*mix(.75,.82,po));rg=mix(rg,.62,cv*po);ht-=.005*(1.-po)*smoothstep(.012,.0,f)*a2;}}
// taches d'huile, salissures du caniveau
{vec2 g=floor(vS/2.7),h=sgH2(g),p=(vS-(g+.25+.5*h)*2.7);float r=.08+.24*h.y,d=length(p+(n3-.5)*.12);c*=1.-.40*step(.72,h.x)*smoothstep(r,r*.35,d)*step(b,2.3);}
c=mix(c*.55+vec3(.013,.011,.008),c,smoothstep(.0,.55,b+(n3-.5)*.34));
// regards en fonte et grilles d'avaloir
{float k=floor(lo/27.),h=sgH(vec2(k,floor(vL.y*5.)+9.));if(h>.35&&vL.y>4.){vec2 p=vec2(x-(step(.5,fract(h*9.))*2.-1.)*vL.y*.13,lo-(k+.5)*27.-(fract(h*23.)-.5)*9.);float r=length(p);if(r<.52){float ri=smoothstep(.47+sgPx,.47,r);c=mix(c,vec3(.150,.146,.138)*(.75+.5*n4),ri*.85);ht=mix(ht,.004+n4*.002,ri);float fo=smoothstep(.355+sgPx,.355,r);vec2 q=p*mat2(.707,.707,-.707,.707)*17.;float cq=smoothstep(.18,.34,abs(fract(q.x)-.5))*smoothstep(.18,.34,abs(fract(q.y)-.5));float an=smoothstep(.012,.0,abs(r-.285)-.006)+smoothstep(.010,.0,abs(r-.36)-.004);float zf=mix(cq,0.,smoothstep(.02,.05,sgPx));c=mix(c,vec3(.090,.084,.078)*(.70+.55*zf)*(1.-.6*clamp(an,0.,1.))*(.8+.4*n3),fo);ht=mix(ht,zf*.004-an*.004,fo);rg=mix(rg,.46,fo);sgMe=fo*.75;}}
 float k2=floor(lo/36.),h2=sgH(vec2(k2,floor(vL.y*3.)+21.));if(h2>.30&&b<.62&&(x>0.)==(fract(h2*7.)>.5)){vec2 p=vec2(b-.30,lo-(k2+.5)*36.);float d=max(abs(p.x)-.21,abs(p.y)-.33);if(d<.05){float in_=smoothstep(sgPx,-sgPx,d);float ba=smoothstep(.30,.42,abs(fract(p.y*15.)-.5));ba=mix(ba,.45,smoothstep(.015,.05,sgPx));float ca=smoothstep(.02,.012,abs(d+.02));c=mix(c,mix(vec3(.004),vec3(.085,.080,.074),max(ba,ca)),in_);ht=mix(ht,max(ba,ca)*.012,in_);rg=mix(rg,.5,in_);sgMe=max(sgMe,in_*max(ba,ca)*.7);}}}
c=mix(c,vec3(.075,.056,.036)*(.7+.6*n4),tr.r*.62*(.55+.45*n3));c=mix(c,vec3(.012,.012,.013),tr.g*.80*(.70+.30*n4));sgHt=ht;sgRo=rg-.12*tr.g;diffuseColor.rgb=c;
${EAU('n1*.42+n2*.22+.20*exp(-pow((e-.74)/.30,2.))+.34*smoothstep(.55,.0,b)+(n3-.5)*.10+.06','.50')}`:
`diffuseColor.rgb*=(.78+.44*n1)*(.86+.28*n2);${kind==3?'diffuseColor.rgb*=sgReel(vS,0.,1.9,.7,n4);':kind==0&&!bord?'{vec3 r=sgReel(vS,1.,1.7,.8,n4);diffuseColor.rgb*=mix(vec3(dot(r,vec3(.33))),r,.6);}':''}float ag=dot(diffuseColor.rgb,vec3(.3,.6,.1));float rg=.88;sgHt=ag*.010;
`+(kind==3?`{vec2 p=vS+vec2(n3-.5,n4-.5)*.12;float a=smoothstep(.50,.62,n1*.6+n2*.4);if(sgPx<.05){float f=sgFis(p*.9)/.9,w=.004;diffuseColor.rgb*=1.-.70*a*smoothstep(w+sgPx,w*.3,f)*min(1.,w*2.4/max(sgPx,1e-4));}}`:'')+
(kind>=3?`{vec2 g=floor(vS/.62),h=sgH2(g),p=vS-(g+.2+.6*h)*.62;float r=.011+.014*fract(h.x*19.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.043,.042),.72*step(.60,h.y)*smoothstep(r+sgPx,r*.6,length(p*vec2(1.,1.25)))*min(1.,r*1.6/max(sgPx,1e-4)));vec2 g2=floor(vS/3.1),h2=sgH2(g2+5.),p2=vS-(g2+.2+.6*h2)*3.1;diffuseColor.rgb*=1.-.26*step(.55,h2.x)*smoothstep(.55,.05,length(p2+(n3-.5)*.5));}`:'')+
`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.080,.060,.040),tr.r*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014),tr.g*.65);sgRo=rg;
${EAU('n1*.45+n2*.25+n3*.16+.05','.60')}`)+`}`).replace('#include <opaque_fragment>',(kind==2?'':`{vec3 vv=normalize(vViewPosition);outgoingLight+=mix(uH,vec3(dot(uH,vec3(.33)))*vec3(1.04,1.,.95),.75)*.26*(1.-zEau)*pow(1.-clamp(dot(vv,normalize(vNormal)),0.,1.),6.);}`)+`\n#include <opaque_fragment>`);FIN(s)};m.customProgramCacheKey=()=>'chau5_'+kind+(bord?'b':'');return m}}
// ---------- gazon : dalles de brins répétées autour de la caméra ; hauteur du terrain, végétation, vent, traces et teinte sont lus dans des images
const f1=v=>`(${(+v).toFixed(5)})`;
export function gazon(M,G,petit,OVALE){const w=2*HX,h=2*HY,V=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)V[j*w+i]=W.vert(i-HX+.5,j-HY+.5);const tE=new T.DataTexture(V,w,h,T.RedFormat,T.UnsignedByteType);tE.magFilter=T.LinearFilter;tE.minFilter=T.LinearFilter;tE.needsUpdate=true;const al=new Float32Array(321*257);const z0=50-Z0;for(let i=0;i<al.length;i++)al[i]=M.T[i]/100+z0;const tA=new T.DataTexture(al,321,257,T.RedFormat,T.FloatType);tA.needsUpdate=true;
 const rd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 // [rayon début, rayon fin, côté de dalle, brins/m², rangs, largeur, hauteur]
 const LV=petit?[[0,4.6,1.5,430,1,1.5,1],[4.0,13,3,85,1,3.4,1.05]]:[[0,7.5,1.5,1250,2,1,1],[6.4,20,2.5,270,1,2.4,1.03],[18,46,5,46,1,6,1.12]];
 const O=[];LV.forEach(([r0,r1,c,de,ra,la,ha],k)=>{const n=Math.round(c*c*de),p=[],b=[],ix=[];for(let i=0;i<n;i++){const o=p.length/3,x=rd(i+k*.31),z=rd(i*1.7+.4+k),a=rd(i*2.3+.8),t=rd(i*3.1+.15);for(let q=0;q<ra;q++)for(const s of[-1,1]){p.push(s*(1-q/ra*.35),q/ra*.62,t);b.push(x,z,a)}p.push(0,1,t);b.push(x,z,a);for(let q=0;q<ra-1;q++){const u=o+q*2;ix.push(u,u+1,u+2,u+1,u+3,u+2)}const u=o+(ra-1)*2;ix.push(u,u+1,o+ra*2)}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aB',new T.Float32BufferAttribute(b,3));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.length).fill(0).map((v,i)=>i%3==1?1:0),3));g.setIndex(ix);const cap=Math.ceil((2*r1/c+2)**2),aT=new T.InstancedBufferAttribute(new Float32Array(cap*2),2);aT.setUsage(T.DynamicDrawUsage);g.setAttribute('aT',aT);g.instanceCount=0;
  const m=new Mate({color:0xffffff,side:T.DoubleSide,...(petit?{}:{roughness:.62})});m.onBeforeCompile=s=>{Object.assign(s.uniforms,W.uSol,{tE:{value:tE},tA:{value:tA},uT:U.temps,uV:U.vent,uO:G.uO=G.uO||{value:new T.Vector3()},uS:U.sol,uSc:U.sc});
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 aB;attribute vec2 aT;uniform sampler2D tE,tS,tG,tH,tH2,tTr;uniform highp sampler2D tA;uniform vec4 uTr;uniform float uT,uV;uniform vec3 uO;varying vec3 vC;varying vec2 vG;${VENT_GLSL}${HERBE}
float altS(vec2 p){vec2 u=clamp(vec2((p.x+${HX}.)/8.,(-p.y+${HY}.)/8.),vec2(0.),vec2(319.999,255.999));ivec2 i=ivec2(u);vec2 f=u-vec2(i);float a=texelFetch(tA,i,0).r,b=texelFetch(tA,i+ivec2(1,0),0).r,c=texelFetch(tA,i+ivec2(0,1),0).r,d=texelFetch(tA,i+ivec2(1,1),0).r;return f.x>=f.y?a+f.x*(b-a)+f.y*(d-b):a+f.y*(c-a)+f.x*(d-c);}
float gh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3((aB.x-.5)*.55,1.,(aB.y-.5)*.55));').replace('#include <begin_vertex>',`
float hq=floor(gh(aT*.37)*4.);vec2 l0=aB.xy-.5;l0=hq<1.?l0:hq<2.?vec2(-l0.y,l0.x):hq<3.?-l0:vec2(l0.y,-l0.x);vec2 wp=aT+(l0+.5)*${c.toFixed(2)};float rn=position.z,di=distance(wp,uO.xz);
float ve=texture2D(tE,vec2((wp.x+${HX}.)/${w}.,(wp.y+${HY}.)/${h}.)).r;float n1=texture2D(tG,wp*.031).r,n2=texture2D(tG,wp*.0057+.3).r,n3=texture2D(tG,wp*.23).r;float m_=smoothstep(.36,.62,ve+(n3-.5)*.30+(n1-.5)*.12);
vec2 oq=vec2(wp.x-${f1(OVALE[0])},-wp.y-${f1(OVALE[1])});oq=vec2((oq.x*${f1(OVALE[2])}+oq.y*${f1(OVALE[3])})/${f1(OVALE[4])},(-oq.x*${f1(OVALE[3])}+oq.y*${f1(OVALE[2])})/${f1(OVALE[5])});float ov=dot(oq,oq)<.97?.05:0.;
float k=step(rn*.92+.04,m_)*smoothstep(${r1.toFixed(1)},${(r1*.84).toFixed(1)},di+rn*${(r1*.1).toFixed(2)})${r0?`*smoothstep(${r0.toFixed(1)},${(r0*1.14).toFixed(2)},di+rn*.5)`:''};
vec2 tr=k>0.?texture2D(tTr,wp*uTr.x).rg:vec2(0.);{vec2 d=abs(wp-uTr.yz);tr*=1.-smoothstep(uTr.w*.8,uTr.w*.96,max(d.x,d.y));}
float a=aB.z*6.2832,H=(.040+.050*rn*rn+.020*aB.x)*(.62+.95*n2+.55*smoothstep(.62,.78,n1))*${ha.toFixed(2)};H*=mix(.72,1.,m_)*(1.-.80*tr.r);float t=position.y;
vec3 cam=cameraPosition-vec3(wp.x,cameraPosition.y,wp.y);vec2 cr=normalize(vec2(cam.z,-cam.x)+1e-4),bd=vec2(cos(a),sin(a));bd=normalize(mix(bd*sign(dot(bd,cr)+1e-4),cr,${k?'.75':'.45'}));
vec2 le=vec2(sin(a*3.1),cos(a*2.3))*(.018+.040*aB.y)*(1.+3.*tr.r);float rf=rafale(wp,uT)*uV;le+=(vec2(.86,.51)*(.010+.050*rf)+vec2(sin(uT*2.6+wp.x*1.9+wp.y*.7+rn*3.),cos(uT*2.1+wp.y*1.8))*(.004+.012*rf))*(1.-tr.r);
float la=.0021*(.75+.6*aB.x)*${la.toFixed(1)}*(1.+${k?'0.':'max(0.,di-3.)*.10'});
vec3 transformed=vec3(wp.x+bd.x*position.x*la+le.x*t*t,altS(wp)+ov+.004+H*t*(1.-.25*tr.r),wp.y+bd.y*position.x*la+le.y*t*t);if(k<=0.)transformed=vec3(wp.x,-900.,wp.y);
vec3 q=texture2D(tS,vec2((wp.x+${HX}.)/${2*HX}.,(${HY}.-wp.y)/${2*HY}.)).rgb;vec3 h1=textureLod(tH,wp*.42,6.).rgb,h2=textureLod(tH,wp.yx*.093+.37,3.).rgb,h3=textureLod(tH2,wp*.31,5.).rgb;vC=sgHerbe(wp,h1,h2,h3,q.r,n2,n3)*(1.-.42*q.g);
vC*=(.62+.80*aB.y)*mix(vec3(1.),vec3(1.10,1.02,.72),rn);if(aB.x*7.3-floor(aB.x*7.3)>.93)vC=vC*.4+vec3(.16,.125,.055)*(.6+.6*rn);vC=mix(vC,vC*.7+vec3(.02,.014,.006),tr.r*.6);vG=vec2(t,tr.r);`);
   s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0\nvec4 worldPosition=vec4(transformed,1.);\n#endif');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;varying vec2 vG;uniform vec3 uS,uSc;').replace('#include <color_fragment>','diffuseColor.rgb=vC*mix(.40,1.42,vG.x);').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <emissivemap_fragment>',`{vec3 ld=normalize((viewMatrix*vec4(uS,0.)).xyz),vv=normalize(vViewPosition);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.05,1.12,.40)*uSc*vG.x*(.05+.42*pow(max(0.,dot(-vv,ld)),3.));}`)};m.customProgramCacheKey=()=>'gaz'+k+petit;
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=!petit||k==0;o.castShadow=false;G.add(o);O.push({o,g,aT,cap,r0,r1,c})});
 const grp={set visible(v){for(const q of O)q.o.visible=v},get visible(){return O[0].o.visible}};W.herbeM=grp;W.herbe=()=>{};W.reglage=q=>{W.q=q;grp.visible=q.h>0};
 const pv=new T.Matrix4(),fr=new T.Frustum(),bx=new T.Box3(),A=new T.Vector3(),B=new T.Vector3();
 // dalles utiles : dans le champ, avec de la végétation
 W.gazon=(cam,x,z,y)=>{if(!grp.visible)return;const kq=W.q?.h??1;G.uO&&G.uO.value.set(x,0,z);cam.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pv);O.forEach((q,k)=>{const{c,cap,aT}=q,r1=q.r1;let n=0;const i0=Math.floor((x-r1)/c),i1=Math.floor((x+r1)/c),j0=Math.floor((z-r1)/c),j1=Math.floor((z+r1)/c);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const X=i*c,Z=j*c,cx=X+c/2,cz=Z+c/2,d=Math.hypot(cx-x,cz-z);if(d>r1+c*.71||d<q.r0-c*.71)continue;let v=0;for(let a=0;a<=2&&v<80;a++)for(let b=0;b<=2&&v<80;b++)v=Math.max(v,V[Math.min(h-1,Math.max(0,Math.floor(Z+b*c/2+HY)))*w+Math.min(w-1,Math.max(0,Math.floor(X+a*c/2+HX)))]);if(v<80)continue;bx.min.set(X-.1,y-3,Z-.1);bx.max.set(X+c+.1,y+3,Z+c+.1);if(!fr.intersectsBox(bx))continue;if(n>=cap)break;aT.array[n*2]=X;aT.array[n*2+1]=Z;n++}q.g.instanceCount=n;aT.needsUpdate=true})}}
