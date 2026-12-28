// Écran d'entrée : la vraie ville se construit pendant le chargement, dans un ouvrier séparé (OffscreenCanvas, WebGL2 écrit à la main).
// Le fil principal ne fait qu'envoyer la progression réelle ; l'image reste fluide même quand il est bloqué par la construction du jeu.
// Données : img/entree.bin, fabriqué par outils (entree_bin.py) depuis ville.json?v=539349a7 — IGN et OpenStreetMap.
(function(){'use strict';
function ouvrier(){
const HX=1280,HY=1024,PI=Math.PI,PX=92,PZ=176;
let cv,gl,W=2,H=2,ech=1,opt={},prog={},pret=0,D=null,calme=false,fini=false,vivant=0;
let cible=0,p=0,vp=0,t0=0,tA=0,TT=0,cam={},plonge=null,fige=null;
const cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,f)=>a+(b-a)*f,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const H1=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---------- petites matrices (colonnes)
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o};
const nor=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vue=(e,d,up=[0,1,0])=>{const z=[-d[0],-d[1],-d[2]],x=nor(cr(up,z)),y=cr(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
// ---------- programmes
const TETE=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 uPV,uLum;uniform vec3 uOeil,uSol,uZen,uHor,uGlow,uSun,uAmbC,uAmbS;uniform vec4 uF;/* rues, bâtiments, temps, nuit */uniform vec4 uQ;/* fenêtres, densité brume, hiver, ombres */uniform vec4 uE;
uniform sampler2D uTer,uNais,uBruit,uCarte;uniform sampler2DShadow uOmb;
#define FR uF.x
#define FB uF.y
#define T uF.z
#define NUIT uF.w
vec2 uvT(vec2 p){return(vec2((p.x+1280.)/32.,(1024.-p.y)/32.)+.5)/vec2(81.,65.);}
float alt(vec2 p){return textureLod(uTer,uvT(p),0.).r*35.7+uE.x;}
float nais(vec2 p){return textureLod(uNais,(vec2((p.x+1280.)/16.,(p.y+1024.)/16.)+.5)/vec2(161.,129.),0.).r;}
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
`,CIEL=`
vec3 ciel(vec3 d){float y=max(d.y,0.),m=max(dot(d,uSol),0.),a=max(dot(normalize(d.xz+1e-5),normalize(uSol.xz)),0.);vec3 c=mix(uHor,uZen,1.-exp(-y*6.5));a*=a;
 return c+uGlow*(exp(-y*13.)*a*a*.50+exp(-y*4.5)*a*.07+pow(m,90.)*.60+pow(m,11.)*.09);}
vec3 brume(vec3 c,vec3 P){vec3 v=P-uOeil;float L=length(v);v/=L;float k=1./26.,dy=v.y*L*k;float e=exp(-max(uOeil.y-uE.x,0.)*k);float o=uQ.y*L*(e*(abs(dy)<.01?1.:(1.-exp(-dy))/dy)*2.2+.26);
 o+=smoothstep(1500.,5200.,L)*2.2+smoothstep(4000.,8600.,L)*3.;return mix(ciel(normalize(vec3(v.x,.001,v.z))),c,exp(-o));}
`,OMBRE=`
float ombre(vec3 P,vec3 n){if(uQ.w<.01)return 1.;vec4 q=uLum*vec4(P+n*uE.y*1.6,1.);vec3 s=q.xyz*.5+.5;vec2 b=min(s.xy,1.-s.xy);float f=smoothstep(0.,.06,min(b.x,b.y));if(f<=0.)return 1.;float o=0.;
 for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.),a=float(i)*2.39996;o+=textureLod(uOmb,vec3(s.xy+r*uE.z*vec2(cos(a),sin(a)),s.z-.0006),0.);}return mix(1.,o/14.,f*uQ.w);}
vec3 lum(vec3 n,float ao,float o){float h=n.y*.5+.5;return(mix(uAmbS,uAmbC,h)+uGlow*.05*max(0.,dot(n,normalize(vec3(uSol.x,.12,uSol.z)))))*ao+uSun*max(dot(n,uSol),0.)*o;}
`;
const S={
ciel:[`out vec3 vD;uniform mat4 uInv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vec4 a=uInv*vec4(p,1.,1.);vD=a.xyz/a.w-uOeil;gl_Position=vec4(p,.99999,1.);}`,
CIEL+`in vec3 vD;out vec4 o;void main(){vec3 d=normalize(vD),c=ciel(d);
 float y=max(d.y,.0);if(y>.004){vec2 q=d.xz/(y+.09);// nuages hauts, éclairés par-dessous
  q=mat2(.82,.57,-.57,.82)*q;vec2 u=q*vec2(.055,.17)+vec2(T*.0011,T*.0004);float n=texture(uBruit,u).r*.55+texture(uBruit,u*2.7+.31).r*.29+texture(uBruit,u*7.1+.7).r*.16;float k=smoothstep(.50,.80,n)*smoothstep(.0,.09,y)*(1.-smoothstep(.5,1.,y)*.6);
  float m=max(dot(d,uSol),0.);vec3 cn=mix(uHor*.72+uZen*.35,uGlow*.55+uSun*.10+uHor*.5,exp(-y*2.6)*(.25+.75*m*m));c=mix(c,cn,k*.72);
  // étoiles
  vec3 g=d*190.;vec3 i=floor(g),f=fract(g)-.5;float s=h1(dot(i,vec3(1.,57.,113.)));if(s>.985){float r=length(f-(vec3(h1(s*91.),h1(s*37.),h1(s*53.))-.5)*.5);c+=vec3(.75,.85,1.)*smoothstep(.16,.0,r)*(s-.985)*66.*NUIT*NUIT*(1.-k)*smoothstep(.02,.35,y)*(.7+.3*sin(T*2.+s*900.))*.55;}}
 float m=dot(d,uSol);c+=(uSun*1.6+uGlow)*smoothstep(.99962,.99985,m)*6.*smoothstep(-.012,.004,d.y);
 if(d.y<0.)c=mix(c,ciel(vec3(d.x,.0,d.z)),1.);o=vec4(c,1.);}`],
sol:[`layout(location=0)in vec2 a;out vec3 vP;void main(){float d=max(abs(a.x)-1279.,abs(a.y)-1023.);vec2 q=clamp(a,vec2(-1280.,-1024.),vec2(1280.,1024.));float y=alt(q);if(d>2.)y-=min(d*.02,14.);vP=vec3(a.x,y,a.y);gl_Position=uPV*vec4(vP,1.);}`,
CIEL+OMBRE+`in vec3 vP;out vec4 o;void main(){vec2 p=vP.xz;bool de=abs(p.x)<1279.&&abs(p.y)<1023.;vec3 m=de?texture(uCarte,vec2((p.x+1280.)/2560.,(p.y+1024.)/2048.)).rgb:vec3(1.,.1,.0);
 float n1=texture(uBruit,p*.0021).r,n2=texture(uBruit,p*.013+.3).r,n3=texture(uBruit,p*.07).r,L=length(vP-uOeil);n3=mix(n3,.5,smoothstep(300.,1200.,L));
 float mi=smoothstep(.15,.7,m.b-m.r*.75);
 vec3 h=mix(vec3(.060,.082,.026),vec3(.128,.120,.052),n2*.7+n1*.5-.2);h=mix(h,vec3(.105,.082,.055),smoothstep(.45,.75,n1)*.75*step(.7,m.r));h*=.62+.75*n3;h=mix(h,h*vec3(1.05,.92,.82),uQ.z);
 if(!de){vec2 c=floor(p/vec2(210.,160.)+n1*.4);h*=.55+.7*h2(c+91.);}
 vec3 al=mix(h,vec3(.105,.103,.102)*(.72+.55*n3),mi);
 float b=nais(p),v=de?smoothstep(-.02,.05,FR-b):0.;float ne=smoothstep(0.,.05,FB-b);
 vec3 n=vec3(0.,1.,0.);vec2 e=vec2(24.,0.);if(de)n=normalize(vec3(alt(p-e.xy)-alt(p+e.xy),48.,alt(p-e.yx)-alt(p+e.yx)));
 vec3 c=al*lum(n,.9,ombre(vP,n));
 // au sol, la nuit : lueur des rues déjà éclairées
 c+=al*vec3(1.,.60,.28)*NUIT*v*(mi*.55+.10)*(.5+n2);
 // avant la construction : la terre en plan, courbes de niveau à peine visibles
 float al2=vP.y*.5,w=fwidth(al2);float cb=(1.-smoothstep(.6*w,1.6*w,abs(fract(al2+.5)-.5)))*step(w,.35);c+=vec3(.10,.17,.30)*cb*(1.-ne)*.10*NUIT*exp(-L*.0011)*float(de);
 c*=mix(.62,1.,max(ne,1.-NUIT));
 o=vec4(brume(c,vP),1.);}`],
rue:[`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in float hw;uniform vec2 uX;out vec4 vA;out vec3 vP;out float vW;void main(){float L=length(uOeil.xz-a.xy);float w=hw*uX.x+uX.y;w=max(w,L*uX.y*.00055+hw*uX.x*(1.+L*.00012));vec2 p=a.xy+a.zw*w*b.x;float y=alt(p)+.12+L*.0009;vP=vec3(p.x,y,p.y);vA=b;vW=w;gl_Position=uPV*vec4(vP,1.);gl_Position.z-=.00002*gl_Position.w;}`,
CIEL+OMBRE+`in vec4 vA;in vec3 vP;in float vW;uniform vec2 uX;out vec4 o;void main(){float s=vA.x,v=vA.y,d=vA.z,k=vA.w,f=FR-d;if(f<0.)discard;float L=length(vP-uOeil);
 float gr=k<.5?1.:k<1.5?.8:k<2.5?.46:.10;// importance de la rue
 float te=exp(-f*70.),pl=exp(-pow((fract(v/34.)-.5)*34.,2.)/70.);pl=mix(pl,.42,smoothstep(500.,1300.,L));
 float fl=fract((d*2186.-T*78.)/420.);fl=exp(-(1.-fl)*17.)*(k<1.5?1.:.35)*uE.w;
 vec3 or=vec3(1.,.60,.26);vec3 em=or*(NUIT*gr*(.16+1.05*pl))*mix(1.,.55,smoothstep(.0,.10,FB-d))+vec3(1.,.80,.50)*(te*2.6*(.35+gr)+fl*1.5*(.3+gr))*(.18+.82*NUIT);
 if(uX.y>0.){float q=exp(-s*s*4.2)-exp(-4.2);o=vec4(em*q*.17*exp(-L*.0005),0.);return;}
 vec3 al=k>2.5?vec3(.17,.15,.12):vec3(.078,.079,.083);float b=abs(s)*vW,fw=fwidth(b);if(k<2.5){float t=smoothstep(vW-1.3-fw,vW-1.3+fw,b);al=mix(al,vec3(.20,.195,.185),t);if(k<1.5)al=mix(al,vec3(.6),(1.-smoothstep(.07,.07+fw,b))*step(fract(v/13.),.26)*clamp(.14/fw,0.,1.));em*=mix(1.,.45,t);}
 vec3 c=al*lum(vec3(0.,1.,0.),1.,ombre(vP,vec3(0.,1.,0.)))+em*(.35+.65*(1.-s*s));o=vec4(brume(c,vP),1.);}`],
bat:[`layout(location=0)in vec4 a;layout(location=1)in vec4 n;layout(location=2)in vec4 c;layout(location=3)in vec4 u;out vec3 vP,vN;out vec4 vC,vU;out vec3 vG;uniform float uO;void main(){float b=u.y/65535.,g=clamp((FB-b)/.045,0.,1.),q=g-1.;float s=g>0.?1.+2.3*q*q*q+1.3*q*q:0.;float y=a.y*.05;vP=vec3(a.x*.05,a.w*.05+(g>0.?y*s:n.w<.25&&y>0.?1.3:0.)+(g<1.?.3:0.),a.z*.05);vN=n.xyz;vC=c;vU=vec4(u.x*.05,y,u.z*.05,u.w*.05);vG=vec3(g,smoothstep(-.012,.03,FR-b),n.w);gl_Position=(uO>.5?uLum:uPV)*vec4(vP,1.);if(uO>.5&&g<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
CIEL+OMBRE+`in vec3 vP,vN;in vec4 vC,vU;in vec3 vG;out vec4 o;void main(){float L=length(vP-uOeil);vec3 d=(vP-uOeil)/L,n=normalize(vN);float g=vG.x;
 if(g<=0.){if(vG.y<=.0)discard;float e=vG.y*(1.+5.*exp(-abs(FR-.03-vU.x*0.-nais(vP.xz))*26.));o=vec4(brume((vG.z<.25?vec3(.20,.42,.85)*.42:vec3(.014,.027,.056))*(.25+.75*NUIT)*e,vP),1.);return;}
 vec3 al=vC.rgb*vC.rgb,em=vec3(0.);float ao=1.;
 if(vG.z<.25){ao=mix(.50,1.,smoothstep(0.,5.5,vU.y));float H=max(vU.z,2.2),W=vU.w,nf=max(1.,floor(H/2.75)),fh=H/nf,nc=max(1.,floor(W/2.9)),cw=W/nc;vec2 q=vec2(vU.x/cw,vU.y/fh),i=floor(q),f=fract(q);
  vec2 fw=fwidth(q)*.75+1e-4;float x=abs(f.x-.5),y=abs(f.y-.56);float fe=(1.-smoothstep(.21-fw.x,.21+fw.x,x))*(1.-smoothstep(.235-fw.y,.235+fw.y,y));float av=.2*smoothstep(.25,.6,max(fw.x,fw.y));fe=mix(fe,.2,smoothstep(.25,.6,max(fw.x,fw.y)));
  fe*=step(1.9,W)*step(vU.y,H)*step(.12,h2(i+vC.a*71.));float r=h2(i*3.1+vC.a*197.),r2=h2(i.yx+vC.a*31.);float on=step(r,uQ.x);
  float me=1.-smoothstep(.012,.012+fw.x,x);vec3 rf=ciel(reflect(d,n)),ve=vec3(.018,.022,.028)+rf*mix(.10,.75,pow(1.-abs(dot(d,n)),4.));
  vec3 fen=mix(vec3(1.,.50,.18),vec3(1.,.74,.44),r2)*(.5+1.5*r2*r2+.4*h2(i+3.));al=mix(al,vec3(.0),fe);em+=fe*mix(ve,fen*(1.-.35*me),on*NUIT);
  em+=al*vec3(1.,.55,.24)*NUIT*exp(-vU.y*.32)*.42;}
 else if(vG.z<.75){float t=vU.y/.34,w=fwidth(t);al*=1.-.28*(1.-smoothstep(.0,.35,fract(t)))*clamp(1.-w*1.6,0.,1.);al*=.86+.28*texture(uBruit,vP.xz*.09).r;ao=.95;}
 else al*=.80+.4*texture(uBruit,vP.xz*.05).r;
 vec3 c=al*lum(n,ao,dot(n,uSol)>0.?ombre(vP,n):0.)+em;
 // en train de sortir de terre : matière encore lumineuse, arête haute incandescente
 float na=1.-smoothstep(.35,1.,g);float ht=clamp(vU.y/max(vU.z,2.),0.,1.);float li=smoothstep(.75,1.,fract(vU.y*.9-T*.6));
 c=mix(c,vG.z<.25?vec3(1.,.50,.18)*(.05+1.1*pow(ht,5.)+.35*li*(1.-ht)):vec3(1.,.55,.24)*(.10+.5*(1.-g)),na*(.45+.45*NUIT));
 o=vec4(brume(c,vP),1.);}`],
arbre:[`layout(location=0)in vec3 a;uniform int uI;uniform float uO;uniform highp isampler2D uArb;out vec3 vP,vN,vL;out vec4 vC;void main(){int id=gl_InstanceID+uI;vec4 t=vec4(texelFetch(uArb,ivec2(id&255,id>>8),0));vec2 p=t.xy*.05;float H=t.z*.01,r=t.w*.01,z=h1(float(id)*.37),b=nais(p)+(z-.5)*.02;float g=clamp((FB-b-.012)/.05,0.,1.),q=g-1.;g=g>0.?1.+2.*q*q*q+q*q:0.;
 float pi=uQ.z>.5?step(.84,z):step(.93,z);r=max(r,H*.17);if(pi>.5)r*=.72;float hr=pi>.5?H*.52:H*.40;vec3 s=a*(.80+.42*h1(float(id)*1.7+dot(a,vec3(17.,31.,57.))));if(pi>.5)s.xz*=clamp(1.05-s.y*.85,.08,1.5);
 float an=z*6.28;s.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*s.xz;s.x+=sin(T*1.1+z*40.)*.02*max(s.y,0.);vL=s;vN=normalize(vec3(s.x/r,s.y/hr+.25/hr,s.z/r));vP=vec3(p.x,alt(p),p.y)+vec3(s.x*r,H-hr+s.y*hr,s.z*r)*g;
 vec3 v=mix(vec3(.068,.105,.030),vec3(.125,.140,.036),h1(z*91.)),w=mix(vec3(.088,.072,.062),vec3(.135,.102,.076),h1(z*91.));vC=vec4(pi>.5?vec3(.028,.052,.028):mix(v,w,uQ.z),pi>.5?1.:mix(1.,.0,uQ.z));if(g<=0.)vP.y=-900.;gl_Position=(uO>.5?uLum:uPV)*vec4(vP,1.);}`,
CIEL+OMBRE+`in vec3 vP,vN,vL;in vec4 vC;uniform float uO;out vec4 o;void main(){float L=length(vP-uOeil);if(uO<.5&&L<34.)discard;vec3 q=vL*3.1+vC.rgb*300.;float b=(texture(uBruit,q.xy*.10).r+texture(uBruit,q.zy*.10+.4).r)*.27+(texture(uBruit,q.xz*.43+q.y*.21).r+texture(uBruit,q.yz*.47+.2+q.x*.19).r)*.23;float a=1.;
 vec3 n=normalize(vN),d=(vP-uOeil)/L;if(vC.a<.5){float bd=abs(dot(n,d)),w=b+bd*.42-.60,pr=smoothstep(330.,130.,L);if(pr>0.&&uO<.5){float n5=texture(uBruit,q.xy*.31+q.z*.07).r,n6=texture(uBruit,q.zy*.29+q.x*.09+.5).r,n7=texture(uBruit,q.xz*.62).r;w=mix(w,.050+.03*bd-min(abs(n5-.5),min(abs(n6-.5),abs(n7-.5)*1.4)),pr);}if(uO>.5){if(w<0.)discard;}else{a=clamp(w/max(fwidth(w),1e-3)+.5,0.,1.);if(a<.06)discard;}}
 n=normalize(n+(vec3(texture(uBruit,q.xy*.3).r,b,texture(uBruit,q.zy*.3).r)-.5)*1.5);vec3 al=vC.rgb*(.30+1.45*b);float oc=ombre(vP+n*.8,n),hs=max(dot(d,uSol),0.);vec3 c=al*lum(n,.42+.58*smoothstep(-.8,.7,vL.y),oc)+al*uSun*oc*(pow(hs,5.)*.42+.07)+al*vec3(1.,.55,.24)*NUIT*.30*smoothstep(.6,-.8,vL.y);o=vec4(brume(c,vP),a);}`],
auto:[`layout(location=0)in vec3 a;layout(location=1)in vec3 n;uniform highp sampler2D uCh;uniform float uO;out vec3 vP,vN,vC;out float vK;void main(){float id=float(gl_InstanceID),v=8.+7.*h1(id*3.3),s=mod(h1(id*7.7)*1900.+T*v,1960.)/8.;int i=int(s);float f=fract(s);vec2 A=texelFetch(uCh,ivec2(i,gl_InstanceID),0).xy,B=texelFetch(uCh,ivec2(i+1,gl_InstanceID),0).xy,p=mix(A,B,f),e=normalize(B-A+1e-4);
 float ok=step(nais(p),FR-.03)*step(5.,length(B-A));vec3 q=a;vP=vec3(p.x+e.x*q.x-e.y*q.z,alt(p)+.15+q.y,p.y+e.y*q.x+e.x*q.z);if(ok<.5)vP.y=-900.;vN=vec3(e.x*n.x-e.y*n.z,n.y,e.y*n.x+e.x*n.z);float h=h1(id*1.9);vC=h<.3?vec3(.55):h<.5?vec3(.03):h<.7?vec3(.22,.23,.25):h<.82?vec3(.30,.03,.03):h<.94?vec3(.04,.08,.22):vec3(.32,.30,.24);vK=a.y;gl_Position=(uO>.5?uLum:uPV)*vec4(vP,1.);}`,
CIEL+OMBRE+`in vec3 vP,vN,vC;in float vK;out vec4 o;void main(){vec3 n=normalize(vN),d=normalize(vP-uOeil);vec3 al=vK>.95&&vK<1.42&&n.y<.8?vec3(.015):vC;vec3 c=al*lum(n,1.,ombre(vP,n))+ciel(reflect(d,n))*(.05+.35*pow(1.-abs(dot(n,d)),4.));o=vec4(brume(c,vP),1.);}`],
// lueurs : phares, feux, faisceaux au sol, réverbères
feu:[`uniform highp sampler2D uCh;uniform float uPx;out vec3 vC;out float vS;out vec2 vE;void main(){int id=gl_InstanceID,m=gl_VertexID;float I=float(id),v=8.+7.*h1(I*3.3),s=mod(h1(I*7.7)*1900.+T*v,1960.)/8.;int i=int(s);float f=fract(s);vec2 A=texelFetch(uCh,ivec2(i,id),0).xy,B=texelFetch(uCh,ivec2(i+1,id),0).xy,p=mix(A,B,f),e=normalize(B-A+1e-4),l=vec2(-e.y,e.x);
 float av=m<2?1.:m<4?-1.:1.,la=(m&1)==0?.62:-.62;vec2 q;float y,t;if(m<4){q=p+e*av*2.05+l*la;y=.75;t=m<2?.95:.8;vC=m<2?vec3(1.,.86,.64)*2.1:vec3(1.,.05,.02)*2.4;}else{float k=float(m-4);q=p+e*(6.+k*5.5);y=.1;t=2.4+k*1.5;vC=vec3(1.,.72,.40)*(.11-.025*k);}
 vec3 P=vec3(q.x,alt(q)+y,q.y),d=P-uOeil;float L=length(d);d/=L;if(m<4)vC*=.12+.88*smoothstep(-.25,.75,dot(d,vec3(-e.x,0.,-e.y))*av);
 float ok=step(nais(p),FR-.03)*smoothstep(5.,7.4,length(B-A))*smoothstep(0.,6.,s)*smoothstep(245.,239.,s);vC*=ok*(m<4?.18+.82*NUIT:NUIT)*exp(-L*(.0004+uQ.y*.6));gl_Position=uPV*vec4(P,1.);gl_Position.z-=.0004*gl_Position.w;float px=t*uPx/max(gl_Position.w,1.);vE=vec2(clamp(px/2.2,.25,1.),0.);vC*=vE.x*vE.x;gl_PointSize=max(px*2.,3.);if(ok<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
`in vec3 vC;in vec2 vE;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);o=vec4(vC*max(0.,exp(-r*4.5)-.0111)*1.1,0.);}`],
lampe:[`layout(location=0)in vec4 a;uniform float uPx;out vec3 vC;void main(){vec2 p=a.xy;bool loin=a.w<0.;float b=loin?0.:abs(a.w);float g=loin?smoothstep(.5,3.,T):smoothstep(.0,.012,FR-b);float z=h1(a.x*.71+a.y*.13);vec3 P=vec3(p.x,(loin?uE.x+4.:alt(p))+a.z,p.y);float L=length(P-uOeil);
 float on=smoothstep(.10+.16*z,.16+.18*z,NUIT);vC=(z<.62||loin&&z<.8?vec3(1.,.60,.26):vec3(1.,.86,.66))*(loin?.9*z*z+.15:1.9)*g*on*exp(-L*(loin?.00024:.00055+uQ.y*.5));vC*=1.+3.*exp(-max(FR-b,0.)*60.)*float(!loin);
 gl_Position=uPV*vec4(P,1.);gl_Position.z-=.0003*gl_Position.w;float px=(loin?2.2:.8)*uPx/max(gl_Position.w,1.);float k=clamp(px/1.6,loin?.5:.22,1.);vC*=k*k;gl_PointSize=max(px*2.,loin?2.:2.6);if(g*on<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
`in vec3 vC;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);o=vec4(vC*max(0.,exp(-r*4.)-.0183)*1.2,0.);}`],
bas:[`out vec2 v;void main(){v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(v*2.-1.,0.,1.);}`,
`in vec2 v;uniform sampler2D uS;uniform vec4 uB;out vec4 o;void main(){vec2 e=uB.xy;vec3 c=texture(uS,v).rgb*4.;c+=texture(uS,v+e*vec2(-1.,-1.)).rgb*2.+texture(uS,v+e*vec2(1.,-1.)).rgb*2.+texture(uS,v+e*vec2(-1.,1.)).rgb*2.+texture(uS,v+e*vec2(1.,1.)).rgb*2.;c+=texture(uS,v+e*vec2(2.,0.)).rgb+texture(uS,v+e*vec2(-2.,0.)).rgb+texture(uS,v+e*vec2(0.,2.)).rgb+texture(uS,v+e*vec2(0.,-2.)).rgb;c/=16.;if(uB.z>0.){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(24.))*smoothstep(uB.z*.8,uB.z*3.2,l);}o=vec4(c,1.);}`],
haut:[`out vec2 v;void main(){v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(v*2.-1.,0.,1.);}`,
`in vec2 v;uniform sampler2D uS;uniform vec4 uB;out vec4 o;void main(){vec2 e=uB.xy;vec3 c=texture(uS,v).rgb*4.+(texture(uS,v+vec2(e.x,0.)).rgb+texture(uS,v-vec2(e.x,0.)).rgb+texture(uS,v+vec2(0.,e.y)).rgb+texture(uS,v-vec2(0.,e.y)).rgb)*2.+texture(uS,v+e).rgb+texture(uS,v-e).rgb+texture(uS,v+vec2(e.x,-e.y)).rgb+texture(uS,v+vec2(-e.x,e.y)).rgb;o=vec4(c/16.*uB.z,1.);}`],
fin:[`out vec2 v;void main(){v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(v*2.-1.,0.,1.);}`,
`in vec2 v;uniform sampler2D uS,uL;uniform vec4 uB,uR;out vec4 o;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uS,v).rgb+texture(uL,v).rgb*uB.x;
 if(uR.z>0.){vec2 s=uR.xy-v;vec3 r=vec3(0.);float w=1.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<10;i++){r+=texture(uL,v+s*(float(i)+j)*.085).rgb*w;w*=.86;}c+=r*uR.z*.006;}
 c*=uB.y;c=ac(c*.82);float l=dot(c,vec3(.25,.65,.10));c=mix(c,c*mix(vec3(.90,.97,1.16),vec3(1.06,1.,.92),smoothstep(.05,.6,l)),.65);c=mix(vec3(l),c,1.10);
 vec2 q=(v-.5)*vec2(min(uB.w,1.),min(1./uB.w,1.));c*=1.-dot(q,q)*.95;c=pow(max(c,0.),vec3(1./2.2));c+=(h2(gl_FragCoord.xy+fract(T)*71.)-.5)*.011;o=vec4(c,1.);}`]};
const compile=(n)=>{const[v,f]=S[n],P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,TETE+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(n+' '+gl.getShaderInfoLog(o));gl.attachShader(P,o);gl.deleteShader(o)}gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(n+' '+gl.getProgramInfoLog(P));const u={};for(let i=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=gl.getActiveUniform(P,i);u[a.name]=gl.getUniformLocation(P,a.name)}return prog[n]={P,u}};
// ---------- textures et cibles
const texture=(w,h,fi,f,ty,data,fil,wr)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,fi,w,h,0,f,ty,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fil);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fil==gl.LINEAR_MIPMAP_LINEAR?gl.LINEAR:fil);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr||gl.CLAMP_TO_EDGE);return t};
let FMT=null,CB=null;const TX={};
function format(){const f=gl.getExtension('EXT_color_buffer_float'),h=gl.getExtension('EXT_color_buffer_half_float');const L=[];if(f)L.push([gl.R11F_G11F_B10F,gl.RGB,gl.HALF_FLOAT]);if(f||h)L.push([gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]);L.push([gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE]);
 for(const F of L){const t=texture(4,4,F[0],F[1],F[2],null,gl.LINEAR),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;gl.deleteFramebuffer(b);gl.deleteTexture(t);if(ok){FMT=F;break}}
 while(gl.getError());}
function cibles(){if(CB){gl.deleteFramebuffer(CB.ms);gl.deleteRenderbuffer(CB.rc);gl.deleteRenderbuffer(CB.rd);for(const n of CB.n){gl.deleteFramebuffer(n.b);gl.deleteTexture(n.t)}}
 const w=Math.max(16,Math.round(W*ech)),h=Math.max(16,Math.round(H*ech));cv.width=w;cv.height=h;CB={w,h,n:[]};const ns=Math.min(opt.ms||4,gl.getInternalformatParameter(gl.RENDERBUFFER,FMT[0],gl.SAMPLES)?.[0]||1);CB.ms=gl.createFramebuffer();CB.rc=gl.createRenderbuffer();CB.rd=gl.createRenderbuffer();
 gl.bindRenderbuffer(gl.RENDERBUFFER,CB.rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,FMT[0],w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,CB.rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,CB.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,CB.rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,CB.rd);
 let a=w,b=h;for(let i=0;i<7;i++){const t=texture(a,b,FMT[0],FMT[1],FMT[2],null,gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);CB.n.push({t,b:f,w:a,h:b});a=Math.max(2,a>>1);b=Math.max(2,b>>1)}}
function base(){format();const N=256,d=new Uint8Array(N*N),a=new Float32Array(N*N);let am=.5,to=0;for(let o=4;o<=128;o*=2){const g=new Float32Array(o*o);for(let i=0;i<o*o;i++)g[i]=H1(i*1.37+o*17.3);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*o,v=y/N*o,i=u|0,j=v|0;let f=u-i,q=v-j;f=f*f*(3-2*f);q=q*q*(3-2*q);const I=(i+1)%o,J=(j+1)%o;a[y*N+x]+=am*mix(mix(g[j*o+i],g[j*o+I],f),mix(g[J*o+i],g[J*o+I],f),q)}to+=am;am*=.56}for(let i=0;i<N*N;i++)d[i]=cl((a[i]/to-.5)*2.1+.5,0,1)*255;
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);TX.uBruit=texture(N,N,gl.R8,gl.RED,gl.UNSIGNED_BYTE,d,gl.LINEAR_MIPMAP_LINEAR,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);
 TX.uTer=texture(1,1,gl.R8,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([90]),gl.LINEAR);TX.uNais=texture(1,1,gl.R8,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]),gl.LINEAR);TX.uCarte=texture(1,1,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([230,20,0,255]),gl.LINEAR);
 const ms=opt.ombre||2048;TX.uOmb=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TX.uOmb);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,ms,ms);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 TX.fo=gl.createFramebuffer();TX.ms=ms;gl.bindFramebuffer(gl.FRAMEBUFFER,TX.fo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,TX.uOmb,0);gl.drawBuffers([gl.NONE]);TX.vide=gl.createVertexArray();
 for(const n of['ciel','bas','haut','fin'])compile(n)}
// ---------- la ville
const vao=(L,ix)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);for(const[data,st,at]of L){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);for(const[l,n,t,no,o]of at){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,no,st,o)}}if(ix){const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}gl.bindVertexArray(null);return v};
const tri=P=>{const n=P.length,o=[],V=[...Array(n).keys()];let g=0;const A=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);while(V.length>3&&g++<3000){let ok=0;for(let i=0;i<V.length;i++){const a=V[(i+V.length-1)%V.length],b=V[i],c=V[(i+1)%V.length];if(A(P[a],P[b],P[c])<=1e-6){if(Math.abs(A(P[a],P[b],P[c]))<=1e-6){V.splice(i,1);ok=1;break}continue}let d=0;for(const k of V)if(k!=a&&k!=b&&k!=c&&A(P[a],P[b],P[k])>=0&&A(P[b],P[c],P[k])>=0&&A(P[c],P[a],P[k])>=0){d=1;break}if(d)continue;o.push(a,b,c);V.splice(i,1);ok=1;break}if(!ok)break}if(V.length>=3)for(let i=1;i+1<V.length;i++)o.push(V[0],V[i],V[i+1]);return o};
const demi=(P,a,b,c)=>{const o=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=p[0]*a+p[1]*b-c,e=q[0]*a+q[1]*b-c;if(d>=0)o.push(p);if(d*e<0){const f=d/(d-e);o.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}}return o};
function* construit(buf){
 const V=new DataView(buf);if(V.getUint32(0)!=0x4c504532)throw new Error('entree.bin');const nb=V.getUint16(4,true),nr=V.getUint16(6,true),na=V.getUint16(8,true),tmin=V.getUint16(10,true),sz=[];for(let i=0;i<8;i++)sz.push(V.getUint32(12+i*4,true));let o=44;const sec=sz.map(s=>{const a=o;o+=s;return a});let q=0;const U=new Uint8Array(buf);const va=()=>{let v=0,s=0,b;do{b=U[q++];v|=(b&127)<<s;s+=7}while(b&128);return v&1?-(v+1)/2:v/2};
 const ter=U.subarray(sec[0],sec[0]+sz[0]),nais=U.subarray(sec[1],sec[1]+sz[1]),y0=tmin/100-10;const quant=[];for(let i=0;i<65;i++)quant.push(V.getUint16(sec[2]+i*2,true));
 const alt=(x,z)=>{const u=cl((x+HX)/32,0,79.999),v=cl((HY-z)/32,0,63.999),i=u|0,j=v|0,f=u-i,g=v-j,k=j*81+i;return mix(mix(ter[k],ter[k+1],f),mix(ter[k+81],ter[k+82],f),g)*.14+y0};
 const nai=(x,z)=>{const u=cl((x+HX)/16,0,159.999),v=cl((z+HY)/16,0,127.999),i=u|0,j=v|0,f=u-i,g=v-j,k=j*161+i;return mix(mix(nais[k],nais[k+1],f),mix(nais[k+161],nais[k+162],f),g)/255};
 const rang=d=>{if(d>=quant[64])return 1+(d-quant[64])/8000;let i=0;while(quant[i+1]<d)i++;return(i+(d-quant[i])/Math.max(1,quant[i+1]-quant[i]))/64};
 D={alt,y0};gl.deleteTexture(TX.uTer);TX.uTer=texture(81,65,gl.R8,gl.RED,gl.UNSIGNED_BYTE,ter,gl.LINEAR);gl.deleteTexture(TX.uNais);TX.uNais=texture(161,129,gl.R8,gl.RED,gl.UNSIGNED_BYTE,nais,gl.LINEAR);
 // sol
 {const X=[-9000,-5200,-3000,-2000,-1500],Z=[-9000,-5000,-2800,-1800,-1250];const xs=[...X],zs=[...Z];for(let i=0;i<=80;i++)xs.push(-HX+i*32);for(let i=0;i<=64;i++)zs.push(-HY+i*32);xs.push(...X.map(x=>-x).reverse());zs.push(...Z.map(x=>-x).reverse());const a=[],ix=[];zs.forEach((z,j)=>xs.forEach((x,i)=>{a.push(x,z);if(i&&j){const k=j*xs.length+i;ix.push(k,k-1,k-xs.length-1,k,k-xs.length-1,k-xs.length)}}));D.sol=vao([[new Float32Array(a),8,[[0,2,gl.FLOAT,false,0]]]],new Uint32Array(ix));D.nsol=ix.length}
 createImageBitmap(new Blob([buf.slice(sec[7],sec[7]+sz[7])],{type:'image/webp'})).then(im=>{if(fini)return;const t=texture(1,1,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4),gl.LINEAR_MIPMAP_LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.deleteTexture(TX.uCarte);TX.uCarte=t;im.close();D.carte=1}).catch(()=>{D.carte=1});
 compile('sol');yield;compile('rue');yield;
 // rues
 q=sec[3+1];const R=[];{const A=[],ix=[],LA=[];for(let k=0;k<nr;k++){const n=U[q],c=U[q+1],w=U[q+2]/10,a=V.getUint16(q+3,true),b=V.getUint16(q+5,true);let x=V.getInt16(q+7,true),y=V.getInt16(q+9,true);q+=11;const L=[[x*.2,-y*.2]];for(let i=1;i<n;i++){x+=va();y+=va();L.push([x*.2,-y*.2])}const K=c&3,sens=c>>2;R.push({L,K,sens,w,a,b});
  const P=[L[0]];for(let i=1;i<n;i++){const u=L[i-1],v=L[i],m=Math.max(1,Math.ceil(Math.hypot(v[0]-u[0],v[1]-u[1])/16));for(let j=1;j<=m;j++)P.push([mix(u[0],v[0],j/m),mix(u[1],v[1],j/m)])}
  let lon=0;const S=[0];for(let i=1;i<P.length;i++)S.push(lon+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));let pr=-1,ld=17;
  P.forEach((p,i)=>{const u=P[Math.max(0,i-1)],v=P[Math.min(P.length-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,nx=-(v[1]-u[1])/l,nz=(v[0]-u[0])/l,d=rang(Math.min(a+S[i],b+lon-S[i]));const e=A.length/9;for(const s of[-1,1])A.push(p[0],p[1],nx,nz,s,S[i],d,K,w/2+(K<3?1.3:0));if(pr>=0)ix.push(pr,pr+1,e,pr+1,e+1,e);pr=e;
   if(K<3&&i){const s1=S[i];while(ld<=s1){const f=(ld-S[i-1])/(s1-S[i-1]||1),z=(Math.round(ld/34)&1)*2-1,g=w/2+1.1,X=mix(P[i-1][0],p[0],f)+nx*g*z,Z=mix(P[i-1][1],p[1],f)+nz*g*z;LA.push(X,Z,K<2?8:6,d);ld+=34}}})}
  D.rue=vao([[new Float32Array(A),36,[[0,4,gl.FLOAT,false,0],[1,4,gl.FLOAT,false,16],[2,1,gl.FLOAT,false,32]]]],new Uint32Array(ix));D.nrue=ix.length;
  for(let i=0;i<2600;i++){const a=H1(i*1.1)*PI*2,r=1400+4200*Math.pow(H1(i*2.3),1.4),k=Math.round(H1(i*.7)*9);let x=Math.cos(a)*r*1.15,z=Math.sin(a)*r;if(H1(i*5.1)<.6){x=Math.round(x/260)*260+(H1(i*3.7)-.5)*60*k*.2}if(Math.abs(x)<1300&&Math.abs(z)<1040)continue;LA.push(x,z,6,-1)}
  D.lampe=vao([[new Float32Array(LA),16,[[0,4,gl.FLOAT,false,0]]]]);D.nlampe=LA.length/4}
 compile('lampe');yield;compile('bat');yield;
 // bâtiments : murs, pans de toit, cheminées
 q=sec[3];{let cap=230000,nv=0,ni=0;const st=24,B=new ArrayBuffer(cap*st),I16=new Int16Array(B),U16=new Uint16Array(B),I8=new Int8Array(B),U8=new Uint8Array(B),ix=new Uint32Array(420000);let C,ba=0,nb16=0,Hm=0;
  const S=(x,y,z,nx,ny,nz,k,u,L)=>{const i=nv*st,j=i>>1;I16[j]=x*20;I16[j+1]=y*20;I16[j+2]=z*20;I16[j+3]=ba*20;I8[i+8]=nx*127;I8[i+9]=ny*127;I8[i+10]=nz*127;I8[i+11]=k;U8[i+12]=C[0];U8[i+13]=C[1];U8[i+14]=C[2];U8[i+15]=C[3];U16[j+8]=u*20;U16[j+9]=nb16;U16[j+10]=Hm*20;U16[j+11]=Math.min(3000,L)*20;return nv++};
  const quad=(a,b,c,d)=>{ix[ni++]=a;ix[ni++]=b;ix[ni++]=c;ix[ni++]=a;ix[ni++]=c;ix[ni++]=d};const MU=[[226,218,204],[214,203,184],[232,228,220],[205,196,184],[219,205,180],[196,176,160],[188,186,182],[224,212,190]];
  for(let k=0;k<nb;k++){if(k%700==699)yield;const n=U[q],g=U[q+1]&3,tp=U[q+1]>>2,rc=V.getUint16(q+2,true),top=U[q+4]/5,bz=U[q+5]/5-10;q+=6;let pe=0,an=0;if(g){pe=U[q]/100;an=V.getInt8(q+1)/127*PI;q+=2}let x=V.getInt16(q,true),y=V.getInt16(q+2,true);q+=4;const P=[[x*.2,y*.2]];for(let i=1;i<n;i++){x+=va();y+=va();P.push([x*.2,y*.2])}
   let cx=0,cy=0;for(const p of P){cx+=p[0]/n;cy+=p[1]/n}ba=alt(cx,-cy);if(Math.abs(bz-ba)<4)ba=bz;const s=H1(k+.17),s2=H1(k+.61);nb16=cl(nai(cx,-cy)*.985+(s2-.5)*.022,0,.995)*65535;
   const ca=Math.cos(an),sa=Math.sin(an);let v0=1e9,v1=-1e9;for(const p of P){const v=-p[0]*sa+p[1]*ca;v0=Math.min(v0,v);v1=Math.max(v1,v)}const vc=(v0+v1)/2,z=p=>g?Math.max(1.6,top-pe*Math.abs(-p[0]*sa+p[1]*ca-vc)):top;Hm=g?Math.max(2.2,top-pe*(v1-v0)/2):top;
   const m=MU[s*8|0],f=.86+.18*s2;C=tp==1||tp==4&&s<.3?[170*f,172*f,174*f,s2*255]:[m[0]*f,m[1]*f,m[2]*f,s2*255];
   for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.15)continue;const nx=(b[1]-a[1])/L,nz=(b[0]-a[0])/L;let E=[a,b];if(g){const da=-a[0]*sa+a[1]*ca-vc,db=-b[0]*sa+b[1]*ca-vc;if(da*db<0){const f=da/(da-db);E=[a,[mix(a[0],b[0],f),mix(a[1],b[1],f)],b]}}let u=0;for(let j=0;j+1<E.length;j++){const c=E[j],d=E[j+1],l=Math.hypot(d[0]-c[0],d[1]-c[1]),A=S(c[0],0,-c[1],nx,0,nz,0,u,L),B=S(d[0],0,-d[1],nx,0,nz,0,u+l,L),e=S(d[0],z(d),-d[1],nx,0,nz,0,u+l,L),h=S(c[0],z(c),-c[1],nx,0,nz,0,u,L);quad(A,B,e,h);u+=l}}
   // toit : couleur relevée d'en haut, rapprochée des tuiles, de l'ardoise ou du gravier
   const r=(rc>>11)*8.2,G=(rc>>5&63)*4.05,b=(rc&31)*8.2,l=(r+G+b)/3;
   if(g){const ch=r/(b+1);C=ch>1.08?[118+46*s+l*.16,76+22*s2+l*.13,58+12*s+l*.09,s*255]:l<45?[86,92,100,s*255]:[124+l*.12,96+l*.12,82+l*.1,s*255];const ny=1/Math.hypot(1,pe);for(const d of[1,-1]){const Q=demi(P,-sa*d,ca*d,vc*d);if(Q.length<3)continue;const t=tri(Q),e=nv;for(const p of Q)S(p[0],z(p),-p[1],-sa*d*pe*ny,ny,-ca*d*pe*ny,64,0,1);for(const j of t)ix[ni++]=e+j}
    if(tp==0&&s<.72&&top<13){const w=.32,uu=(s2-.5)*5,X=cx*ca+cy*sa+uu,x=X*ca-vc*sa+ -sa*.5,y=X*sa+vc*ca+ca*.5;C=[168,120+30*s,98+40*s,s*255];const y0=top-1,y1=top+.95;for(const[nx,nz]of[[1,0],[0,1],[-1,0],[0,-1]]){const tx=-nz,tz=nx;const c=[[-1,y0],[1,y0],[1,y1],[-1,y1]].map(([s,h])=>S(x+nx*w+tx*w*s,h,-y+nz*w+tz*w*s,nx,0,nz,127,0,1));quad(...c)}const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>S(x+a*w,y1,-y+b*w,0,1,0,127,0,1));quad(...c)}}
   else{const e=nv,d=.75+.35*s,gz=mix(l*.7+48,150,.45)*d;C=[gz,gz*.985,gz*.95,s*255];for(const p of P)S(p[0],top,-p[1],0,1,0,127,0,1);for(const j of tri(P))ix[ni++]=e+j}
   if(nv>cap-900||ni>419000)break}
  D.bat=vao([[new Uint8Array(B,0,nv*st),st,[[0,4,gl.SHORT,false,0],[1,4,gl.BYTE,true,8],[2,4,gl.UNSIGNED_BYTE,true,12],[3,4,gl.UNSIGNED_SHORT,false,16]]]],ix.subarray(0,ni));D.nbat=ni;D.info=[nv,ni]}
 yield;compile('arbre');yield;
 // arbres, par cases de 64 m
 q=sec[5];{const h=Math.ceil(na/256),a=new Int16Array(256*h*4);let k=0;D.cases=[];for(let c=0;c<1280;c++){const n=V.getUint16(q,true);q+=2;if(!n)continue;const x0=-HX+c%40*64,z0=-HY+(c/40|0)*64;D.cases.push([k,n,x0+32,z0+32,alt(x0+32,z0+32)]);for(let i=0;i<n;i++){const b=U[q+2];a[k*4]=(x0+U[q]/4)*20;a[k*4+1]=(z0+U[q+1]/4)*20;a[k*4+2]=(3+(b>>4)*1.6)*100;a[k*4+3]=(.8+(b&15)*.45)*100;q+=3;k++}}TX.uArb=texture(256,h,gl.RGBA16I,gl.RGBA_INTEGER,gl.SHORT,a,gl.NEAREST);
  const g=(1+Math.sqrt(5))/2;let P=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(nor),F=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];const F0=F.slice();const m=new Map(),mi=(a,b)=>{const k=a<b?a*999+b:b*999+a;if(!m.has(k)){P.push(nor([P[a][0]+P[b][0],P[a][1]+P[b][1],P[a][2]+P[b][2]]));m.set(k,P.length-1)}return m.get(k)},G=[];for(let i=0;i<F.length;i+=3){const[a,b,c]=F.slice(i,i+3),x=mi(a,b),y=mi(b,c),z=mi(c,a);G.push(a,x,z,b,y,x,c,z,y,x,y,z)}
  D.arb=vao([[new Float32Array(P.flat()),12,[[0,3,gl.FLOAT,false,0]]]],new Uint16Array([...G,...F0]));D.arbF=[[0,G.length],[G.length*2,F0.length]]}
 yield;compile('auto');yield;compile('feu');yield;
 // voitures : chacune suit son trajet sur les vraies rues, dans le bon sens
 {const cle=p=>Math.round(p[0]/1)+','+Math.round(p[1]/1),N=new Map();R.forEach((r,i)=>{if(r.K>2)return;const l=r.L;for(const[p,d]of[[l[0],1],[l[l.length-1],-1]]){if(r.sens==1&&d<0||r.sens==2&&d>0)continue;const k=cle(p);N.has(k)?N.get(k).push([i,d]):N.set(k,[[i,d]])}});let sd=1;const al=()=>H1(sd+=1.37);
  const nc=D.nc=opt.leger?150:240,a=new Float32Array(256*nc*2),gr=R.map((r,i)=>i).filter(i=>R[i].K<2);for(let c=0;c<nc;c++){let i=c<nc*.72?gr[al()*gr.length|0]:al()*R.length|0;while(R[i].K>2)i=al()*R.length|0;let d=R[i].sens==2?-1:R[i].sens==1?1:al()<.5?1:-1,rest=0,n=0,g=0,px=0,pz=0;
   while(n<256&&g++<400){const r=R[i],l=d>0?r.L:[...r.L].reverse(),o=r.sens==0?r.w*.24:r.K?0:(al()<.5?-1:1)*r.w*.18;for(let k=1;k<l.length&&n<256;k++){const u=l[k-1],v=l[k],L=Math.hypot(v[0]-u[0],v[1]-u[1]);if(L<.01)continue;const ex=(v[0]-u[0])/L,ez=(v[1]-u[1])/L;while(rest<=L&&n<256){a[(c*256+n)*2]=px=u[0]+ex*rest-ez*o;a[(c*256+n)*2+1]=pz=u[1]+ez*rest+ex*o;n++;rest+=8}rest-=L}
    const fi=l[l.length-1],av=l[l.length-2],E=(N.get(cle(fi))||[]).filter(e=>e[0]!=i);if(!E.length)break;let b=null,bs=-9;for(const e of E){const m=R[e[0]].L,u=e[1]>0?m[0]:m[m.length-1],v=e[1]>0?m[1]:m[m.length-2],q=nor([fi[0]-av[0],0,fi[1]-av[1]]),w=nor([v[0]-u[0],0,v[1]-u[1]]),s=dot(q,w)+(2-R[e[0]].K)*.35+al()*.7;if(s>bs){bs=s;b=e}}[i,d]=b}
   for(;n<256;n++){a[(c*256+n)*2]=px;a[(c*256+n)*2+1]=pz}
   for(let r=0;r<2;r++)for(let k=1;k<255;k++)for(let e=0;e<2;e++){const j=(c*256+k)*2+e;a[j]=a[j]*.5+(a[j-2]+a[j+2])*.25}}
  TX.uCh=texture(256,nc,gl.RG32F,gl.RG,gl.FLOAT,a,gl.NEAREST);
  const A=[],ix=[];for(const[x0,x1,X0,X1,y0,y1,w,w1]of[[-2.1,2.1,-2.05,1.95,.3,.95,.88,.86],[-1.75,.95,-1.25,.35,.95,1.45,.84,.66]]){const q=[[x0,y0,-w],[x1,y0,-w],[x1,y0,w],[x0,y0,w],[X0,y1,-w1],[X1,y1,-w1],[X1,y1,w1],[X0,y1,w1]];for(const f of[[4,7,6,5],[0,4,5,1],[2,6,7,3],[1,5,6,2],[3,7,4,0]]){const[a,b,c]=f.map(i=>q[i]),n=nor(cr([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]])),e=A.length/6;for(const i of f)A.push(...q[i],...n);ix.push(e,e+1,e+2,e,e+2,e+3)}}
  D.auto=vao([[new Float32Array(A),24,[[0,3,gl.FLOAT,false,0],[1,3,gl.FLOAT,false,12]]]],new Uint16Array(ix));D.nauto=ix.length}
 D.fini=1}
// ---------- lumière du matin : 0 nuit bleue, .45 aube, 1 soleil doré, 2 plein jour
const KH=[[0,.36,.45,.66,1,2],{el:[-9,-5,-2.5,1.9,6.2,32],zen:[[.009,.016,.046],[.015,.030,.082],[.034,.062,.155],[.060,.120,.27],[.090,.185,.40],[.11,.26,.62]],hor:[[.028,.044,.092],[.078,.084,.150],[.20,.145,.185],[.30,.21,.20],[.36,.31,.29],[.52,.66,.84]],glow:[[.10,.055,.050],[.50,.19,.10],[1.15,.40,.15],[1.7,.66,.22],[1.25,.66,.28],[.8,.76,.68]],sun:[[0,0,0],[0,0,0],[0,0,0],[3.0,1.25,.42],[5.6,3.05,1.30],[5.4,5.0,4.4]],amb:[[.034,.050,.100],[.055,.074,.145],[.092,.108,.195],[.145,.170,.275],[.20,.245,.36],[.50,.58,.72]],nuit:[1,.95,.80,.40,.12,0],fen:[.30,.34,.32,.22,.10,0],br:[.00034,.00034,.00034,.00028,.00022,.00010],ex:[1.85,1.65,1.42,1.18,1.16,.66],om:[0,0,0,.75,1,1]}];
function heure(h){const K=KH[0];let i=0;while(i<K.length-2&&h>K[i+1])i++;const f=cl((h-K[i])/(K[i+1]-K[i]),0,1),o={};for(const k in KH[1]){const a=KH[1][k][i],b=KH[1][k][i+1];o[k]=Array.isArray(a)?a.map((x,j)=>mix(x,b[j],f)):mix(a,b,f)}return o}
// ---------- caméra : lente traversée face au levant, puis descente vers la place centrale
const AZ=1.12;// direction du soleil levant
function camera(){const por=H>W,a=W/H,q=p,t=TT;const dist=mix(mix(430,820,ss(0,.55,q)),mix(860,560,ss(.90,1,q)),ss(.55,.9,q)),ht=mix(mix(150,265,ss(0,.6,q)),mix(250,138,ss(.90,1,q)),ss(.6,.9,q));
 const os=opt.calme?0:(Math.sin(t*.06+.4)*.20+Math.sin(t*.023)*.10)*(W>H?1:.6),az=AZ+(W>H?.34:.20)*mix(1,.85,q)+os;const d=[Math.sin(az),0,Math.cos(az)];const k=por?1.12:1,D0=dist*k,cx=PX+mix(0,120,ss(.1,.7,q))*(1-ss(.9,1,q)),cz=PZ+mix(0,60,ss(.1,.7,q))*(1-ss(.9,1,q));
 const e=[cx-d[0]*D0,0,cz-d[2]*D0];const sol=D?D.alt(cl(e[0],-HX,HX),cl(e[2],-HY,HY)):8;e[1]=sol+ht*(por?1.18:1)+(opt.calme?0:Math.sin(t*.11)*6);const fov=por?mix(58,66,cl((1/a-1.3)/.9,0,1))*PI/180:(a<1.5?46:40)*PI/180;
 const hz=mix(por?.15:.10,por?.285:.26,ss(.15,.8,q)),pi=Math.atan((1-2*hz)*Math.tan(fov/2));cam={e,d:nor([d[0]*Math.cos(pi),-Math.sin(pi),d[2]*Math.cos(pi)]),fov,h:0};
 let J=0;if(plonge){const u=plonge,f=cl(u.f,0,1);J=ss(.05,.95,f);const g=mix(f*f*(3-2*f),f*f*f*(f*(f*6-15)+10),.5),q0=u.q,rh=Math.pow(1-g,1.7),rv=Math.pow(1-g,1.35),bo=26*Math.sin(PI*Math.min(1,f*1.5))*(1-g);cam.e=[q0[0]+(e[0]-q0[0])*rh,q0[1]+(e[1]-q0[1])*rv+bo,q0[2]+(e[2]-q0[2])*rh];cam.e[1]=Math.max(cam.e[1],(D?D.alt(cam.e[0],cam.e[2]):0)+1.2);
  const vi=nor([0,1,2].map(i=>q0[i]+u.d[i]*26-(i==1?2:0)-cam.e[i])),w1=ss(0,.45,f),w2=ss(.52,.97,f);let d2=nor([0,1,2].map(i=>mix(cam.d[i],vi[i],w1)));cam.d=nor([0,1,2].map(i=>mix(d2[i],u.d[i],w2)));cam.fov=mix(fov,u.fov*PI/180,ss(.3,1,f))}cam.J=J;return cam}
const lie=(P,L)=>{let i=0;for(const n of L){if(!(n in P.u))continue;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,TX[n]);gl.uniform1i(P.u[n],i);i++}return i};
let N=null;// uniformes de l'image en cours
function pose(n){const P=prog[n],u=P.u;gl.useProgram(P.P);for(const k in N.v3)u[k]&&gl.uniform3fv(u[k],N.v3[k]);for(const k in N.v4)u[k]&&gl.uniform4fv(u[k],N.v4[k]);u.uPV&&gl.uniformMatrix4fv(u.uPV,false,N.pv);u.uLum&&gl.uniformMatrix4fv(u.uLum,false,N.lum);u.uInv&&gl.uniformMatrix4fv(u.uInv,false,N.inv);u.uPx&&gl.uniform1f(u.uPx,N.px);lie(P,['uTer','uNais','uBruit','uCarte','uOmb','uArb','uCh']);return u}
function inv(m){const r=new Float32Array(16),a=m,b=[];const s=(i,j)=>a[i]*a[j+0];// inverse générale par cofacteurs
 const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=a,b0=a00*a11-a01*a10,b1=a00*a12-a02*a10,b2=a00*a13-a03*a10,b3=a01*a12-a02*a11,b4=a01*a13-a03*a11,b5=a02*a13-a03*a12,b6=a20*a31-a21*a30,b7=a20*a32-a22*a30,b8=a20*a33-a23*a30,b9=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;const d=1/(b0*b11-b1*b10+b2*b9+b3*b8-b4*b7+b5*b6);
 r[0]=(a11*b11-a12*b10+a13*b9)*d;r[1]=(a02*b10-a01*b11-a03*b9)*d;r[2]=(a31*b5-a32*b4+a33*b3)*d;r[3]=(a22*b4-a21*b5-a23*b3)*d;r[4]=(a12*b8-a10*b11-a13*b7)*d;r[5]=(a00*b11-a02*b8+a03*b7)*d;r[6]=(a32*b2-a30*b5-a33*b1)*d;r[7]=(a20*b5-a22*b2+a23*b1)*d;r[8]=(a10*b10-a11*b8+a13*b6)*d;r[9]=(a01*b8-a00*b10-a03*b6)*d;r[10]=(a30*b4-a31*b2+a33*b0)*d;r[11]=(a21*b2-a20*b4-a23*b0)*d;r[12]=(a11*b7-a10*b9-a12*b6)*d;r[13]=(a00*b9-a01*b7+a02*b6)*d;r[14]=(a31*b1-a30*b3-a32*b0)*d;r[15]=(a20*b3-a21*b1+a22*b0)*d;return r}
function arbres(om){const e=cam.e,d=cam.d,u=pose('arbre');gl.uniform1f(u.uO,om?1:0);gl.bindVertexArray(D.arb);let a=0,n=0,l=0;const C=Math.cos(Math.atan(Math.tan(cam.fov/2)*Math.hypot(1,W/H))+.02),R=N.R;const va=()=>{if(!n)return;const f=D.arbF[l];gl.uniform1i(u.uI,a);gl.drawElementsInstanced(gl.TRIANGLES,f[1],gl.UNSIGNED_SHORT,f[0],n);n=0};
 for(const c of D.cases){const x=c[2]-e[0],y=c[4]+6-e[1],z=c[3]-e[2],L=Math.hypot(x,y,z);let v;if(om)v=Math.hypot(c[2]-N.f[0],c[3]-N.f[2])<R*1.35;else{const k=(x*d[0]+y*d[1]+z*d[2]);v=L<110||(k+60)/L>C}if(!v){va();continue}const q=om||L>(opt.leger?260:430)?1:0;if(n&&(q!=l||a+n!=c[0]))va();if(!n){a=c[0];l=q}n+=c[1]}va()}
function image(){const c=camera(),J=c.J,h=J>0?mix(mix(0,1,p),2,J):p<.4?p/.4*.36:p<.72?mix(.36,.66,(p-.4)/.32):mix(.66,1,ss(.72,1,p)*.6+(p-.72)/.28*.4),L=heure(h);
 const el=L.el*PI/180,az=AZ-J*2.1,so=nor([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]);const intro=opt.calme?1:ss(0,5,TT-tA);
 const FB=D?mix(.004,1.06,p)*ss(1.2,3,TT-tA)-.004:0,FR=D?Math.max(.17*intro,.0)+p*1.35:0;
 const pr=persp(c.fov,W/H,1.2,12000),PV=mul(pr,vue(c.e,c.d));
 // cadre des ombres : ce que la caméra regarde
 const sy=D?D.y0:0,hh=c.e[1]-(D?D.alt(cl(c.e[0],-HX,HX),cl(c.e[2],-HY,HY)):0),R=cl(hh*3.1,150,820),k=R*.86,dh=nor([c.d[0],0,c.d[2]]),f=[c.e[0]+dh[0]*k,sy+16,c.e[2]+dh[2]*k];const ls=[so[0],Math.max(so[1],.035),so[2]],ln=nor(ls),lv=vue([0,0,0],[-ln[0],-ln[1],-ln[2]]);const tx=2*R/TX.ms;let lx=lv[0]*f[0]+lv[4]*f[1]+lv[8]*f[2],ly=lv[1]*f[0]+lv[5]*f[1]+lv[9]*f[2],lz=lv[2]*f[0]+lv[6]*f[1]+lv[10]*f[2];lx=Math.round(lx/tx)*tx;ly=Math.round(ly/tx)*tx;const Z=R*1.5+150,lo=new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-1/Z,0,-lx/R,-ly/R,lz/Z,1]);
 N={pv:PV,inv:inv(PV),lum:mul(lo,lv),f,R,px:CB.h/(2*Math.tan(c.fov/2)),v3:{uOeil:c.e,uSol:so,uZen:L.zen,uHor:L.hor,uGlow:L.glow,uSun:L.sun,uAmbC:L.amb,uAmbS:L.amb.map((x,i)=>x*[.52,.46,.40][i])},v4:{uF:[FR,FB,TT,L.nuit],uQ:[L.fen,L.br,opt.hiver?1:0,L.om],uE:[sy,tx,1.9/TX.ms,opt.calme?0:1-ss(.93,1,p)]}};
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 if(D?.fini&&L.om>0){gl.bindFramebuffer(gl.FRAMEBUFFER,TX.fo);gl.viewport(0,0,TX.ms,TX.ms);gl.clear(gl.DEPTH_BUFFER_BIT);const o=TX.uOmb;TX.uOmb=TX.uOmbV=TX.uOmbV||(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1,1);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t})();gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);const u=pose('bat');gl.uniform1f(u.uO,1);gl.bindVertexArray(D.bat);gl.drawElements(gl.TRIANGLES,D.nbat,gl.UNSIGNED_INT,0);arbres(1);gl.disable(gl.POLYGON_OFFSET_FILL);TX.uOmb=o}
 gl.bindFramebuffer(gl.FRAMEBUFFER,CB.ms);gl.viewport(0,0,CB.w,CB.h);gl.clear(gl.DEPTH_BUFFER_BIT);
 if(D?.sol){pose('sol');gl.bindVertexArray(D.sol);gl.drawElements(gl.TRIANGLES,D.nsol,gl.UNSIGNED_INT,0)}
 if(D?.rue&&prog.rue){const u=pose('rue');gl.uniform2f(u.uX,1,0);gl.bindVertexArray(D.rue);gl.drawElements(gl.TRIANGLES,D.nrue,gl.UNSIGNED_INT,0)}
 if(D?.bat){const u=pose('bat');gl.uniform1f(u.uO,0);gl.bindVertexArray(D.bat);gl.drawElements(gl.TRIANGLES,D.nbat,gl.UNSIGNED_INT,0)}
 if(D?.fini){gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);arbres(0);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);const u=pose('auto');gl.uniform1f(u.uO,0);gl.bindVertexArray(D.auto);gl.drawElementsInstanced(gl.TRIANGLES,D.nauto,gl.UNSIGNED_SHORT,0,D.nc)}
 gl.depthFunc(gl.LEQUAL);pose('ciel');gl.bindVertexArray(TX.vide);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 if(D?.rue&&prog.rue){const u=pose('rue');gl.uniform2f(u.uX,1.2,9);gl.bindVertexArray(D.rue);gl.drawElements(gl.TRIANGLES,D.nrue,gl.UNSIGNED_INT,0)}
 if(D?.lampe&&prog.lampe){pose('lampe');gl.bindVertexArray(D.lampe);gl.drawArrays(gl.POINTS,0,D.nlampe)}
 if(D?.fini){pose('feu');gl.bindVertexArray(TX.vide);gl.drawArraysInstanced(gl.POINTS,0,8,D.nc)}
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 const n=CB.n;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,CB.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,n[0].b);gl.blitFramebuffer(0,0,CB.w,CB.h,0,0,CB.w,CB.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
 gl.bindVertexArray(TX.vide);gl.activeTexture(gl.TEXTURE0);let P=prog.bas;gl.useProgram(P.P);gl.uniform1i(P.u.uS,0);for(let i=1;i<n.length;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,n[i].b);gl.viewport(0,0,n[i].w,n[i].h);gl.bindTexture(gl.TEXTURE_2D,n[i-1].t);gl.uniform4f(P.u.uB,1/n[i-1].w,1/n[i-1].h,i==1?1.05/L.ex:0,0);gl.drawArrays(gl.TRIANGLES,0,3)}
 P=prog.haut;gl.useProgram(P.P);gl.uniform1i(P.u.uS,0);gl.enable(gl.BLEND);for(let i=n.length-1;i>1;i--){gl.bindFramebuffer(gl.FRAMEBUFFER,n[i-1].b);gl.viewport(0,0,n[i-1].w,n[i-1].h);gl.bindTexture(gl.TEXTURE_2D,n[i].t);gl.uniform4f(P.u.uB,1/n[i].w,1/n[i].h,.82,0);gl.drawArrays(gl.TRIANGLES,0,3)}gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,CB.w,CB.h);P=prog.fin;gl.useProgram(P.P);gl.uniform4f(P.u.uF,FR,FB,TT,L.nuit);gl.uniform1i(P.u.uS,0);gl.uniform1i(P.u.uL,1);gl.bindTexture(gl.TEXTURE_2D,n[0].t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,n[1].t);
 const s=[0,1,2,3].map(i=>PV[i]*(c.e[0]+so[0]*9e3)+PV[4+i]*(c.e[1]+Math.max(so[1],.0)*9e3)+PV[8+i]*(c.e[2]+so[2]*9e3)+PV[12+i]);const vis=s[3]>0?ss(1.6,.8,Math.abs(s[0]/s[3]))*L.om:0;gl.uniform4f(P.u.uB,.16,L.ex*(1-0*J),0,W/H);gl.uniform4f(P.u.uR,s[0]/s[3]*.5+.5,s[1]/s[3]*.5+.5,vis,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)}
// ---------- cadence
let gen=null,dernier=0,durees=[];const suite=f=>self.requestAnimationFrame?requestAnimationFrame(f):setTimeout(()=>f(performance.now()),16);
function boucle(t){if(fini)return;suite(boucle);if(calme||fige)return;const raw=t-dernier;if(raw<9)return;dernier=t;const dt=Math.min(.1,raw/1000);TT+=dt;
 // la progression affichée rejoint la vraie sans à-coup
 const v=(cible-p)*1.6;vp+=(cl(v,0,.30)-vp)*Math.min(1,dt*3);p=Math.min(cible,p+vp*dt);if(cible>=1&&p>.9995)p=1;
 if(plonge){plonge.f+=dt/plonge.s;if(plonge.f>=1&&!plonge.dit){plonge.dit=1;postMessage('dedans')}}
 try{if(gen&&gen.next().done)gen=null;image()}catch(e){echec(e);return}if(!vivant){vivant=1;postMessage('vivant')}
 if(D?.fini&&!plonge&&raw<200){durees.push(raw);if(durees.length>45){const m=durees.sort((a,b)=>a-b)[30];durees=[];if(m>21&&ech>.55){ech*=.84;cibles()}}}}
function echec(e){fini=true;postMessage('echec '+(e&&e.message||e));libere()}
function libere(){fini=true;try{for(const n in prog)gl.deleteProgram(prog[n].P);gl?.getExtension('WEBGL_lose_context')?.loseContext();if(cv){cv.width=cv.height=1}}catch(e){}D=null;CB=null}
self.onmessage=({data:m})=>{try{
 if(m.toile){cv=m.toile;opt=m.opt;W=m.w;H=m.h;p=cible=m.p||0;TT=m.t||0;tA=m.t?-9:0;gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)return echec('pas de WebGL2');const i=gl.getExtension('WEBGL_debug_renderer_info'),nom=i?String(gl.getParameter(i.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|software|basic render/i.test(nom)&&!opt.force)return echec('carte graphique absente');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!fini)echec('contexte perdu')});base();cibles();if(opt.force)fige=opt.fige?{}:null;suite(boucle)}
 else if(fini)return;else if(m.bin){if(!tA)tA=TT||.001;gen=construit(m.bin)}
 else if('p'in m)cible=Math.max(cible,Math.min(1,m.p));
 else if(m.taille){if(m.taille[0]!=W||m.taille[1]!=H){[W,H]=m.taille;cibles()}}
 else if('calme'in m)calme=m.calme;
 else if(m.plonge){plonge={...m.plonge,f:0}}
 else if(m.fige){fige=m.fige;if(gen){while(!gen.next().done);gen=null}const f=()=>{if(D&&!D.carte)return setTimeout(f,20);p=cible=m.fige.p;TT=m.fige.t;tA=TT-9;if(m.fige.plonge)plonge=m.fige.plonge;const a=performance.now();image();gl.finish();postMessage('fige '+Math.round(performance.now()-a)+' '+(D?D.info:'')+' err'+gl.getError())};f()}
 else if(m.fin){libere();postMessage('fin');close()}
}catch(e){echec(e)}};
}
window.ouvrier=ouvrier;// ---------- côté page : progression, titre, bouton, passage dans le jeu
const D=document,$=q=>D.querySelector(q),Q=location.search,doux=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches||/[?&]tel/.test(Q);
const boite=$('#entree');if(!boite)return;if(touch)D.body.classList.add('tactile');const essai=/[?&]entree=force/.test(Q),robot=navigator.webdriver&&!essai;
const hiver=(()=>{let v='';try{v=localStorage.getItem('plessis-saison')||''}catch(e){}if(/[?&]hiver/.test(Q))v='hiver';if(/[?&]ete/.test(Q))v='ete';if(v)return v=='hiver';const d=new Date(),n=(d.getMonth()+1)*100+d.getDate();return n>=1118||n<=325})();
// la page d'attente de l'application et le jeu se suivent : la ville reprend là où elle en était
let p0=0,t1=0;try{const r=JSON.parse(sessionStorage.getItem('plessis-entree')||'null');sessionStorage.removeItem('plessis-entree');if(r&&Date.now()-r[2]<9000){p0=Math.min(.5,r[0]);t1=r[1]}}catch(e){}
const t2=performance.now();let W=null,url=null,toile=null,p=p0,mort=false,bin=null,plein=false,calme=false;
const taille=()=>{const w=boite.clientWidth||innerWidth,h=boite.clientHeight||innerHeight,m=touch?1.05e6:2.4e6,d=Math.min(devicePixelRatio||1,2,Math.sqrt(m/(w*h)));return[Math.round(w*d),Math.round(h*d)]};
const dit=m=>{try{W?.postMessage(m)}catch(e){}};
const charge=fetch(new URL('img/entree.bin',D.baseURI)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});charge.catch(()=>{});
function lance(){if(robot)return repli();let c=$('#ville');if(!c||!c.transferControlToOffscreen||!self.Worker)return repli();try{url=URL.createObjectURL(new Blob(['('+ouvrier+')()'],{type:'text/javascript'}));W=new Worker(url);const o=c.transferControlToOffscreen(),[w,h]=taille();
 W.onerror=()=>repli();W.onmessage=({data:m})=>{if(m=='vivant')boite.classList.add('vit');else if(/^echec/.test(m)){console.info('entrée : '+m);repli()}else if(m=='dedans')quitte();else if(m=='fin')tue();else if(/^fige/.test(m))window.FIGE=(window.FIGE||0)+1};
 let leger=touch;try{leger=touch&&(window.PLESSIS_APP?.gen||2)<3}catch(e){}
 W.postMessage({toile:o,w,h,p:p0,t:t1,opt:{hiver,leger,calme:doux,ombre:leger?1536:2048,ms:4,force:essai,fige:/[?&]fige/.test(Q)}},[o]);charge.then(b=>{if(W)W.postMessage({bin:b.slice(0)})}).catch(()=>repli())}catch(e){repli()}}
const tue=()=>{if(!W)return;W.terminate();W=null;if(url)URL.revokeObjectURL(url);url=null};
addEventListener('resize',()=>{const[w,h]=taille();dit({taille:[w,h]})});
// ---------- repli sans carte graphique ou sans OffscreenCanvas : la même ville à plat, animée par le navigateur seul
let plan=null;function repli(){if(plan||mort)return;tue();boite.classList.add('repli');$('#ville')?.remove();plan=D.createElement('div');plan.className='plan';plan.innerHTML='<div class="tour"><canvas></canvas><canvas></canvas><i></i></div>';const jour=D.createElement('div');jour.className='jour';boite.append(jour,plan);if(robot)boite.classList.add('robot');avance(p);
 charge.then(buf=>{if(mort||!plan)return;const V=new DataView(buf),U=new Uint8Array(buf),nb=V.getUint16(4,true),nr=V.getUint16(6,true),sec=[];let o=44;for(let i=0;i<8;i++){sec.push(o);o+=V.getUint32(12+i*4,true)}let q;const va=()=>{let v=0,s=0,b;do{b=U[q++];v|=(b&127)<<s;s+=7}while(b&128);return v&1?-(v+1)/2:v/2};
  const[a,b]=plan.querySelectorAll('canvas');for(const c of[a,b]){c.width=1500;c.height=1200}const k=1500/2560,X=x=>(x*.2+1280)*k,Y=y=>(1024-y*.2)*k;let g=a.getContext('2d');g.lineCap=g.lineJoin='round';const L=[[],[],[],[]];q=sec[4];
  for(let i=0;i<nr;i++){const n=U[q],c=U[q+1]&3;let x=V.getInt16(q+7,true),y=V.getInt16(q+9,true);q+=11;const l=[[X(x),Y(y)]];for(let j=1;j<n;j++){x+=va();y+=va();l.push([X(x),Y(y)])}L[c].push(l)}
  for(const[f,w,s]of[['rgba(255,150,60,.16)',3.2,1],['#ffc27a',1,1]])[3,2,1,0].forEach(c=>{g.strokeStyle=f;g.globalAlpha=[1,.85,.55,.18][c];g.lineWidth=w*[4.2,3,1.9,1][c];g.beginPath();for(const l of L[c])l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()});
  g=b.getContext('2d');q=sec[3];for(let i=0;i<nb;i++){const n=U[q],G=U[q+1]&3,h=U[q+4]/5;q+=6+(G?2:0);let x=V.getInt16(q,true),y=V.getInt16(q+2,true);q+=4;const l=[[X(x),Y(y)]];for(let j=1;j<n;j++){x+=va();y+=va();l.push([X(x),Y(y)])}const e=Math.min(9,h*.45);for(const[dy,f]of[[0,'#c98a52'],[-e*.5,'#7d6f74'],[-e,i%7?'#a9b4cc':'#ffd9a0']]){g.fillStyle=f;g.beginPath();l.forEach((p,j)=>j?g.lineTo(p[0],p[1]+dy):g.moveTo(p[0],p[1]+dy));g.fill()}}boite.classList.add('vit')}).catch(()=>boite.classList.add('vit'))}
// ---------- progression réelle : jeu.js écrit la largeur de #bar et le texte de #go, on ne fait que les lire
const go=$('#go'),bar=$('#bar i'),et=$('#etape'),pc=$('#pct');
const ETAPES={'Le terrain':.43,'Les rues':.46,'Les bâtiments':.50,'Les clôtures':.60,'Les commerces':.64,'Les arbres et les haies':.68,'Les terrasses':.75,'Les véhicules':.77,'Les habitants':.81,'Les derniers réglages':.85,'Les voitures':.90,'Réglage pour ton appareil':.985};
function avance(v,nom){const n=window.ENTREE_PART?window.ENTREE_PART*v:p0+(1-p0)*v;if(n>p)p=n;boite.style.setProperty('--p',p);const f=D.documentElement;f.style.setProperty('--route',Math.max(v,0));if(pc)pc.textContent=Math.round(Math.max(v,0)*100)+' %';if(nom&&et&&et.textContent!=nom){et.textContent=nom;et.classList.remove('neuf');void et.offsetWidth;et.classList.add('neuf')}dit({p})}
let vu=0;function lit(){if(mort||!go)return;const t=go.textContent.trim(),nom=t.replace(/…$/,'').replace(/\s*\d+\s*%$/,'');let m;
 if(!go.disabled){if(!plein){plein=true;calmer(false);avance(1,nom);D.body.classList.add('pret')}return}
 if((m=/^Chargement (\d+)/.exec(t)))vu=Math.max(vu,.42*Math.min(1,m[1]/99)),avance(vu,'Téléchargement');
 else if((m=/^Les habitants (\d+)/.exec(t)))vu=Math.max(vu,.92+.06*m[1]/100),avance(vu,nom);
 else if(nom in ETAPES){vu=Math.max(vu,ETAPES[nom]);avance(vu,nom);if(nom.startsWith('Réglage'))calmer(true)}
 else if(nom&&nom!='Chargement'){et&&(et.textContent=t);if(/Recharge|3D/.test(t))D.body.classList.add('panne')}}
// pendant la mesure de la carte graphique par le jeu, la ville ne calcule plus rien : l'image continue d'avancer, portée par le navigateur
function calmer(v){if(v==calme)return;calme=v;dit({calme:v});boite.classList.toggle('calme',v)}
if(go)new MutationObserver(lit).observe(go,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});
// ---------- entrée dans la ville : la caméra rejoint exactement celle du jeu
const intro=$('#intro');function entre(){if(mort)return;calmer(false);let J=null;try{const c=window.jeu.cam;c.updateMatrixWorld();const m=c.matrixWorld.elements;J={q:[m[12],m[13],m[14]],d:[-m[8],-m[9],-m[10]],fov:c.fov,s:1.7}}catch(e){}
 if(W&&!doux&&J){dit({plonge:J});setTimeout(()=>boite.classList.add('fond'),1250);setTimeout(quitte,2600)}else{boite.classList.add('fond');setTimeout(quitte,600)}}
function quitte(){if(mort)return;boite.classList.add('fond');setTimeout(()=>{mort=true;dit({fin:1});setTimeout(tue,300);boite.remove();plan=null},480)}
if(intro)new MutationObserver(()=>{if(intro.hidden)entre()}).observe(intro,{attributes:true,attributeFilter:['hidden']});
// ---------- panneau : réglages, commandes, crédits
const fe=$('#feuille');if(fe){let b0=null;const ferme=()=>{fe.hidden=true;b0?.focus({preventScroll:true})};D.querySelectorAll('#menu [data-f]').forEach(b=>b.onclick=()=>{b0=b;fe.hidden=false;fe.querySelectorAll('section').forEach(s=>s.hidden=s.dataset.f!=b.dataset.f);fe.querySelector('.corps').scrollTop=0;fe.querySelector('.ferme').focus({preventScroll:true})});fe.addEventListener('click',e=>{if(e.target==fe||e.target.closest('.ferme'))ferme()});addEventListener('keydown',e=>{if(e.key=='Escape'&&!fe.hidden){e.stopPropagation();ferme()}},true)}
lance();if(!t1&&!p0)D.body.classList.add('debut');avance(0);lit();
window.ENTREE={avance,dit,entre,quitte,get p(){return p},get actif(){return!!W},garde(){try{sessionStorage.setItem('plessis-entree',JSON.stringify([p,t1+(performance.now()-t2)/1000,Date.now()]))}catch(e){}}};
})();
