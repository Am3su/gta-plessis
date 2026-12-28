// Plan de la place de l'église et de l'allée de l'Hôtel-de-Ville : contours et positions mesurés sur les vidéos de repérage (données pures, sans dépendance)
const inP=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
// massifs plantés : le trottoir s'arrête à la bordure
export const MASSIFS=[[[91.55,-231.5],[91.7,-228.6],[91.7,-218.1],[92.4,-214],[94.35,-207.6],[95.1,-205.1],[95.7,-201.8],[95.4,-200.7],[92.9,-201],[90,-204.6],[92.6,-207.9],[78.9,-228.4],[77.6,-231.2],[84,-232.6]],[[97.72,-229.6],[97.72,-218.3],[98.2,-215.4],[100,-209.6],[102.1,-211.6],[103.1,-225.2],[101.6,-229.4]]];
// chaussée pavée devant l'église : axe, de l'entrée de la place à la sortie vers la rue Pierre-Brossolette
const A0=[113.4,-178.55],A1=[88.6,-162.0];export const D=(()=>{const x=A1[0]-A0[0],y=A1[1]-A0[1],l=Math.hypot(x,y);return[x/l,y/l,l]})(),N=[-D[1],D[0]];// N : à gauche en allant vers l'ouest (côté square)
export const le=(s,o)=>[A0[0]+D[0]*s+N[0]*o,A0[1]+D[1]*s+N[1]*o];
export const CHAUSSEE=[le(0,-4.75),le(0,4.75),le(D[2],4.75),le(D[2],-4.75)],PLAT=[le(1,-6),le(1,6),le(D[2]+.5,6),le(D[2]+.5,-6)];
export const sansTrottoir=(x,z)=>Math.abs(x-100)>22||Math.abs(z-198)>42?0:inP(x,-z,PLAT)?2:MASSIFS.some(P=>inP(x,-z,P))?1:0;
// voie verte : tracé de l'IGN ; gymnase : angle de l'entrée, direction de la façade, emprise du parvis et arbres tuteurés (repère u, v)
export const VOIE=[[0,257],[5,254],[13,252],[32,247],[36,247],[46,245],[80,243],[92,241],[120,234],[136,230],[147,226],[181,210]];
const versVoie=(x,y)=>{let b=1e9;for(let i=1;i<VOIE.length;i++){const[a,c]=VOIE[i-1],[d,e]=VOIE[i],u=d-a,v=e-c,t=Math.max(0,Math.min(1,((x-a)*u+(y-c)*v)/(u*u+v*v)));b=Math.min(b,Math.hypot(a+u*t-x,c+v*t-y))}return b};
export const GYM=[-117.5,221.7,.5574,.8302,[[-6,-7],[-8,-12],[-6.4,-15.5],[27,-6],[32,-7],[-15,2],[-15,10],[-15,18]]];
const gymUV=(x,y)=>{const a=x-GYM[0],b=y-GYM[1];return[a*GYM[2]+b*GYM[3],-a*GYM[3]+b*GYM[2]]};
export const surParvis=(x,z)=>{if(x<-190||x>-60||z>-190||z<-320)return false;const[u,v]=gymUV(x,-z);return u>-14.5&&u<42&&v>-19&&v<74};
export const sansCloture=(x,z)=>sansTrottoir(x,z)||surParvis(x,z)||x>-8&&x<185&&z<-200&&z>-265&&versVoie(x,-z)<7||x>86&&x<124&&z>140&&z<200&&(inP(x,-z,PLACE));
const PLACE=[[84,-150],[94,-141],[120,-160],[121,-170],[112,-184],[97,-201],[70,-190]];
// arbres remarquables : [x, y, hauteur, rayon, essence] ; les relevés génériques voisins laissent la place
export const REMARQ=[[100.6,-215.0,18.5,6.4,8],[42.3,-160,31,4.6,9],[106.6,-150.6,5.6,1.55,6,[.86,.56,.44]],[90.7,-213.4,2.7,1.1,3],[89.5,-215.0,2.4,1.0,3],[84.6,-220.8,2.2,1.05,3],...[[-6,-7],[-8,-12],[-6.4,-15.5],[27,-6],[32,-7],[-15,2],[-15,10],[-15,18]].map(([u,v],i)=>[-117.5+.5574*u-.8302*v,221.7+.8302*u+.5574*v,5+.3*(i%4),1.15,2])];
const VIDE=[...MASSIFS,PLAT];export const reserve=(x,z,h=0)=>surParvis(x,z)||x>-8&&x<185&&z<-200&&z>-265&&versVoie(x,-z)<3.4||h<9&&x>70&&x<124&&z>140&&z<204&&inP(x,-z,PLACE)||VIDE.some(P=>inP(x,-z,P))||REMARQ.some(r=>Math.hypot(r[0]-x,r[1]+z)<(r[4]==8?7:r[4]==9?6:2.2));
// décor de Noël : seulement en décembre et début janvier, comme sur la place
export const saisonNoel=(d=new Date())=>d.getMonth()==11||d.getMonth()==0&&d.getDate()<=10||/[?&]noel/.test(location.search);
export const SAPINS=()=>saisonNoel()?[[91.4,-186.2,6.6,1.75,3],[88.0,-190.2,2.6,1.05,3],[89.7,-190.0,2.1,.9,3],[93.6,-185.6,2.8,1.15,3],[95.2,-184.6,2.3,1.0,3],[96.6,-183.6,2.7,1.1,3],[92.9,-187.9,2.0,.85,3],[109.6,-155.2,1.9,.95,3,[1.3,1.45,1.7]],[104.6,-158.4,1.7,.85,3,[1.3,1.45,1.7]]]:[];
// saison : celle du calendrier, ou celle choisie sur l'écran d'accueil ; en hiver les feuillus sont nus, comme dans la vraie rue
export const saison=(()=>{let v='';try{v=localStorage.getItem('plessis-saison')||''}catch(e){}if(/[?&]hiver/.test(location.search))v='hiver';if(/[?&]ete/.test(location.search))v='ete';return v})();
export const hiver=(()=>{if(saison)return saison=='hiver';const d=new Date(),n=(d.getMonth()+1)*100+d.getDate();return n>=1118||n<=325})();
