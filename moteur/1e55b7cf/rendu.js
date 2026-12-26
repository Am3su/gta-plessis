// Lumière et image : soleil en deux cascades d'ombres, ombres de nuages, occlusion ambiante, halos et étalonnage
import * as T from 'three';
export const PETIT=matchMedia('(pointer:coarse)').matches||/[?&]tel/.test(location.search),PRES=PETIT?27:52,LOIN=PETIT?170:270;
// ---------- le même soleil éclaire une fois ; l'ombre fine près du joueur se fond dans une ombre large qui couvre tout le quartier
{const C=T.ShaderChunk,i=C.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),j=C.lights_fragment_begin.search(/#endif\s*#if \( NUM_RECT_AREA_LIGHTS > 0 \)/);
 if(i<0||j<0)console.warn('éclairage : version de three inattendue');else{const old=C.lights_fragment_begin.slice(i,j+6);
 C.lights_fragment_begin=C.lights_fragment_begin.slice(0,i)+`#if NUM_DIR_LIGHTS > 1
 {DirectionalLight dl=directionalLights[0];getDirectionalLightInfo(dl,directLight);
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
 if(receiveShadow){DirectionalLightShadow a=directionalLightShadows[0],b=directionalLightShadows[1];vec3 ca=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w,cb=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;vec2 m=min(ca.xy,1.-ca.xy);float k=smoothstep(.0,.10,min(m.x,m.y))*step(ca.z,1.);
  float oa=k>0.?getShadow(directionalShadowMap[0],a.shadowMapSize,1.,a.shadowBias,a.shadowRadius,vDirectionalShadowCoord[0]):1.,ob=k<1.?getShadow(directionalShadowMap[1],b.shadowMapSize,1.,b.shadowBias,1.5,vDirectionalShadowCoord[1]):1.;
  directLight.color*=mix(ob,oa,k);vec2 q=(cb.xy-.5)*${(LOIN*2/1000).toFixed(4)}+vec2(b.shadowRadius,b.shadowIntensity);directLight.color*=nuages(q);}
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
`+old.slice(old.indexOf('\n')+1)+C.lights_fragment_begin.slice(j+6);
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment+`
float hN(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}
float nuages(vec2 q){float n=bN(q*5.)*.62+bN(q*11.+7.)*.26+bN(q*29.)*.12;return mix(1.,.38,smoothstep(.60,.76,n));}
`}}
// matière mate : éclairage physique complet sur ordinateur, version légère sur téléphone
export const Mate=PETIT?T.MeshLambertMaterial:T.MeshStandardMaterial;
export const VENT_GLSL=`float rafale(vec2 p,float t){return clamp(.42+.36*sin(p.x*.045+p.y*.031-t*.85)*sin(p.x*.019-p.y*.034+t*.41+1.7)+.30*sin(p.x*.11-p.y*.07-t*1.9+2.),0.,1.);}`;
// ---------- image finale
const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function creeImage(ren,U){
 let w=1,h=1,ok=true,rt=null,rA=null,rF=null,B=[];const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
 const O={uD:{value:null},uC:{value:null},uA:{value:null},uB1:{value:null},uB2:{value:null},uB3:{value:null},px:{value:new T.Vector2()},pi:{value:new T.Matrix4()},pr:{value:new T.Matrix4()},nf:{value:new T.Vector2()},sv:{value:new T.Vector3()},dir:{value:new T.Vector2()},ao:{value:1},t:{value:0},gr:{value:1},chaud:{value:0},soleil:{value:1}};
 const mk=(f,o={})=>new T.ShaderMaterial({uniforms:O,vertexShader:QV,fragmentShader:f,depthTest:false,depthWrite:false,...o});
 const COM=`varying vec2 u;uniform sampler2D uD,uC,uA,uB1,uB2,uB3;uniform vec2 px,nf,dir;uniform mat4 pi,pr;uniform vec3 sv;uniform float ao,t,gr,chaud,soleil;
 float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
 vec3 pos(vec2 v){float d=texture2D(uD,v).x;vec4 p=pi*vec4(v*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}`;
 // occlusion ambiante en espace écran (12 directions) et ombre de contact vers le soleil
 const mAO=mk(COM+`
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){float d0=texture2D(uD,u).x;if(d0>=1.){gl_FragColor=vec4(1.,1.,1.,1.);return;}vec3 P=pos(u);vec2 e=px;
  vec3 l=pos(u-vec2(e.x,0.)),r=pos(u+vec2(e.x,0.)),b=pos(u-vec2(0.,e.y)),h=pos(u+vec2(0.,e.y));vec3 dx=abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,dy=abs(b.z-P.z)<abs(h.z-P.z)?P-b:h-P;vec3 N=normalize(cross(dx,dy));
  float R=clamp(.55+.035*-P.z,.55,2.6),a0=ign(gl_FragCoord.xy)*6.2832,s=0.,W=0.;vec2 sc=vec2(pr[0][0],pr[1][1])*.5*R/-P.z;sc=min(sc,vec2(.16));float bi=.015+.0012*-P.z;
  for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,a=a0+float(i)*2.39996;vec2 v=u+vec2(cos(a),sin(a))*sc*sqrt(f);if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)continue;vec3 S=pos(v)-P;float d=length(S),c=max(0.,dot(N,S/max(d,1e-4))-bi/max(d,.02)-.03);s+=c*smoothstep(1.,.2,d/(R*1.15));W+=1.;}
  float o=clamp(1.-s/max(W,1.)*2.5,0.,1.);float c=1.;
  if(-P.z<34.&&sv.y>-2.){float L=.10+.012*-P.z,j=ign(gl_FragCoord.xy+17.);for(int i=0;i<9;i++){vec3 Q=P+N*.012*(1.+-P.z*.06)+sv*L*(float(i)+.3+j)*.55;vec4 k=pr*vec4(Q,1.);vec2 v=k.xy/k.w*.5+.5;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)break;float z=pos(v).z-Q.z;if(z>.012&&z<.22+.02*-P.z){c=mix(.25,1.,float(i)/9.);break;}}c=mix(c,1.,smoothstep(20.,34.,-P.z));}
  gl_FragColor=vec4(o,c,lz(d0)/400.,1.);}`);
 const mFl=mk(COM+`void main(){vec4 c=texture2D(uA,u);float z=c.z,W=1.;vec2 s=c.xy;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(uA,u+dir*float(i));float w=exp(-abs(q.z-z)*400./(.12+z*400.*.03))*(1.-abs(float(i))*.18);s+=q.xy*w;W+=w;}gl_FragColor=vec4(s/W,z,1.);}`);
 // halos : hautes lumières étalées sur trois tailles
 const mBr=mk(COM+`void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 q=min(texture2D(uC,u+o).rgb,vec3(14.));c+=q/(1.+max(q.r,max(q.g,q.b))*.25);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.15,2.6,l),1.);}`);
 const mGa=mk(COM+`void main(){vec3 c=texture2D(uC,u).rgb*.227;float w[4];w[0]=.1946;w[1]=.1216;w[2]=.0540;w[3]=.0162;for(int i=0;i<4;i++){vec2 o=dir*(float(i)+1.);c+=(texture2D(uC,u+o).rgb+texture2D(uC,u-o).rgb)*w[i];}gl_FragColor=vec4(c,1.);}`);
 const mFi=mk(COM+`
 void main(){vec2 e=px;vec3 c=texture2D(uC,u).rgb;
  // netteté adaptative
  vec3 n=texture2D(uC,u+vec2(0.,e.y)).rgb,s=texture2D(uC,u-vec2(0.,e.y)).rgb,o=texture2D(uC,u-vec2(e.x,0.)).rgb,es=texture2D(uC,u+vec2(e.x,0.)).rgb;vec3 mn=min(c,min(min(n,s),min(o,es))),mx=max(c,max(max(n,s),max(o,es)));vec3 am=sqrt(clamp(min(mn,2.-mx)/max(mx,vec3(1e-3)),0.,1.));vec3 wk=-am*.16;c=max((c+(n+s+o+es)*wk)/(1.+4.*wk),0.);
  float d=texture2D(uD,u).x;if(d<1.){vec2 a=texture2D(uA,u).xy;float z=lz(d),f=1.-smoothstep(90.,300.,z);float l=dot(c,vec3(.25,.6,.15));float k=mix(1.,a.x,ao*f*(1.-.45*smoothstep(.5,1.6,l)));c*=mix(vec3(k),pow(vec3(k),vec3(.88,.95,1.05)),.6)*mix(1.,a.y,soleil*smoothstep(.10,.55,l)*f*.75);}
  c+=texture2D(uB1,u).rgb*.16+texture2D(uB2,u).rgb*.13+texture2D(uB3,u).rgb*.10;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  // étalonnage : noirs légèrement bleutés, hautes lumières chaudes, contraste doux
  vec3 g=gl_FragColor.rgb;float L=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(L),g,mix(.58,1.10,smoothstep(.01,.38,L)));g=mix(g*vec3(1.0,.995,.985),g*vec3(1.03,1.0,.96),smoothstep(.05,.7,L));vec2 v=u-.5;g*=1.-dot(v,v)*.34;gl_FragColor.rgb=max(g,0.);
  #include <colorspace_fragment>
  float b=fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb+=b*.012*gr;}`,{toneMapped:true});
 const vide=()=>{for(const r of[rt,rA,rF,...B])r?.dispose();rt?.depthTexture?.dispose();rt=null;B=[]};
 function taille(W,H){W=Math.max(2,Math.floor(W));H=Math.max(2,Math.floor(H));if(rt&&W==w&&H==h)return;vide();w=W;h=H;const dt=new T.DepthTexture(w,h,T.UnsignedIntType);dt.format=T.DepthFormat;rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,depthTexture:dt});const o={depthBuffer:false};rA=new T.WebGLRenderTarget(w>>1,h>>1,{...o,type:T.HalfFloatType});rF=rA.clone();for(let i=0;i<3;i++)for(let k=0;k<2;k++)B.push(new T.WebGLRenderTarget(Math.max(2,w>>(2+i)),Math.max(2,h>>(2+i)),{...o,type:T.HalfFloatType}))}
 const passe=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(sc,cam)};const v3=new T.Vector3(),sz=new T.Vector2();
 return{vide,get actif(){return ok},rendre(scene,camera,sol,op={}){ren.getDrawingBufferSize(sz);taille(sz.x,sz.y);const sm=ren.shadowMap.needsUpdate;ren.setRenderTarget(rt);ren.render(scene,camera);const au=ren.shadowMap.autoUpdate;ren.shadowMap.needsUpdate=false;
  O.uD.value=rt.depthTexture;O.uC.value=rt.texture;O.pi.value.copy(camera.projectionMatrixInverse);O.pr.value.copy(camera.projectionMatrix);O.nf.value.set(camera.near,camera.far);O.sv.value.copy(sol).transformDirection(camera.matrixWorldInverse);if(op.dedans)O.sv.value.y=-9;O.soleil.value=op.dedans||op.nuit>.6?0:1;O.ao.value=op.dedans?.9:.95;O.t.value=(O.t.value+7.13)%311;
  O.px.value.set(1/w,1/h);passe(mAO,rA);O.uA.value=rA.texture;O.dir.value.set(2/w,0);passe(mFl,rF);O.uA.value=rF.texture;O.dir.value.set(0,2/h);passe(mFl,rA);O.uA.value=rA.texture;
  O.px.value.set(1/w,1/h);passe(mBr,B[0]);let src=B[0];for(let i=0;i<3;i++){const a=B[i*2],b=B[i*2+1];if(i){O.uC.value=src.texture;O.dir.value.set(1/a.width,0);passe(mGa,a)}O.uC.value=a.texture;O.dir.value.set(1.3/a.width,0);passe(mGa,b);O.uC.value=b.texture;O.dir.value.set(0,1.3/a.height);passe(mGa,a);src=a}
  O.uB1.value=B[0].texture;O.uB2.value=B[2].texture;O.uB3.value=B[4].texture;O.uC.value=rt.texture;O.px.value.set(1/w,1/h);passe(mFi,null)}}}
