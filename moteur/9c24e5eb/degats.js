// Dégâts des véhicules : chaque choc est calculé selon la voiture (masse, rigidité, gabarit), la vitesse, l'angle, l'endroit et l'obstacle.
// La tôle est écrasée par la forme réelle de ce qu'elle touche ; rayures, éclats, dépôts et peinture de l'autre voiture sont peints dans une couche propre à chaque véhicule.
import * as T from 'three';
const TEL=matchMedia('(pointer:coarse)').matches||/[?&]tel/.test(location.search);
const PPM=TEL?210:330,MAXC=TEL?3:6;// pixels par mètre de carrosserie ; véhicules marqués en même temps
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},H1=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},alea=(a,b)=>a+(b-a)*Math.random();
const br=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,a=u*u*(3-2*u),b=v*v*(3-2*v),c=w*w*(3-2*w),h=(p,q,r)=>H1(p+q*57.3+r*113.7,p*.37+r),m=(p,q,t)=>p+(q-p)*t;return m(m(m(h(i,j,k),h(i+1,j,k),a),m(h(i,j+1,k),h(i+1,j+1,k),a),b),m(m(h(i,j,k+1),h(i+1,j,k+1),a),m(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c)*2-1};
// ---------- planche d'un véhicule : flanc gauche, flanc droit, dessus, avant et arrière, à la même échelle
export const cadre=u=>{const hw=u.lx+.02,H=u.H+.02,L=u.av-u.ar;return{ar:u.ar,hw,H,L,V:3*H+2*hw}};
export const GLSL_DEG=`uniform sampler2D tX;uniform float uX;uniform vec4 uXa;uniform vec2 uXb;uniform vec3 uXc;varying vec3 vN0;
vec2 degUv(vec3 p,vec3 n){vec3 a=abs(n);if(n.y>0.&&a.y>1.15*max(a.x,a.z))return vec2((p.z-uXa.x)/uXa.w,(2.*uXa.z+p.x+uXa.y)/uXb.x);if(a.x>a.z)return vec2((p.z-uXa.x)/uXa.w,((p.x>0.?0.:uXa.z)+p.y)/uXb.x);return vec2((p.z>0.?0.:.5)+(p.x+uXa.y)/(4.*uXa.y),(2.*uXa.z+2.*uXa.y+p.y)/uXb.x);}
`;
export const unisDeg=u=>{const c=cadre(u);return{uX:{value:0},uXa:{value:new T.Vector4(c.ar,c.hw,c.H,c.L)},uXb:{value:new T.Vector2(c.V,PPM)},uXc:{value:new T.Color(0,0,0)},uFi:{value:[0,1,2,3].map(()=>new T.Vector4(0,-9,0,0))}}};
// ---------- pinceau : faisceaux de rayures, entailles, éclats de vernis, poussière et gomme, peinture arrachée à l'autre
const CAP=120,geo=new T.BufferGeometry(),A={};for(const[n,k]of[['position',3],['aL',4],['aK',4]]){A[n]=new T.BufferAttribute(new Float32Array(CAP*4*k),k);A[n].setUsage(T.DynamicDrawUsage);geo.setAttribute(n,A[n])}
{const I=new Uint16Array(CAP*6);for(let i=0;i<CAP;i++)I.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);geo.setIndex(new T.BufferAttribute(I,1))}
const MAT=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquationAlpha:T.MaxEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,
 vertexShader:'attribute vec4 aL,aK;varying vec4 vL,vK;void main(){vL=aL;vK=aK;gl_Position=vec4(position.xy,0.,1.);}',
 // vL : le long (m), en travers (m), longueur, demi-largeur ; vK : genre, force, ton, graine
 fragmentShader:`varying vec4 vL,vK;float h1(float p){return fract(sin(p*127.1+vK.w*3.7)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+vK.w)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float brin(float t,float s,float p,float d){float q=t/p,i=floor(q),a=h1(i),v=h1(i+31.7);float c=1.-smoothstep(.10+.30*v,.30+.30*v,abs(fract(q)-.5));float g=smoothstep(d,d+.18,vn(vec2(s*(2.+7.*a)+a*50.,i)));return c*g*(.45+.55*v);}
void main(){float s=vL.x,t=vL.y,L=vL.z,W=vL.w,F=vK.y,g=vK.x;vec4 o=vec4(0.);float u=s/L,tr=t/W;
 // le trait ondule un peu, s'ouvre franchement et meurt en s'effilant
 float on=(vn(vec2(s*3.,1.))-.5)*W*.5+(vn(vec2(s*13.,4.))-.5)*W*.12;t+=on;tr=t/W;float bo=smoothstep(0.,.03+.05*h1(1.),u)*(1.-smoothstep(.55+.35*h1(2.),1.,u)),en=bo*(1.-smoothstep(.45+.35*vn(vec2(s*5.,9.)),1.,abs(tr)));
 if(g<.5){float a=max(brin(t,s,.0062,.34),max(.8*brin(t+.0017,s,.0118,.46),1.1*brin(t+.004,s,.027,.58)));o.r=clamp(a*en*F,0.,1.);}
 else if(g<1.5){float e=abs(t)/(W*(.35+.65*vn(vec2(s*22.,2.)))*(1.-.6*u));float c=1.-smoothstep(.55,1.,e);o.r=clamp(max(c*F,(1.-smoothstep(.8,1.9,e))*F*.62*step(.35,vn(vec2(s*60.,t*90.))))*bo,0.,1.);}
 else if(g<2.5){vec2 p=vec2(s-L*.5,t)/vec2(L*.5,W);float d=length(p)+(vn(vec2(s,t)*34.)-.5)*.9;vec2 q=vec2(s,t)*46.;vec2 i=floor(q);float m=9.,n=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 j=vec2(x,y),r=j+vec2(h2(i+j),h2(i+j+7.7))-fract(q);float k=dot(r,r);if(k<m){n=m;m=k;}else if(k<n)n=k;}float ec=smoothstep(1.,.55,d);float pr=h2(i+3.);o.r=ec*F*step(1.-F*.75,pr)*mix(.62,1.,step(.6,h2(i+9.)))*smoothstep(.02,.10,n-m);o.r=max(o.r,ec*.34*F*(1.-smoothstep(0.,.05,n-m)));}
 else if(g<3.5){float a=vn(vec2(s*5.,t*70.))*.55+vn(vec2(s*19.,t*230.))*.45;float c=en*smoothstep(.30,.75,a+.25*F);o.g=c*F;o.b=vK.z*step(.02,o.g);o.r=c*.20*F;}
 else if(g>4.5){vec2 p=vec2(s-L*.5,t)/vec2(L*.5,W);float d=length(p)+(vn(vec2(s,t)*26.)-.5)*1.1+(vn(vec2(s*9.,t*120.))-.5)*.5;float c=smoothstep(.95,.35,d)*smoothstep(.25,.7,vn(vec2(s*14.,t*90.))+.35*F);if(g>5.5){o.g=clamp(c*F*.9,0.,1.);o.b=vK.z*step(.02,o.g);o.r=.22*c*F;}else{o.a=clamp(c*F,0.,1.);o.r=.42*c*F;}}
 else{float a=max(brin(t,s,.009,.22),brin(t+.003,s,.021,.30));float c=en*max(a,.55*smoothstep(.42,.8,vn(vec2(s*4.,t*60.))));o.a=clamp(c*F*1.2,0.,1.);o.r=.3*c*F;}
 gl_FragColor=o;}`});
const MESH=new T.Mesh(geo,MAT);MESH.frustumCulled=false;const SC=new T.Scene();SC.add(MESH);const CAM=new T.OrthographicCamera(-1,1,1,-1,0,1);
const COU=[];let FILE=[];
function couche(v){let c=v.cou;if(c){c.t=performance.now();return c}
 if(COU.length>=MAXC){let k=-1,b=1e18;COU.forEach((q,i)=>{const p=q.v.moi?1e15:0;if(q.t+p<b){b=q.t+p;k=i}});const q=COU.splice(k,1)[0];libereCouche(q.v)}
 const f=v.cad=v.cad||cadre(v.G.u),s=Math.min(1,1680/(f.L*PPM)),w=Math.round(f.L*PPM*s/4)*4,h=Math.round(f.V*PPM*s/4)*4;const rt=new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:TEL?2:4,colorSpace:T.NoColorSpace});
 c=v.cou={v,rt,t:performance.now(),vide:1};COU.push(c);v.m.U.tX.value=rt.texture;v.m.U.uXb.value.set(f.V,PPM*s);return c}
export function libereCouche(v){const c=v.cou;if(!c)return;v.cou=null;v.m.U.uX.value=0;c.rt.dispose();const i=COU.indexOf(c);if(i>=0)COU.splice(i,1);FILE=FILE.filter(q=>q[0]!=v)}
// une marque : départ (3D, carrosserie au repos), direction dans la face, longueur, demi-largeur
const FACES={G:[1,0],D:[-1,0],H:[0,1],V:[0,0,1],R:[0,0,-1]};
function marque(v,F,x,y,z,a,L,W,genre,force,ton=0){FILE.push([v,F,x,y,z,a,L,W,genre,force,ton,Math.random()*90])}
const plan=(f,F,x,y,z)=>F=='G'?[(z-f.ar),y]:F=='D'?[(z-f.ar),f.H+y]:F=='H'?[(z-f.ar),2*f.H+x+f.hw]:F=='V'?[(x+f.hw)*f.L/(4*f.hw),2*f.H+2*f.hw+y]:[f.L/2+(x+f.hw)*f.L/(4*f.hw),2*f.H+2*f.hw+y];
export function peint(ren){if(!FILE.length)return 0;const v=FILE[0][0],l=[],r=[];for(const q of FILE)(q[0]==v&&l.length<CAP?l:r).push(q);FILE=r;const c=couche(v),f=v.cad,P=A.position.array,Q=A.aL.array,K=A.aK.array;
 l.forEach(([,F,x,y,z,a,L,W,g,fo,ton,gr],i)=>{const[u0,w0]=plan(f,F,x,y,z),sx=F=='V'||F=='R'?f.L/(4*f.hw):1,ca=Math.cos(a),sa=Math.sin(a),M=W*1.7;[[0,-M],[L,-M],[L,M],[0,M]].forEach(([s,t],j)=>{const k=i*4+j,U=(u0+(s*ca-t*sa)*sx)/f.L,V=(w0+s*sa+t*ca)/f.V;P[k*3]=U*2-1;P[k*3+1]=V*2-1;P[k*3+2]=0;Q.set([s,t,L,W],k*4);K.set([g,fo,ton,gr],k*4)})});
 // une marque ne déborde pas sur la face voisine de la planche : on découpe face par face
 for(const n in A)A[n].needsUpdate=true;geo.setDrawRange(0,l.length*6);const o=ren.getRenderTarget(),ac=ren.autoClear,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha(),sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(c.rt);if(c.vide){ren.setClearColor(0,0);ren.clear(true,false,false);c.vide=0}ren.autoClear=false;ren.render(SC,CAM);ren.autoClear=ac;ren.setClearColor(cc,ca);ren.setRenderTarget(o);ren.shadowMap.autoUpdate=sh;v.m.U.uX.value=1;return l.length}
// ---------- peau du modèle : le point le plus saillant de chaque case de 4 cm, vu de chaque côté
const CA=.04;export function peau(M,l,u){if(M.peau)return M.peau;const mir=(x,y,z)=>Math.abs(x)>u.w+.012&&y>u.be-.14&&y<u.be+.34&&z>u.co-.85&&z<u.co+.05;const g=M.corps[l],P=g.attributes.position,S=M.peau={};for(const F in FACES){const m=new Map(),[ex,ey,ez=0]=FACES[F];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),d=x*ex+y*ey+z*ez,a=ex?z:x,b=ey?z:y;if(F!='H'&&y<.12||mir(x,y,z))continue;const k=Math.round(a/CA)*999+Math.round(b/CA),q=m.get(k);if(!q||d>q[3])m.set(k,[x,y,z,d])}S[F]=[...m.values()]}return S}
// ce que laisse chaque matière : [rayures fines, entailles, éclats, dépôt, ton du dépôt, peinture]
const TRACE={mur:[.60,.25,.30,.72,.92,0],beton:[.55,.40,.35,.80,.62,0],bois:[.45,.45,.40,.45,.30,0],metal:[.70,.80,.35,.20,.20,0],plastique:[.45,.05,.10,.55,.10,0],voiture:[.70,.30,.35,.25,.05,.95],haie:[.90,.02,0,.05,.30,0]};
// marques d'un contact : n points pris sur la peau réellement touchée ; gl = glissement (m/s) dans le sens de marche de la surface
function marques(v,cand,n,force,mat,gx,gz){const t=TRACE[mat]||TRACE.beton;if(!cand.length)return;for(let i=0;i<n;i++){const[F,x,y,z]=cand[Math.random()*cand.length|0],sens=F=='V'||F=='R'?gx:gz,fl=Math.min(1,Math.abs(sens)/7);
  // sur un flanc ou le dessus on glisse le long de z ; de face, en travers
  const L=.05+Math.random()*(.08+.05*force)+fl*alea(.10,.75)*(F=='V'||F=='R'?.5:1),a=(fl>.12?(sens>0?0:Math.PI)+(Math.random()-.5)*.16*(1.4-fl):Math.random()*6.28),r=Math.random(),W=alea(.006,.030)*(1+force)*(fl>.12?1:.38);
  if(r<.42*t[0]+.12)marque(v,F,x,y,z,a,L*1.2,W*1.5,0,Math.min(1,.28+force*alea(.35,.95)));else if(r<.42*t[0]+.12+.3*t[1])marque(v,F,x,y,z,a,L,alea(.0025,.007)*(1+force),1,Math.min(1,.45+force*.7));
  if(Math.random()<t[2]*(.25+force)){const e=alea(.012,.045)*(1+force*1.5);marque(v,F,x,y,z,Math.random()*6.28,e*2.2,e,2,Math.min(1,.45+force*.6))}
  if(Math.random()<t[3])if(fl<=.12){const e=alea(.025,.075)*(1+force);marque(v,F,x,y,z,(Math.random()-.5)*.7,e*alea(1.6,3.6),e*.8,6,Math.min(1,.30+force*.6),Math.max(.02,Math.min(1,t[4]+(Math.random()-.5)*.2)))}else marque(v,F,x,y,z,a,L*1.4,W*alea(1.2,3),3,Math.min(1,.35+force*.7),Math.max(.02,Math.min(1,t[4]+(Math.random()-.5)*.2)));
  if(t[5]&&Math.random()<t[5]){if(fl>.12)marque(v,F,x,y,z,a,L*1.3,W*alea(1,2.4),4,Math.min(1,.45+force*.6));else{const e=alea(.02,.06)*(1+force);marque(v,F,x,y,z,(Math.random()-.5)*.5,e*alea(2,4.5),e*.7,5,Math.min(1,.35+force*.6))}}}}
// ---------- rigidité : vitesse encaissée sans pli, puis mètres écrasés par m/s, selon le type de véhicule et la zone touchée
const RAID=c=>{const b=c.f=='van'?(c.kg<1300?17:24):c.f=='suvc'?30:26;return b*(1+.10*Math.max(-1,Math.min(1.4,(c.kg-1250)/900)))};
// ---------- choc : point local (px,pz), poussée (dx,dz), vitesse normale v ; ob décrit l'obstacle
export function impact(v,c,M,g2,px,pz,dx,dz,sp,ob={}){const u=v.G.u,K=ob.k||'mur',mat=ob.mat||'beton',av=Math.abs(dz)>.6,y0=ob.y0??0,y1=ob.y1??3,gx=ob.gx||0,gz=ob.gz||0,vt=Math.hypot(gx,gz);const mou=c.kg>4000?.25:1,fk=K=='rond'?1.28-.28*Math.min(1,(ob.r||.1)/.6):K=='objet'?.55:K=='voiture'?.95:1;
 const b0=(av?1.9:1.3)*(c.kg>2000?1.2:1),dep=Math.min(av?.85:.48,Math.max(0,(sp-b0)/RAID(c))*fk*mou*(mat=='haie'?.12:1)*(av?1:.85)),e=Math.min(1,(sp/17)**1.45*(1.2-.4*Math.min(1,(c.kg-900)/1300)));
 const tx=-dz,tz=dx,hb=K=='rond'?(ob.r||.1):K=='objet'?(ob.hb||.3):K=='voiture'?(ob.hb||.9):9,lar=K=='rond'?hb+.14+dep*.72:0;
 const lat=b=>{b=Math.abs(b);if(K=='mur')return 1;if(K=='rond')return Math.exp(-((Math.max(0,b-hb*.6)/lar)**2)*1.6);return 1-sm(hb-.05,hb+.12+dep*.8,b)},hau=y=>y>y1?Math.exp(-(((y-y1)/(.10+dep*.55))**2)):y<y0?Math.exp(-(((y0-y)/(.12+dep*.4))**2)):1;
 const S=peau(M,TEL?1:0,u),cand=[];const nf=[['G',1,0],['D',-1,0],['V',0,1],['R',0,-1]];
 // premier point touché, sur la tôle telle qu'elle est (la peau au repos sert de repère)
 let a0=9;for(const[F,fx,fz]of nf){if(-(fx*dx+fz*dz)<.22)continue;for(const p of S[F]){if(p[1]<y0-.02||p[1]>y1+.02)continue;const b=(p[0]-px)*tx+(p[2]-pz)*tz;if(Math.abs(b)>hb+.10)continue;const a=(p[0]-px)*dx+(p[2]-pz)*dz;if(a<a0)a0=a}}if(a0>8)a0=0;const tol=.018+Math.min(.10,sp*.007)+dep;
 for(const[F,fx,fz]of nf){if(-(fx*dx+fz*dz)<.22)continue;for(const p of S[F]){if(p[1]<y0-.05||p[1]>y1+.06)continue;const b=(p[0]-px)*tx+(p[2]-pz)*tz;if(Math.abs(b)>hb+.06+(K=='rond'?dep*.4:0))continue;if((p[0]-px)*dx+(p[2]-pz)*dz<a0+tol)cand.push([F,p[0],p[1],p[2]])}}
 // capot sous un obstacle plus haut que lui
 if(dep>.12&&av)for(const p of S.H){const a=(p[0]-px)*dx+(p[2]-pz)*dz-a0,b=(p[0]-px)*tx+(p[2]-pz)*tz;if(a<dep*1.3&&Math.abs(b)<hb+.1&&p[1]<y1)cand.push(['H',p[0],p[1],p[2]])}
 marques(v,cand,Math.round(4+Math.min(34,sp*2.4)*(K=='rond'||K=='objet'?.6:1)),Math.min(1,.12+sp/15),mat,gx,gz);
 if(ob.col)v.m.U.uXc.value.copy(ob.col);
 // ---- tôle : tout ce qui est devant la surface de l'obstacle est repoussé, le reste se tasse en accordéon
 const casse={retro:0};if(dep>.004){const cab=av?(dz<0?u.av-u.co+.12:Math.max(.55,u.re-u.ar+.35)):.55,Zc=Math.min(Math.max(cab,.35),dep*2.4+.22),ph=Math.random()*6.28,pas=.10+.07*Math.random(),am=.042*Math.min(1,dep/.28),lim=(av?.88:.5)*mou,capot=av&&dz<0&&c.f!='van'?Math.min(.17,dep*.42)*(.6+.8*Math.random()):0,hc=u.be*.80,lc=u.av-u.co,incl=(Math.random()-.5)*.5;
  for(const g of g2){const p=g.attributes.position,D=g.attributes.aD,R=g.attributes.aP,n=p.count,verre=g==g2[1],interne=g==g2[2];for(let i=0;i<n;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=(X-px)*dx+(Z-pz)*dz-a0,hab=interne||verre&&!av&&R.getY(i)<u.be+.03;if(a>Zc+.02&&!(capot&&a<lc+.1&&Y>hc))continue;const b=(X-px)*tx+(Z-pz)*tz,w=hab&&!av?Math.max(lat(b),1-sm(.55,1.05,Math.abs(b)-(hb<3?hb:0)))*Math.max(hau(Y),Y<u.be+.1?.9:0):lat(b)*hau(Y);if(w<.01)continue;const rx=R.getX(i),ry=R.getY(i),rz=R.getZ(i);let s=(hab&&!av?dep+.07:dep)*w,da=0;const zc=Math.min(Zc,s*2.4+.22);
    if(a<zc){const q=hab&&!av?Math.max(0,s*(a<.20?1:1-(a-.20)/zc)):a<0?s-a*.75*w:s*(1-a/zc)**1.25;const no=br(rx*7+3,ry*7,rz*7)*.6+br(rx*17,ry*17+5,rz*17)*.4,f=w*(1-a/zc);da=q+f*am*(Math.sin((a+ry*incl)/pas*6.283+ph+no*2.2)*.7+no*1.1);}
    // le capot se cabre au milieu, les ailes s'écartent
    let ly=0,lx=0;if(capot&&Y>hc&&Y<u.be+.12&&a<lc+.1){const t=Math.max(0,Math.min(1,a/lc));ly=capot*Math.sin(Math.PI*Math.min(1,t*1.15))**1.4*Math.min(1,1.25-Math.abs(X)/u.w)*lat(b*.5)}else if(da>0){const no=br(rx*5+9,ry*5,rz*5+2);ly=da*.10*no;lx=av?Math.sign(rx)*da*.14*sm(u.w*.55,u.w,Math.abs(rx)):0}
    if(!da&&!ly)continue;const dj=Math.hypot(X-rx,Z-rz);if(hab){ly=0;lx=0;da=Math.max(0,da)}da=Math.max(-.03,Math.min(da,Math.max(0,lim-dj)));if(a0+a>-9)p.setXYZ(i,X+dx*da+lx,Y+ly,Z+dz*da);D.setX(i,Math.min(1,D.getX(i)+(verre?Math.min(.9,Math.abs(da)*3.2):Math.min(.8,Math.abs(da)*2.4+Math.abs(ly)*2.2))))}
   p.needsUpdate=D.needsUpdate=true}}
 // ---- rétroviseur : replié d'un frôlement, arraché par un vrai coup
 if(!av||Math.abs(dx)>.35){const cote=dx<0?1:-1;if(y1>u.be-.02&&sp>1.1&&(K=='mur'||Math.abs(pz-(u.co-.3))<hb+.35))casse.retro=retro(v,g2,cote,sp>5||Math.abs(vt)>11?2:1)}
 // ---- vitres : étoile au point touché, réseau de fissures quand la caisse a plié
 if(y1>u.be+.05&&sp>4||dep>.30||K=='rond'&&!av&&sp>5){const i=v.nfi=((v.nfi??-1)+1)%4,q=v.m.U.uFi.value[i];let b=null,bd=9;const G=g2[1].attributes.aP;for(let k=0;k<G.count;k+=2){const x=G.getX(k),y=G.getY(k),z=G.getZ(k),d=Math.hypot(x-px,(y-Math.min(y1,u.be+.25))*.8,z-pz)+Math.random()*.25;if(d<bd){bd=d;b=[x,y,z]}}if(b&&bd<(av?1.7:1.0))q.set(b[0],b[1],b[2],Math.min(1.3,.22+sp*.045+dep))}
 return{e,dep,casse}}
export function retro(v,g2,s,n){v.ret=v.ret||[0,0];const j=s>0?0:1,av=v.ret[j];if(av>=n)return 0;v.ret[j]=n;const u=v.G.u;let k=0,zh=0,nz=0;{const R=g2[0].attributes.aP;for(let i=0;i<R.count;i++){const x=R.getX(i)*s,y=R.getY(i),z=R.getZ(i);if(x<u.w+.012||y<u.be-.14||y>u.be+.34||z<u.co-.85||z>u.co+.05)continue;zh+=z;nz++}}if(!nz)return 0;zh/=nz;const ct=.42,st=.907;for(const g of g2){const p=g.attributes.position,R=g.attributes.aP;for(let i=0;i<p.count;i++){const x=R.getX(i)*s,y=R.getY(i),z=R.getZ(i);if(x<u.w+.012||y<u.be-.14||y>u.be+.34||z<u.co-.85||z>u.co+.05)continue;k++;const o=x-u.w;if(n==2)p.setXYZ(i,s*(u.w-.05),u.be-.04,u.co-.35);else{const b=z-zh;p.setXYZ(i,s*(u.w+.02+Math.max(0,o*ct+b*st*.6)),y,zh+b*ct-o*st)}}p.needsUpdate=true}return k?n:0}
// frottement continu : la voiture longe un mur, une glissière, un poteau ou une autre voiture
export function frottement(v,M,px,pz,dx,dz,vt,ob={},dt){if(Math.abs(vt)<.7)return 0;v.tfr=(v.tfr||0)+dt;if(v.tfr<.055)return 0;v.tfr=0;const S=peau(M,TEL?1:0,v.G.u),F=Math.abs(dx)>Math.abs(dz)?dx<0?'G':'D':dz<0?'V':'R',y0=ob.y0??0,y1=ob.y1??3,plat=(ob.k||'mur')=='mur',hb=plat?9:(ob.r||ob.hb||.1)+.06,cand=[];let m=-9;const L=S[F];for(const p of L){if(p[1]<y0||p[1]>y1)continue;const b=Math.abs(F=='G'||F=='D'?p[2]-pz:p[0]-px);if(b<hb&&p[3]>m)m=p[3]}const tol=plat?.012+Math.min(.03,Math.abs(vt)*.002):.10;for(const p of L){if(p[1]<y0||p[1]>y1)continue;const b=Math.abs(F=='G'||F=='D'?p[2]-pz:p[0]-px);if(b<hb&&p[3]>m-tol)cand.push([F,p[0],p[1],p[2]])}
 if(ob.col)v.m.U.uXc.value.copy(ob.col);marques(v,cand,2+Math.min(4,Math.abs(vt)*.4|0),Math.min(1,.18+Math.abs(vt)/26),ob.mat||'beton',ob.gx||0,-Math.sign(vt)*Math.max(2,Math.abs(vt)));return cand.length}
// ---------- normales refaites seulement là où la tôle a bougé ; sommets superposés soudés une fois par modèle
export const soude=g=>{if(g.userData.sou)return g.userData.sou;const p=(g.attributes.aP||g.attributes.position).array,n=p.length/3,S=new Map(),o=new Uint32Array(n);let c=0;for(let i=0;i<n;i++){const k=Math.round(p[i*3]*2000)*4e8+Math.round(p[i*3+1]*2000)*2e4+Math.round(p[i*3+2]*2000);let q=S.get(k);if(q===undefined)S.set(k,q=c++);o[i]=q}return g.userData.sou={o,c}};
export function renormale(g,base){const p=g.attributes.position.array,D=g.attributes.aD.array,N=g.attributes.normal,I=g.index.array,{o,c}=soude(base),S=new Float32Array(c*3);for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],e=I[t+2];if(D[a]+D[b]+D[e]<.02)continue;const ux=p[b*3]-p[a*3],uy=p[b*3+1]-p[a*3+1],uz=p[b*3+2]-p[a*3+2],vx=p[e*3]-p[a*3],vy=p[e*3+1]-p[a*3+1],vz=p[e*3+2]-p[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const i of[a,b,e]){const q=o[i]*3;S[q]+=nx;S[q+1]+=ny;S[q+2]+=nz}}for(let i=0;i<D.length;i++)if(D[i]>.01){const q=o[i]*3,l=Math.hypot(S[q],S[q+1],S[q+2]);if(l>1e-9)N.setXYZ(i,S[q]/l,S[q+1]/l,S[q+2]/l)}N.needsUpdate=true}
