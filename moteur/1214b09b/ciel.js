// Ciel : diffusion de la lumière dans l'atmosphère (air, brume, ozone) et nuages en volume calculés d'avance
import * as T from 'three';
import {image} from './monde.js';
const BR=[5.8e-6,13.5e-6,33.1e-6],BO=[.65e-6,1.88e-6,.085e-6],RT=6371e3,RA=6431e3;
const prof=(h,c)=>c?Math.exp(-h/1200):Math.exp(-h/8000),oz=h=>Math.max(0,1-Math.abs(h-25e3)/15e3);
function sortie(y,mu,R){return -y*mu+Math.sqrt(Math.max(0,y*y*(mu*mu-1)+R*R))}
// épaisseur traversée vers le soleil depuis l'altitude h
function vers(h,mu,tr){const y=RT+h;if(mu<0&&y*y*(1-mu*mu)<RT*RT)return null;const L=sortie(y,mu,RA),n=10;let a=0,m=0,o=0;for(let i=0;i<n;i++){const t=L*((i+.5)/n)**2,dt=L*(2*i+1)/n/n,k=Math.sqrt(y*y+t*t+2*y*t*mu)-RT;a+=prof(k)*dt;m+=prof(k,1)*dt;o+=oz(k)*dt}return BR.map((b,c)=>Math.exp(-(b*a+4.4e-6*tr*m+BO[c]*o)))}
export const couleurSoleil=(e,tr=1,h=0)=>vers(h,Math.sin(e),tr)||[0,0,0];
const LU=64,LV=48;
export function creeCiel(petit){const D=new Uint16Array(LU*LV*2*4),lut=new T.DataTexture(D,LU,LV*2,T.RGBAFormat,T.HalfFloatType);lut.minFilter=lut.magFilter=T.LinearFilter;lut.wrapS=lut.wrapT=T.ClampToEdgeWrapping;
 const nu={},u={lut:{value:lut},sd:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color()},am:{value:new T.Color()},n:{value:0},t:{value:0},n0:{value:null},n1:{value:null},mx:{value:1},di:{value:1},op:{value:1},gris:{value:0},top:{value:new T.Color()},hor:{value:new T.Color()},ec:{value:0}};
 const hz=new T.Color(),moy=new T.Color();let eA=9,tA=9,nA=9;const G=1/12;
 // table : lumière diffusée par l'air et par la brume, selon la hauteur et l'écart au soleil
 function calcule(e,tr){eA=e;tA=tr;const ms=Math.sin(e),cs=Math.cos(e);moy.setRGB(0,0,0);const jr=Math.min(1,Math.max(0,(ms-.12)/.28));let W=0;for(let j=0;j<LV;j++){const q=j/(LV-1),el=q*q*1.5707,me=Math.sin(Math.max(.0015,el)),ce=Math.cos(el);for(let i=0;i<LU;i++){const az=i/(LU-1)*Math.PI,mu=me*ms+ce*cs*Math.cos(az),L=sortie(RT+30,me,RA),n=18;let a=0,m=0,o=0;const R=[0,0,0],M=[0,0,0];for(let k=0;k<n;k++){const t=L*((k+.5)/n)**2,dt=L*(2*k+1)/n/n,y=Math.sqrt((RT+30)**2+t*t+2*(RT+30)*t*me),h=y-RT,ds=((RT+30)*ms+t*mu)/y,dr=prof(h),dm=prof(h,1);a+=dr*dt;m+=dm*dt;o+=oz(h)*dt;const S=vers(h,ds,tr),S2=vers(h,Math.max(.12,ds),tr);for(let c=0;c<3;c++){const V=Math.exp(-(BR[c]*a+4.4e-6*tr*m+BO[c]*o)),s=S?S[c]:0,sm=Math.pow(S2[c],.55)*Math.min(1,Math.max(0,(ds+.12)*5));const pr=.0597*(1+mu*mu);R[c]+=V*BR[c]*dr*dt*(s*pr+sm*.036)+V*4e-6*tr*dm*dt*sm*.034;M[c]+=V*4e-6*tr*dm*dt*s}}
   {const a=Math.exp(-el*7)*.78*jr,b=Math.exp(-el*2.6)*jr,z=Math.exp(-el*4)*(1-jr);for(const V of[R,M]){const g=V[0]*.3+V[1]*.5+V[2]*.2;V[0]=(V[0]+(g*.92-V[0])*a)*(1+.045*b+.07*z);V[1]=(V[1]+(g-V[1])*a)*(1-.050*b-.13*z);V[2]=(V[2]+(g*1.11-V[2])*a)*(1+.02*b-.06*z)}}
   const I=20;const p=(j*LU+i)*4,p2=((j+LV)*LU+i)*4;for(let c=0;c<3;c++){D[p+c]=T.DataUtils.toHalfFloat(R[c]*I);D[p2+c]=T.DataUtils.toHalfFloat(M[c]*I)}D[p+3]=D[p2+3]=15360;const w=me*ce*q;moy.r+=R[0]*I*w;moy.g+=R[1]*I*w;moy.b+=R[2]*I*w;W+=w;if(j==5&&i==LU>>1)hz.setRGB(R[0]*I,R[1]*I,R[2]*I)}}moy.multiplyScalar(1/W);lut.needsUpdate=true}
 const M=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D lut,n0,n1;uniform vec3 sd,sc,am,top,hor;uniform float n,t,mx,di,op,gris,ec;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// opacité en pleine définition (deux tiers du bas), lumière du soleil et du ciel côte à côte au-dessus ; un seul canal en mémoire
vec3 nua(sampler2D s,vec2 q){q.x=fract(q.x);float y=clamp(q.y,.0008,.9992),x=(1.+q.x*2046.)/4096.,z=.666667+clamp(q.y,.0016,.9984)/3.;float l=texture2D(s,vec2(x,z)).r,a=texture2D(s,vec2(x+.5,z)).r;return vec3(l*l*4.,a*a,texture2D(s,vec2(q.x,y*.666667)).r);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),el=asin(min(y,1.)),q=sqrt(el/1.570796);float az=acos(clamp(dot(normalize(v.xz+1e-5),normalize(sd.xz+1e-5)),-1.,1.))/3.14159265;vec2 lu=vec2(az*${((LU-1)/LU).toFixed(5)}+${(.5/LU).toFixed(5)},(q*${LV-1}.+.5)/${LV*2}.);vec3 R=texture2D(lut,lu).rgb,M=texture2D(lut,lu+vec2(0.,.5)).rgb;float mu=dot(v,sd);float g=.78,ph=.0796*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.8+.012;vec3 c=R+M*ph;
 c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.80,.90,1.0),gris);vec3 nu_=mix(hor,top,pow(y,.48));c=mix(c,nu_,smoothstep(.45,.85,n));
 float a=atan(v.x,v.z)/6.2831853+t*.000035;vec3 k=nua(n1,vec2(a,q));if(mx<1.)k=mix(nua(n0,vec2(a,q)),k,mx);if(k.z>.01&&k.z<.99){vec2 f=vec2(a*1400.,q*620.);float b=ns(f)*.6+ns(f*2.3+9.)*.4-.5;k.z=clamp(k.z+b*.95*k.z*(1.-k.z),0.,1.);}k.z*=op;float loin=smoothstep(.0,.16,el);k.z*=smoothstep(.004,.05,el);
 // voile de cirrus très haut
 vec2 p=v.xz/(y+.16);p=vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6);float ci=0.;if(y>.05&&gris<.9&&n<.9&&k.z<.95){float h0=ns(p*.7+4.);vec2 w=p+vec2(h0,-h0)*.6;float g=ns(w*.55+t*.002);if(g>.22){float h1=ns(w*1.6+2.);ci=ns(w*vec2(1.1,3.4)+h1*1.8)*.62+ns(w*vec2(2.3,11.)+h1*3.4)*.38;ci=smoothstep(.22,1.02,ci*(.45+1.05*g))*smoothstep(.22,.80,g)*smoothstep(.05,.45,y)*.42*(1.-gris)*(1.-.75*n);}}if(ci>0.){vec3 cc=sc*.50*(1.+2.*pow(max(mu,0.),12.))+am*vec3(.36,.38,.42);c=mix(c,cc*max(1.,max(c.r/max(cc.r,.001),c.b/max(cc.b,.001))),ci);}
 float so=smoothstep(.99995,.999972,mu)*di;if(n>.5){float r=length(v-sd)/.0125;so=0.;if(r<1.){float cr=ns(v.xz*420.)*.5+ns(v.xy*900.)*.5;c+=vec3(.95,.96,1.)*(.9+.9*cr)*di*smoothstep(1.,.93,r)*3.2;}c+=vec3(.5,.6,.9)*exp(-r*.35)*.10*di;}c+=sc*so*90.*(1.-k.z*.96)+sc*pow(max(mu,0.),700.)*.9*di*(1.-k.z*.7);
 vec3 cl=(k.x*sc*.74+k.y*am*vec3(.94,1.,1.10))*mix(vec3(1.+.55*gris),vec3(.66,.84,1.22),smoothstep(.45,.85,n));cl=mix(c*.9+cl*.25,cl,mix(.35,1.,loin));c=mix(c,cl,k.z);
 if(n>.5){vec2 w=v.xz/(y+.3)*170.;float st=step(.9972,h(floor(w)))*smoothstep(.45,.1,length(fract(w)-.5));c+=st*(1.-k.z)*(n-.5)*2.2*(.4+.6*h(floor(w)+3.))*smoothstep(.05,.3,v.y);}
 if(ec>0.){c+=vec3(.75,.8,1.)*ec*(.25+k.y);}
 gl_FragColor=vec4(max(c,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const o=new T.Mesh(new T.SphereGeometry(2600,48,28),M);o.frustumCulled=false;o.renderOrder=900;
 const charge=i=>nu[i]||(nu[i]=image('img/nv'+i+'.webp').then(im=>{const t=new T.Texture(im);t.format=T.RedFormat;t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}));
 let cible=-1;return{o,u,hz,moy,
  // choisit les nuages d'un moment : fondu entre les deux ciels
  async nuages(i){if(cible==i)return;cible=i;const t=await charge(i);if(cible!=i)return;if(!u.n1.value){u.n0.value=u.n1.value=t;u.mx.value=1}else{u.n0.value=u.n1.value;u.n1.value=t;u.mx.value=0}},
  pas(dt){if(u.mx.value<1){u.mx.value=Math.min(1,u.mx.value+dt*.5);if(u.mx.value==1){const g=u.n0.value=u.n1.value;for(const i in nu)nu[i].then(t=>{if(t!=g&&t!=u.n1.value&&i!=cible){t.dispose();delete nu[i]}})}}},
  regle(a,e,tr,n,gris){const c=Math.cos(e);u.sd.value.set(Math.sin(a)*c,Math.sin(e),Math.cos(a)*c);u.n.value=n;u.gris.value=gris;if(Math.abs(e-eA)>.012||Math.abs(tr-tA)>.05)calcule(n>.6?.3:e,tr);const s=couleurSoleil(e,tr,1600);u.sc.value.setRGB(s[0],s[1],s[2]).multiplyScalar(n>.6?.10:1.5*(1-gris*.6));u.am.value.copy(moy).lerp(new T.Color(.62,.66,.72),.35+gris*.4).multiplyScalar(n>.6?.05:.95)}}}
