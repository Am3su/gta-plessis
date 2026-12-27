// Lumière et image : soleil en deux cascades d'ombres à pénombre réelle, lumière indirecte, rais de soleil,
// reflets sur sol mouillé, accumulation dans le temps, flou de vitesse, halos et étalonnage
import * as T from 'three';
export const TOUCH=matchMedia('(pointer:coarse)').matches||/[?&]tel/.test(location.search);
// téléphone : rendu « fluide » (matières simples) ou « cinéma » (mêmes matières et même lumière que sur ordinateur) ; si le précédent essai a planté, retour au fluide
let ci=0;try{if(TOUCH&&(/[?&]cine/.test(location.search)||!/[?&]fluide/.test(location.search)&&localStorage.getItem('plessis-image')!='fluide')){if(localStorage.getItem('plessis-essai')){const u=localStorage.getItem('plessis-image')!='cine';ci=u?1:-1;localStorage.setItem('plessis-image',u?'cine':'fluide');localStorage.removeItem('plessis-essai')}else{ci=1;localStorage.setItem('plessis-essai','1');addEventListener('pagehide',()=>localStorage.removeItem('plessis-essai'))}}}catch(e){}
export const CINE=ci==1,RATE=ci==-1,PETIT=TOUCH&&!CINE;
// qualité « ultra » : d'office sur un ordinateur puissant et sur un iPhone récent ; plus de rayons, plus de végétation, plus loin ; l'écran d'accueil permet de changer
export const ULTRA=!PETIT&&(()=>{if(/[?&]ultra/.test(location.search))return true;let q=null;try{q=localStorage.getItem('plessis-image')}catch(e){}if(q=='ultra')return true;if(q=='cine')return false;if(TOUCH){if(q)return false;const v=/OS (\d+)_|Version\/(\d+)/.exec(navigator.userAgent);return/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&+(v?.[1]||v?.[2]||0)>=18&&(devicePixelRatio||1)>=2}try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'';g.getExtension('WEBGL_lose_context')?.loseContext();return/Apple|RTX|RX ?[67]\d{3}|RX ?9\d{3}|Radeon Pro|Arc/.test(n)}catch(e){return false}})();
export const PRES=PETIT?27:ULTRA?TOUCH?40:58:CINE?36:52,LOIN=TOUCH?170:270;
const RTN=ULTRA?TOUCH?30:44:TOUCH?18:30,RTR=ULTRA?'.55':TOUCH?'.32':'.45',RTC=ULTRA?'1.11':TOUCH?'1.24':'1.15',GD=ULTRA?5:3,GS=ULTRA?8:5;
// ---------- réglages communs à toutes les matières : occlusion et lumière rebondie de l'image précédente, eau au sol
const vide1=(r,g,b,a)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,a]),1,1);t.needsUpdate=true;return t};
export const GL={zgA:{value:vide1(0,0,0,255)},zgB:{value:vide1(255,255,255,255)},zgM:{value:new T.Matrix4()},zgK:{value:new T.Vector4()},zgE:{value:new T.Vector4()},zgH:{value:vide1(0,0,0,255)}};
// ---------- lancer de rayons : chaque surface brillante envoie un rayon dans la scène et prend la vraie couleur de ce qu'il touche
export const RAYON=`
#ifndef RAYON_DEF
#define RAYON_DEF
vec4 rtLance(vec3 P,vec3 R,float ru){if(zgK.w<.5)return vec4(0.);float z=max(.1,-P.z),j=fract(52.9829189*fract(dot(gl_FragCoord.xy+zgK.y*5.588238,vec2(.06711056,.00583715)))),j2=fract(52.9829189*fract(dot(gl_FragCoord.yx+zgK.y*3.217,vec2(.06711056,.00583715))));
 if(ru>.03){float a=j*6.2831853,r=ru*ru*.75*sqrt(j2/(1.02-j2)*.30);vec3 t=normalize(cross(R,abs(R.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(R,t);R=normalize(R+(t*cos(a)+b*sin(a))*min(r,.45));}
 vec4 A=zgM*vec4(P+R*(.015+z*.0015),1.),D=zgM*vec4(R,0.);float pas=max(.05,z*.028),x=pas*(.25+j2);
 for(int i=0;i<${RTN};i++){vec4 q=A+D*x;if(q.w<.12)break;vec2 v=q.xy/q.w*.5+.5;if(v.x<.002||v.x>.998||v.y<.002||v.y>.998)break;float s=texture2D(zgB,v).z*400.,g=q.w-s;
  if(g>0.&&s<390.&&g<pas*2.+.10+q.w*.012){float lo=x-pas,hi=x;for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec4 c=A+D*m;vec2 u=c.xy/c.w*.5+.5;if(c.w-texture2D(zgB,u).z*400.>0.){hi=m;v=u;}else lo=m;}
   vec2 m=smoothstep(vec2(0.),vec2(.09),v)*smoothstep(vec2(0.),vec2(.09),1.-v);return vec4(min(texture2D(zgH,v).rgb,vec3(14.)),m.x*m.y);}
  pas*=${RTC};x+=pas;}
 return vec4(0.);}
#endif
`;

{const P=T.Material.prototype,base=function(s){Object.assign(s.uniforms,GL)};Object.defineProperty(P,'onBeforeCompile',{configurable:true,get(){return this._av||base},set(f){const g=function(s,r){Object.assign(s.uniforms,GL);f.call(this,s,r)};g.toString=()=>f.toString();this._av=g}})}
const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
{const C=T.ShaderChunk,i=C.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),j=C.lights_fragment_begin.search(/#endif\s*#if \( NUM_RECT_AREA_LIGHTS > 0 \)/);
 if(i<0||j<0)console.warn('éclairage : version de three inattendue');else{const old=C.lights_fragment_begin.slice(i,j+6);
 // le même soleil éclaire une fois ; l'ombre fine près du joueur se fond dans une ombre large qui couvre tout le quartier
 C.lights_fragment_begin=C.lights_fragment_begin.slice(0,i).replace('vec3 geometryPosition = - vViewPosition;',`vec3 geometryPosition = - vViewPosition;
 if(zgK.x>.5){vec4 gq=zgM*vec4(-vViewPosition,1.);vec2 gu=gq.xy/gq.w*.5+.5;if(gq.w>0.&&gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.){vec4 gb=texture2D(zgB,gu);float gk=1.-smoothstep(.05,.15,abs(gb.z*400.-gq.w)/(gq.w+.4));zgI=mix(zgI,vec4(texture2D(zgA,gu).rgb,gb.x),gk);zgC=mix(1.,gb.y,gk);}}`)+`#if NUM_DIR_LIGHTS > 1
 {DirectionalLight dl=directionalLights[0];getDirectionalLightInfo(dl,directLight);
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
 if(receiveShadow){DirectionalLightShadow a=directionalLightShadows[0],b=directionalLightShadows[1];vec3 ca=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w,cb=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;vec2 m=min(ca.xy,1.-ca.xy);float k=smoothstep(.0,.10,min(m.x,m.y))*step(ca.z,1.);
  float oa=k>0.?(zgK.z>.5?ombreFine(directionalShadowMap[0],a.shadowBias,ca):getShadow(directionalShadowMap[0],a.shadowMapSize,1.,a.shadowBias,a.shadowRadius,vDirectionalShadowCoord[0])):1.,ob=k<1.?getShadow(directionalShadowMap[1],b.shadowMapSize,1.,b.shadowBias,1.5,vDirectionalShadowCoord[1]):1.;
  directLight.color*=mix(ob,oa,k)*zgC;vec2 q=(cb.xy-.5)*${(LOIN*2/1000).toFixed(4)}+vec2(b.shadowRadius,b.shadowIntensity);directLight.color*=nuages(q);}
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
`+old.slice(old.indexOf('\n')+1)+C.lights_fragment_begin.slice(j+6);
 // lumière du ciel à l'ombre : moins bleue, comme l'œil et l'appareil photo la corrigent
 {const a='iblIrradiance += getIBLIrradiance( geometryNormal );';if(C.lights_fragment_maps.includes(a))C.lights_fragment_maps=C.lights_fragment_maps.replace(a,'{vec3 qi=getIBLIrradiance(geometryNormal);iblIrradiance+=mix(qi,vec3(dot(qi,vec3(.27,.62,.11))),.56);}');else console.warn('lumière du ciel : version de three inattendue');
  // une matière rugueuse ne renvoie pas un ciel bleu pur : ses creux se font de l'ombre et mêlent le ciel aux façades
  const b='radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );';if(C.lights_fragment_maps.includes(b))C.lights_fragment_maps=C.lights_fragment_maps.replace(b,'{vec3 qr=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);float kr=smoothstep(.35,.85,material.roughness);radiance+=mix(qr,vec3(dot(qr,vec3(.27,.62,.11))),.65*kr)*(1.-.35*kr);\n#if defined( STANDARD ) && !defined( SANS_RAYON )\nif(zgK.w>.5&&material.roughness<'+RTR+'){vec4 rt=rtLance(-vViewPosition,reflect(-geometryViewDir,geometryNormal),material.roughness);radiance=mix(radiance,rt.rgb,rt.a*(1.-smoothstep('+RTR+'*.7,'+RTR+',material.roughness)));}\n#endif\n}')}
 C.lights_pars_begin=C.lights_pars_begin+`
#ifndef GI_DEF
#define GI_DEF
uniform sampler2D zgA,zgB,zgH;uniform highp mat4 zgM;uniform highp vec4 zgK,zgE;vec4 zgI=vec4(0.,0.,0.,1.);float zgC=1.,zEau=0.;
#endif
`+RAYON;
 C.aomap_fragment=C.aomap_fragment+`
#if defined( STANDARD ) && defined( RE_IndirectDiffuse )
{vec3 al=material.diffuseColor;float o=zgI.a;vec3 a=2.0404*al-.3324,b=-4.7951*al+.6417,c=2.7552*al+.6903;vec3 om=max(vec3(o),((o*a+b)*o+c)*o);reflectedLight.indirectDiffuse*=om;reflectedLight.indirectDiffuse+=al*zgI.rgb;float nv=saturate(dot(geometryNormal,geometryViewDir));float so=saturate(pow(nv+o,exp2(-16.*material.roughness-1.))-1.+o);reflectedLight.indirectSpecular*=so;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=so;
#endif
}
#endif
`;
 // sol mouillé : la part à remplacer par un vrai reflet est notée dans la transparence, inutilisée par les surfaces opaques
 C.opaque_fragment=C.opaque_fragment+`
#if defined( STANDARD ) && defined( OPAQUE )
if(zgK.x>.5)gl_FragColor.a=1.-zEau;
#endif
`;
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment+`
#ifndef OMBRE_DEF
#define OMBRE_DEF
float hN(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}
float nuages(vec2 q){float n=bN(q*5.)*.62+bN(q*11.+7.)*.26+bN(q*29.)*.12;return mix(1.,mix(.38,.05,zgE.w),smoothstep(.60-zgE.w,.76-zgE.w*.7,n));}
// pénombre : nette au contact, douce à mesure que l'objet s'éloigne du sol, comme sous un vrai soleil
float ombreFine(sampler2D m,float bias,vec3 p){p.z+=bias;if(p.z>1.)return 1.;vec3 dx=dFdx(p),dy=dFdy(p);float de=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(de)>1e-14?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/de:vec2(0.);float gl=length(g),gm=${(PRES*2/410*2.2).toFixed(4)};if(gl>gm)g*=gm/gl;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+zgK.y*5.588238,vec2(.06711056,.00583715))))*6.2831853,s=0.,n=0.;const float U=${(1/(PRES*2)).toFixed(6)};
 for(int i=0;i<${ULTRA?12:8};i++){float a=j+float(i)*2.39996,r=sqrt((float(i)+.5)/${ULTRA?12:8}.)*.30*U;vec2 o=vec2(cos(a),sin(a))*r;float d=unpackRGBAToDepth(texture2D(m,p.xy+o));if(d<p.z+min(0.,dot(g,o))-.00012){s+=d;n+=1.;}}
 if(n<.5)return 1.;float r=clamp((p.z-s/n)*410.*.0125,.020,.30)*U,q=0.;
 for(int i=0;i<${ULTRA?24:14};i++){float a=j+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r*sqrt((float(i)+.5)/${ULTRA?24:14}.);q+=step(p.z+clamp(dot(g,o),-.0014,.0014)-r*.10,unpackRGBAToDepth(texture2D(m,p.xy+o)));}
 return q/${ULTRA?24:14}.;}
#endif
`}}
// matière mate : éclairage physique complet sur ordinateur, version légère sur téléphone
// véhicules proches : textures en pleine définition, rendues à la mémoire quand on s'éloigne
const FIN=new Map();let finT=0;
export function affine(cle,ts,urls,max=5){const t=performance.now();const f0=FIN.get(cle);if(f0){f0.vu=t;return}if(!CINE||t-finT<650)return;finT=t;const f={vu:t,ts,p:ts.map(x=>x.image)};FIN.set(cle,f);Promise.all(urls.map(async u=>{const im=new Image();im.src=u;await im.decode();return im})).then(I=>{I.forEach((im,i)=>{ts[i].dispose();ts[i].image=im;ts[i].needsUpdate=true})}).catch(()=>{});
 if(FIN.size>max){const v=[...FIN].filter(e=>e[0]!=cle).sort((a,b)=>a[1].vu-b[1].vu)[0];if(v&&t-v[1].vu>2500){v[1].ts.forEach((x,i)=>{x.dispose();x.image=v[1].p[i];x.needsUpdate=true});FIN.delete(v[0])}}}
export const Mate=PETIT?T.MeshLambertMaterial:T.MeshStandardMaterial;
export const VENT_GLSL=`float rafale(vec2 p,float t){return clamp(.42+.36*sin(p.x*.045+p.y*.031-t*.85)*sin(p.x*.019-p.y*.034+t*.41+1.7)+.30*sin(p.x*.11-p.y*.07-t*1.9+2.),0.,1.);}`;
// ---------- reflets et lumière d'ambiance pris sur place : la rue autour du joueur éclaire et se reflète dans les objets
export function creeSonde(ren,scene,o={}){const N=o.n||128,rc=new T.WebGLCubeRenderTarget(N,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cc=new T.CubeCamera(.4,1100,rc),pg=new T.PMREMGenerator(ren);cc.coordinateSystem=ren.coordinateSystem;cc.updateCoordinateSystem();let f=9,rp=null;
 const face=i=>{const k=GL.zgK.value.x,sm=ren.shadowMap.needsUpdate,z=GL.zgK.value.z;GL.zgK.value.x=GL.zgK.value.z=0;ren.shadowMap.needsUpdate=false;const r=o.avant?.();rc.texture.generateMipmaps=i==5;ren.setRenderTarget(rc,i);ren.render(scene,cc.children[i]);ren.setRenderTarget(null);rc.texture.generateMipmaps=true;o.apres?.(r);GL.zgK.value.x=k;GL.zgK.value.z=z;ren.shadowMap.needsUpdate=sm};
 const fin=()=>{const r=pg.fromCubemap(rc.texture,rp);rp=r;return r.texture};
 return{cube:rc.texture,get env(){return rp?.texture},get occupe(){return f<7},lance(p){cc.position.copy(p);cc.updateMatrixWorld(true);f=0},pas(){if(f<6)face(f++);else if(f==6){f=7;fin();return true}return false},tout(p){this.lance(p);while(f<6)face(f++);f=7;fin()}}}
// ---------- image finale
const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',QV3='out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function creeImage(ren,U){
 let w=1,h=1,w0=1,h0=1,ok=true,R=null,fr=0,neuf=1,expo=0;const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
 const V=v=>({value:v}),M4=()=>V(new T.Matrix4());
 const O={uD:V(null),uC:V(null),uA:V(null),uN:V(null),uH:V(null),uB1:V(null),uB2:V(null),uB3:V(null),uE:V(null),uV:V(null),uQ:V(null),m0:V(null),m1:V(null),M0:M4(),M1:M4(),px:V(new T.Vector2()),pi:M4(),pr:M4(),vi:M4(),pv:M4(),cw:M4(),bi:M4(),bm:M4(),bs:V(new T.Vector4()),nf:V(new T.Vector2()),sv:V(new T.Vector3()),sw:V(new T.Vector3()),dir:V(new T.Vector2()),t:V(0),fr:V(0),gr:V(1),nuit:V(0),soleil:V(1),sc:V(new T.Color()),hz:V(new T.Color()),br:V(new T.Vector4(.0009,.6,0,0)),al:V(.1),mb:V(0),de:V(0),ey:V(new T.Vector3()),rx:V(new T.Vector2()),jt:V(new T.Vector2()),ex:V(1),nt:V(.18)};
 const mk=(f,o={})=>new T.ShaderMaterial({uniforms:O,vertexShader:QV,fragmentShader:f,depthTest:false,depthWrite:false,blending:T.NoBlending,...o}),mk3=f=>mk(f,{glslVersion:T.GLSL3,vertexShader:QV3});
 const COR=`uniform sampler2D uD,uC,uA,uN,uH,uB1,uB2,uB3,uE,uV,m0,m1;uniform samplerCube uQ;uniform vec2 px,nf,dir;uniform mat4 pi,pr,vi,pv,cw,bi,bm,M0,M1;uniform vec4 bs,br;uniform vec3 sv,sw,sc,hz,ey;uniform float t,fr,gr,nuit,soleil,al,mb,de,ex,nt;uniform vec2 rx,jt;
 ${IGN}float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
 vec3 posd(vec2 v,float d){vec4 p=pi*vec4(v*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
 // position dans l'image d'avant ; le véhicule ou le corps du joueur a son propre mouvement
 vec3 avant(vec2 v,float d){vec4 W=vi*vec4(v*2.-1.,d*2.-1.,1.);W/=W.w;if(bs.w>.5&&d<1.){vec3 l=abs((bi*W).xyz);if(l.x<bs.x&&l.y<bs.y&&l.z<bs.z)W=bm*W;}vec4 q=pv*W;return vec3(q.xy/q.w*.5+.5,q.w);}`;
 const COM='varying vec2 u;'+COR+'vec3 pos(vec2 v){return posd(v,texture2D(uD,v).x);}',COM3='precision highp float;in vec2 u;layout(location=0) out highp vec4 oA;layout(location=1) out highp vec4 oB;'+COR+'vec3 pos(vec2 v){return posd(v,texture(uD,v).x);}';
 // occlusion et lumière rebondie : l'horizon de chaque pixel est balayé, ce qui le cache lui renvoie sa couleur ; plus l'ombre de contact
 const mGI=mk3(COM3+`void main(){float d0=texture(uD,u).x;if(d0>=1.){oA=vec4(0.);oB=vec4(1.);return;}vec3 P=posd(u,d0);vec2 e=px;
  vec3 l=pos(u-vec2(e.x,0.)),r=pos(u+vec2(e.x,0.)),b=pos(u-vec2(0.,e.y)),h=pos(u+vec2(0.,e.y));vec3 dx=abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,dy=abs(b.z-P.z)<abs(h.z-P.z)?P-b:h-P;vec3 N=normalize(cross(dx,dy));
  float ja=ign(gl_FragCoord.xy+fr*5.588),jb=ign(gl_FragCoord.yx+31.+fr*3.217),z=-P.z,Rw=clamp(1.3+.10*z,1.3,${ULTRA?'12.':'7.'});vec2 K=vec2(pr[0][0],pr[1][1])*.5*Rw/z;K*=min(1.,.24/max(K.x,K.y));vec3 E=vec3(0.);float A=0.;
  for(int i=0;i<${GD};i++){float a=(float(i)+ja)*${(Math.PI/GD).toFixed(7)};vec2 D=vec2(cos(a),sin(a))*K;for(int s=0;s<2;s++){float m=0.;if(s==1)D=-D;for(int k=0;k<${GS};k++){float f=(float(k)+.15+.85*jb)/${GS}.;f*=f;vec2 v=u+D*f+sign(D)*px;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)break;vec3 Q=pos(v)-P;float L=length(Q),c=(dot(N,Q)/max(L,1e-4)-.03-.0015*z/max(L,.05))*(1.-smoothstep(.45*Rw,Rw,L));if(c>m){float g=c*c-m*m;m=c;A+=g;E+=min(texture(uC,v).rgb,vec3(5.))*g;}}}}
  A/=${2*GD}.;E/=${2*GD}.;float c=1.;
  if(z<40.&&sv.y>-2.){float Lg=.12+.013*z;for(int i=0;i<10;i++){vec3 Q=P+N*.010*(1.+z*.07)+sv*Lg*(float(i)+.15+ja)*.5;vec4 k=pr*vec4(Q,1.);vec2 v=k.xy/k.w*.5+.5;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)break;float g=pos(v).z-Q.z;if(g>.010+.0006*z&&g<.20+.02*z){c=mix(.10,1.,float(i)/12.);break;}}c=mix(c,1.,smoothstep(24.,40.,z));}
  oA=vec4(E,1.);oB=vec4(1.-A,c,lz(d0)/400.,1.);}`);
 const mGT=mk3(COM3+`void main(){vec4 a=texture(uA,u),b=texture(uN,u);oA=a;oB=b;float d=texture(uD,u).x;if(d>=1.||de>.5)return;vec3 q=avant(u,d);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return;vec4 g=texture(uB2,q.xy);float k=1.-smoothstep(.03,.09,abs(g.z*400.-q.z)/(q.z+.3));vec4 f=texture(uB1,q.xy);vec2 v=(q.xy-u)/px;k*=mix(.92,.80,min(1.,length(v)*.05));oA=vec4(mix(a.rgb,f.rgb,k),1.);oB=vec4(mix(b.xy,g.xy,vec2(k,k*.82)),b.z,1.);}`);
 const mGF=mk3(COM3+`void main(){vec4 a=texture(uA,u),b=texture(uN,u);if(b.z>=1.){oA=a;oB=b;return;}vec4 A=a,B=b;float W=1.,z=b.z*400.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){if((i==0&&j==0)||abs(i)+abs(j)>3)continue;vec2 v=u+vec2(float(i),float(j))*dir;vec4 g=texture(uN,v);float w=exp(-abs(g.z*400.-z)/(.04+z*.018)-.18*float(i*i+j*j));A+=texture(uA,v)*w;B.xy+=g.xy*w;W+=w;}oA=A/W;oB=vec4(B.xy/W,b.z,1.);}`);
 // rais de soleil : l'air éclairé entre l'œil et le décor, marché dans les deux cartes d'ombre
 const mVo=mk(`#include <packing>
 `+COM+`float eclaire(vec3 p){vec3 a=(M0*vec4(p,1.)).xyz;if(a.x>.02&&a.x<.98&&a.y>.02&&a.y<.98&&a.z<1.)return step(a.z-.0004,unpackRGBAToDepth(texture2D(m0,a.xy)));vec3 b=(M1*vec4(p,1.)).xyz;if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.&&b.z<1.)return step(b.z-.0008,unpackRGBAToDepth(texture2D(m1,b.xy)));return 1.;}
 void main(){float d=texture2D(uD,u).x;vec4 W=vi*vec4(u*2.-1.,min(d,.99999)*2.-1.,1.);vec3 r=W.xyz/W.w-ey;float L=length(r);r/=L;L=min(L,240.);float j=ign(gl_FragCoord.xy+fr*5.588),s=0.,p0=0.;for(int i=0;i<${ULTRA?30:16};i++){float f=(float(i)+j)/${ULTRA?30:16}.,x=L*f*sqrt(f);vec3 p=ey+r*x;s+=eclaire(p)*(x-p0)*exp(-br.x*x)*exp(-max(0.,p.y-ey.y+8.)*.035);p0=x;}gl_FragColor=vec4(s,0.,0.,1.);}`);
 // assemblage : reflets du sol mouillé, brume et rais de soleil
 const mCo=mk(COM+`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 void main(){vec4 c4=texture2D(uC,u);vec3 c=c4.rgb;float d=texture2D(uD,u).x;vec4 W=vi*vec4(u*2.-1.,min(d,.99999)*2.-1.,1.);W/=W.w;vec3 r=W.xyz-ey;float L=length(r);r/=L;
  float e=1.-c4.a;if(d<1.&&e>.004){vec3 P=posd(u,d);float z=-P.z;float j=ign(gl_FragCoord.xy+fr*5.588),j2=ign(gl_FragCoord.yx+fr*7.13);float ru=mix(.030,.004,smoothstep(.10,.55,e));vec3 n=normalize(vec3((j-.5)*ru,1.,(j2-.5)*ru));vec3 Rw=reflect(r,n);Rw.y=abs(Rw.y);vec3 Rv=normalize((vec4(Rw,0.)*cw).xyz);vec3 q=textureLod(uQ,Rw,1.5).rgb;
   float pas=max(.10,z*.035),x=pas*(.3+j);bool ok=false;vec2 v=u;for(int i=0;i<${ULTRA?56:34};i++){vec3 Q=P+Rv*x;if(Q.z>-.05)break;vec4 k=pr*vec4(Q,1.);v=k.xy/k.w*.5+.5;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)break;float dq=texture2D(uD,v).x;float g=-lz(dq)-Q.z;if(g>0.&&g<pas*2.6+.15&&dq<1.){float a=x-pas,b=x;for(int m=0;m<4;m++){float y=(a+b)*.5;vec3 S=P+Rv*y;vec4 kk=pr*vec4(S,1.);vec2 vv=kk.xy/kk.w*.5+.5;if(-lz(texture2D(uD,vv).x)-S.z>0.){b=y;v=vv;}else a=y;}ok=true;break;}pas*=1.12;x+=pas;}
   if(ok){vec2 m=smoothstep(vec2(0.),vec2(.08),v)*smoothstep(vec2(0.),vec2(.08),1.-v);q=mix(q,min(texture2D(uC,v).rgb,vec3(8.)),m.x*m.y);}
   c+=q*e;}
  float mu=dot(r,sw),v=texture2D(uV,u).r,Lb=min(L,1400.);float ph=.55/pow(max(1.42-1.18*mu,.06),1.5)*.30+.10;
  float bh=exp(-max(0.,(ey.y+r.y*min(Lb,300.)*.5)-ey.y)*.012),tr=exp(-br.x*Lb*bh);if(d>=1.)tr=1.;
  c=c*tr+hz*(1.-tr)*br.y+sc*ph*v*br.x*br.z;gl_FragColor=vec4(max(c,0.),1.);}`);
 // accumulation : chaque image profite des précédentes, sans traînée
 const mTA=mk(COM+`vec3 y(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 iy(vec3 c){vec3 r=vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);r=max(r,0.);return r/max(1.-max(r.r,max(r.g,r.b)),1e-3);}
 vec3 doux(vec2 v){vec2 s=v/px,c=floor(s-.5)+.5,f=s-c;vec2 a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),g=f*(.5+f*(2.-1.5*f)),k=f*f*(-.5+.5*f),bg=b+g,o=(c+g/bg)*px,o0=(c-1.)*px,o3=(c+2.)*px;vec3 r=texture2D(uH,vec2(o.x,o0.y)).rgb*bg.x*a.y+texture2D(uH,vec2(o0.x,o.y)).rgb*a.x*bg.y+texture2D(uH,o).rgb*bg.x*bg.y+texture2D(uH,vec2(o3.x,o.y)).rgb*k.x*bg.y+texture2D(uH,vec2(o.x,o3.y)).rgb*bg.x*k.y;float W=bg.x*a.y+a.x*bg.y+bg.x*bg.y+k.x*bg.y+bg.x*k.y;return max(r/W,0.);}
 void main(){vec2 c0=(floor((u-jt)/rx)+.5)*rx;vec3 m1_=vec3(0.),m2=vec3(0.),k=vec3(0.);float dm=2.,W=0.,wm=0.;vec2 dv=c0;for(int i=-1;i<2;i++)for(int n=-1;n<2;n++){vec2 v=c0+vec2(float(i),float(n))*rx,e=(v+jt-u)/rx;vec3 s=y(texture2D(uC,v).rgb);float w=exp(-2.4*dot(e,e));k+=s*w;W+=w;wm=max(wm,w);m1_+=s;m2+=s*s;float d=texture2D(uD,v).x;if(d<dm){dm=d;dv=v;}}k/=W;m1_/=9.;vec3 sg=sqrt(max(m2/9.-m1_*m1_,0.));if(de>.5){gl_FragColor=vec4(iy(k),1.);return;}
  vec3 q=avant(dv,dm);vec2 v=u+q.xy-dv-jt;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.){gl_FragColor=vec4(iy(k),1.);return;}vec3 h=y(doux(v)),b=sg*1.25+1e-4,o=h-m1_,x=abs(o/b);float mx=max(x.x,max(x.y,x.z));if(mx>1.)h=m1_+o/mx;float vit=length((v-u)/px);float a=mix(al,.20,min(1.,vit*.03))*(.18+1.05*wm);a=mix(a,.35,smoothstep(1.5,6.,mx)*.6);gl_FragColor=vec4(iy(mix(h,k,a)),1.);}`);
 // flou de vitesse : seulement en roulant, jamais sur le véhicule du joueur
 const mMB=mk(COM+`void main(){float d=texture2D(uD,u).x;vec3 c=texture2D(uC,u).rgb;vec4 W=vi*vec4(u*2.-1.,d*2.-1.,1.);W/=W.w;vec3 l=abs((bi*W).xyz);if(l.x<bs.x&&l.y<bs.y&&l.z<bs.z&&d<1.){gl_FragColor=vec4(c,1.);return;}vec4 q=pv*W;vec2 v=(u-(q.xy/q.w*.5+.5))*mb;float L=length(v/px);v*=min(1.,28./max(L,1e-3));if(L<1.){gl_FragColor=vec4(c,1.);return;}float j=ign(gl_FragCoord.xy+fr*5.588)-.5,s=1.;for(int i=0;i<9;i++){vec2 p=u+v*((float(i)+.5+j)/9.-.5);float dp=texture2D(uD,p).x;vec4 Q=vi*vec4(p*2.-1.,dp*2.-1.,1.);vec3 lp=abs((bi*(Q/Q.w)).xyz);if(lp.x<bs.x&&lp.y<bs.y&&lp.z<bs.z&&dp<1.)continue;c+=texture2D(uC,p).rgb;s+=1.;}gl_FragColor=vec4(c/s,1.);}`);
 // halos : hautes lumières étalées sur trois tailles
 const mBr=mk(COM+`void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 q=min(texture2D(uC,u+o).rgb,vec3(14.));c+=q/(1.+max(q.r,max(q.g,q.b))*.25);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.3,3.2,l),dot(c,vec3(.25,.6,.15)));}`);
 const mGa=mk(COM+`void main(){vec4 c=texture2D(uC,u)*.227;float w[4];w[0]=.1946;w[1]=.1216;w[2]=.0540;w[3]=.0162;for(int i=0;i<4;i++){vec2 o=dir*(float(i)+1.);c+=(texture2D(uC,u+o)+texture2D(uC,u-o))*w[i];}gl_FragColor=c;}`);
 // l'œil s'habitue à la lumière
 const mEx=mk(COM+`void main(){float s=0.,W=0.;for(int i=0;i<10;i++)for(int k=0;k<7;k++){vec2 v=(vec2(float(i),float(k))+.5)/vec2(10.,7.);float w=1.-.6*length(v-.5);s+=log(max(texture2D(uC,v).a,.004))*w;W+=w;}float l=exp(s/W),c=mix(.30,.075,nuit),e=clamp(pow(c/l,.55),.70,1.75);float p=texture2D(uE,vec2(.5)).r;gl_FragColor=vec4(de>.5||!(p>0.)?e:mix(p,e,.035),0.,0.,1.);}`);
 const mFi=mk(COM+`
 void main(){vec2 e=px;vec3 c=texture2D(uC,u).rgb;
  // netteté adaptative
  vec3 n=texture2D(uC,u+vec2(0.,e.y)).rgb,s=texture2D(uC,u-vec2(0.,e.y)).rgb,o=texture2D(uC,u-vec2(e.x,0.)).rgb,es=texture2D(uC,u+vec2(e.x,0.)).rgb;vec3 mn=min(c,min(min(n,s),min(o,es))),mx=max(c,max(max(n,s),max(o,es)));vec3 am=sqrt(clamp(min(mn,2.-mx)/max(mx,vec3(1e-3)),0.,1.));vec3 wk=-am*nt;c=max((c+(n+s+o+es)*wk)/(1.+4.*wk),0.);
  c+=texture2D(uB1,u).rgb*.12+texture2D(uB2,u).rgb*.10+texture2D(uB3,u).rgb*.09;c*=texture2D(uE,vec2(.5)).r;
  c*=ex;c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),smoothstep(1.5,9.,max(c.r,max(c.g,c.b)))*.35);{const float m=.22,l0=.312,S0=.532;vec3 w0=1.-smoothstep(vec3(0.),vec3(m),c),w2=step(vec3(S0),c),w1=1.-w0-w2;vec3 T_=m*pow(c/m,vec3(1.22)),S=1.-.468*exp(-2.1368*(c-S0));c=T_*w0+c*w1+S*w2;}gl_FragColor=vec4(c,1.);
  // étalonnage : ombres légèrement froides, hautes lumières chaudes, contraste de film
  vec3 g=gl_FragColor.rgb;float L=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(L),g,mix(.82,1.04,smoothstep(.01,.38,L)));g=mix(g*vec3(.975,.995,1.035),g*vec3(1.012,1.0,.982),smoothstep(.02,.65,L));vec2 v=u-.5;g*=1.-dot(v,v)*.30;gl_FragColor.rgb=max(g,0.);
  #include <colorspace_fragment>
  float b=fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb+=b*.011*gr;}`,{toneMapped:false});
 const cibles=()=>{const o={depthBuffer:false,type:T.HalfFloatType,generateMipmaps:false},dt=new T.DepthTexture(w,h,T.UnsignedIntType);dt.format=T.DepthFormat;const a=w>>1,b=h>>1,t=(W,H,p={})=>new T.WebGLRenderTarget(Math.max(2,W),Math.max(2,H),{...o,...p});const gg=()=>t(a,b,{count:2});const N=[];for(let i=0;i<3;i++)for(let k=0;k<2;k++)N.push(t(w0>>(2+i),h0>>(2+i)));return{rt:new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,depthTexture:dt}),g:gg(),h:[gg(),gg()],f:[gg(),gg()],vo:t(a,b,{format:T.RedFormat}),co:t(w,h),ta:[t(w0,h0),t(w0,h0)],mb:t(w0,h0),ex:[t(2,2,{type:T.HalfFloatType}),t(2,2,{type:T.HalfFloatType})],B:N}};
 const vide=()=>{if(!R)return;R.rt.depthTexture.dispose();for(const v of Object.values(R))for(const r of Array.isArray(v)?v:[v])r.dispose();R=null;GL.zgK.value.x=GL.zgK.value.z=0};
 function taille(W,H,e){W=Math.max(2,Math.floor(W));H=Math.max(2,Math.floor(H));const a=Math.max(2,Math.round(W*e/2)*2),b=Math.max(2,Math.round(H*e/2)*2);if(R&&W==w0&&H==h0&&a==w&&b==h)return;vide();w0=W;h0=H;w=a;h=b;R=cibles();neuf=2}
 const passe=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(sc,cam)};const sz=new T.Vector2(),pvA=new T.Matrix4(),pvC=new T.Matrix4(),bA=new T.Matrix4(),v3=new T.Vector3(),eA=new T.Vector3(1e9,0,0);let objA=null;const hal=(i,b)=>{let x=0,f=1/b;while(i>0){x+=f*(i%b);i=Math.floor(i/b);f/=b}return x};
 return{vide,GL,get R(){return R},get actif(){return ok},coupe(){neuf=2},rendre(scene,camera,sol,op={}){ren.getDrawingBufferSize(sz);taille(sz.x,sz.y,op.ech||1);fr=(fr+1)%1024;
  // caméra décalée d'une fraction de pixel : l'accumulation reconstruit les détails plus fins que l'écran
  camera.updateMatrixWorld();if(camera.position.distanceToSquared(eA)>64)neuf=Math.max(neuf,1);eA.copy(camera.position);const pvN=pvC.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).clone();if(neuf)pvA.copy(pvN);const k=1+fr%32,jx=hal(k,2)-.5,jy=hal(k,3)-.5;camera.setViewOffset(w,h,jx,jy,w,h);O.jt.value.set(jx/w,-jy/h);O.rx.value.set(1/w,1/h);O.ex.value=ren.toneMappingExposure*(op.expo||1);O.nt.value=w<w0*.85?.21:.18;
  const K=GL.zgK.value;K.set(neuf?0:1,fr%64,op.ombres?1:0,neuf?0:1);GL.zgH.value=R.ta[0].texture;GL.zgA.value=R.f[1].textures[0];GL.zgB.value=R.f[1].textures[1];GL.zgM.value.multiplyMatrices(pvA,camera.matrixWorld);if(neuf){K.x=0}
  ren.setRenderTarget(R.rt);ren.render(scene,camera);K.x=0;K.z=0;K.w=0;ren.shadowMap.needsUpdate=false;
  O.uD.value=R.rt.depthTexture;O.uC.value=R.rt.texture;O.pi.value.copy(camera.projectionMatrixInverse);O.pr.value.copy(camera.projectionMatrix);O.vi.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);O.cw.value.copy(camera.matrixWorld);O.pv.value.copy(pvA);O.ey.value.copy(camera.position);O.nf.value.set(camera.near,camera.far);O.sv.value.copy(sol).transformDirection(camera.matrixWorldInverse);O.sw.value.copy(sol);if(op.dedans)O.sv.value.y=-9;O.nuit.value=op.nuit||0;O.soleil.value=op.dedans||op.nuit>.6?0:1;O.t.value=(O.t.value+7.13)%311;O.fr.value=fr%64;O.de.value=neuf?1:0;O.uQ.value=op.cube||O.uQ.value;
  // mouvement propre du joueur
  const b=op.corps;if(b){O.bs.value.set(b.x,b.y,b.z,1);v3.setFromMatrixPosition(b.m);if(objA!=b.o){bA.copy(b.m);objA=b.o}O.bi.value.copy(b.m).invert();if(b.c)O.bi.value.premultiply(new T.Matrix4().makeTranslation(0,-b.c,0));O.bm.value.multiplyMatrices(bA,new T.Matrix4().copy(b.m).invert());bA.copy(b.m)}else{O.bs.value.w=0;O.bs.value.x=-1;objA=null}
  // lumière indirecte à demi-définition
  const hw=1/(w>>1),hh=1/(h>>1);O.px.value.set(1/w,1/h);passe(mGI,R.g);const[ha,hb]=R.h;O.px.value.set(hw,hh);O.uA.value=R.g.textures[0];O.uN.value=R.g.textures[1];O.uB1.value=ha.textures[0];O.uB2.value=ha.textures[1];passe(mGT,hb);R.h=[hb,ha];O.uA.value=hb.textures[0];O.uN.value=hb.textures[1];O.dir.value.set(hw,hh);passe(mGF,R.f[0]);O.uA.value=R.f[0].textures[0];O.uN.value=R.f[0].textures[1];O.dir.value.set(hw*2.3,hh*2.3);passe(mGF,R.f[1]);
  // air, reflets, accumulation
  const L=op.lum;if(L&&!op.dedans&&L[0].shadow.map&&L[1].shadow.map){O.m0.value=L[0].shadow.map.texture;O.m1.value=L[1].shadow.map.texture;O.M0.value.copy(L[0].shadow.matrix);O.M1.value.copy(L[1].shadow.matrix);O.br.value.set(op.brume??.0009,1,1,0);O.sc.value.copy(L[0].color).multiplyScalar(L[0].intensity);O.hz.value.copy(op.horizon);passe(mVo,R.vo)}else O.br.value.set(0,0,0,0);O.uV.value=R.vo.texture;
  O.uC.value=R.rt.texture;O.px.value.set(1/w,1/h);passe(mCo,R.co);O.px.value.set(1/w0,1/h0);O.uC.value=R.co.texture;O.uH.value=R.ta[0].texture;O.al.value=op.al??.085;passe(mTA,R.ta[1]);R.ta.reverse();let im=R.ta[0];
  if(op.vitesse>.05&&!neuf){O.uC.value=im.texture;O.mb.value=op.vitesse;passe(mMB,R.mb);im=R.mb}
  const B=R.B;O.uC.value=im.texture;passe(mBr,B[0]);let src=B[0];for(let i=0;i<3;i++){const a=B[i*2],b=B[i*2+1];if(i){O.uC.value=src.texture;O.dir.value.set(1/a.width,0);passe(mGa,a)}O.uC.value=a.texture;O.dir.value.set(1.3/a.width,0);passe(mGa,b);O.uC.value=b.texture;O.dir.value.set(0,1.3/a.height);passe(mGa,a);src=a}
  O.uC.value=B[4].texture;O.uE.value=R.ex[0].texture;passe(mEx,R.ex[1]);R.ex.reverse();O.uE.value=R.ex[0].texture;O.uB1.value=B[0].texture;O.uB2.value=B[2].texture;O.uB3.value=B[4].texture;O.uC.value=im.texture;O.px.value.set(1/w0,1/h0);passe(mFi,null);
  camera.clearViewOffset();pvA.copy(pvN);if(neuf)neuf--}}}
