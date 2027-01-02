// Le Monde du Verre : produits et prix de VENTE. Ce fichier sert à la page ET au serveur (netlify/functions/commander.js),
// pour que le client ne puisse pas changer un prix. Ne jamais mettre ici de prix d'achat ni de nom de fournisseur : il est public.
// Prix au m² (sauf « trou » : la pièce). Ligne absente = « Sur demande ». p = part fixe des petites pièces.
(function(racine,fab){if(typeof module==='object'&&module.exports)module.exports=fab();else racine.MDV=fab()})(typeof self!=='undefined'?self:this,function(){
const T={"m4": 75.36, "m4p": 95.76, "f4": 85.776, "f4p": 102.888, "m6p": 127.152, "f6p": 141.552, "mv": 480.0, "v4": 50.784, "v5": 60.096, "v6": 66.312, "vd": 128.784, "vc": 83.592, "vg": 124.224, "v3": 89.952, "vf": 106.584, "vo": 162.312, "vb": 179.376, "da": 110.64, "db": 123.312, "fa": 253.248, "fb": 265.92, "dd": 338.184, "trou": 192.0},FIXE=40,MINI=.35,LIV=104;
const MIN=200,MAX={w:2400,h:2200},IDF=/^(75|77|78|91|92|93|94|95)\d{3}$/;
const eur=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const PROD={miroir:'Miroir',verre:'Verre',double:'Double vitrage'};
const SH={rect:'Rectangle',rond:'Rond',ovale:'Ovale',arche:'Arche',tri:'Triangle',trr:'Triangle droit'};
const GAP=[6,8,10,12,14,16,18,20,22];
const OPT={
 miroir:[['teinte','Teinte',{argent:'Argent',vieilli:'Vieilli',bronze:'Bronze',gris:'Gris'}],['ep','Épaisseur',{4:'4 mm',6:'6 mm'}],['bord','Finition du bord',{poli:'Joint poli',abattu:'Bords bruts',b10:'Biseau 10 mm',b20:'Biseau 20 mm',b30:'Biseau 30 mm'}],['film','Au dos',{non:'Sans film',oui:'Film de sécurité'}]],
 verre:[['type','Type de verre',{clair:'Clair',depoli:'Dépoli',cath:'Cathédrale',goutte:'Goutte d’eau',f33:'Feuilleté 33.2',feuil:'Feuilleté 44.2',opale:'Feuilleté opale',bronze:'Feuilleté bronze'}],['epv','Épaisseur',{4:'4 mm',5:'5 mm',6:'6 mm'}],['bord','Finition du bord',{abattu:'Bords bruts',poli:'Joint poli'}]],
 double:[['comp','Composition',Object.fromEntries(GAP.map(g=>[g,`4/${g}/4`]))],['face','Face extérieure',{clair:'Claire',depoli:'Opaque',feuil:'Feuilletée 44.2'}],['iso','Isolation',{std:'Standard',fe:'Renforcée, argon'}],['trou','Trou (chatière, aération)',{non:'Sans trou',127:'Ø 127 mm',212:'Ø 212 mm',260:'Ø 260 mm'}],['inter','Intercalaire',{alu:'Alu',noir:'Noir',blanc:'Blanc'}]]};
const VN={clair:'clair',depoli:'dépoli',cath:'imprimé cathédrale',goutte:'imprimé goutte d’eau',f33:'feuilleté 33.2',feuil:'feuilleté 44.2',opale:'feuilleté 33.2 opale',bronze:'feuilleté 44.2 bronze'},VT={clair:0,depoli:4,cath:4,goutte:4,f33:6.8,feuil:8.8,opale:6.8,bronze:8.8},VK={depoli:'vd',cath:'vc',goutte:'vg',f33:'v3',feuil:'vf',opale:'vo',bronze:'vb'};
const epV=s=>s.type=='clair'?+s.epv:VT[s.type],lam=s=>['f33','feuil','opale','bronze'].includes(s.type),flou=s=>['depoli','cath','goutte','opale'].includes(s.type);
function outline(sh,w,h,o=0){
 const a=[],W=w/2,H=h/2;
 if(sh=='rond'||sh=='ovale'){for(let i=0;i<72;i++){const t=i/72*2*Math.PI;a.push([(W-o)*Math.cos(t),(H-o)*Math.sin(t)])}return a}
 if(sh=='rect')a.push([-W,-H],[W,-H],[W,H],[-W,H]);
 if(sh=='tri')a.push([-W,-H],[W,-H],[0,H]);
 if(sh=='trr')a.push([-W,-H],[W,-H],[-W,H]);
 if(sh=='arche'){const r=Math.min(W,h*.7);a.push([-W,-H],[W,-H]);for(let i=0;i<=36;i++){const t=i/36*Math.PI;a.push([W*Math.cos(t),H-r+r*Math.sin(t)])}}
 if(!o)return a;
 const n=a.length,N=a.map((p,i)=>{const q=a[(i+1)%n],x=q[1]-p[1],y=p[0]-q[0],l=Math.hypot(x,y)||1;return[x/l,y/l]});
 return a.map((p,i)=>{const m=N[(i+n-1)%n],k=N[i],d=1+m[0]*k[0]+m[1]*k[1];return[p[0]-o*(m[0]+k[0])/d,p[1]-o*(m[1]+k[1])/d]})}
const mes=p=>{let a=0,l=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1];l+=Math.hypot(r[0]-q[0],r[1]-q[1])});return[a/2e6,l/1e3]};
const r2=n=>Math.round((n+1e-9)*100)/100;
function calc(s){// sd = pas de prix connu : « Sur demande »
 const[aire,peri]=mes(outline(s.shape,s.w,s.h)),fact=Math.max(r2(s.w*s.h/1e6),MINI);let sd=s.shape!='rect',m,plus=0,kg;
 const p=k=>{if(!T[k])sd=true;return T[k]||0};
 if(s.prod=='miroir'){const poli=s.bord!='abattu';kg=s.ep*2.5;
  if(s.teinte=='vieilli'){m=p('mv');if(s.film=='oui'||s.ep!='4'||s.bord!='poli')sd=true}
  else m=p((s.film=='oui'?'f':'m')+s.ep+(poli?'p':''));
  if(s.teinte=='bronze'||s.teinte=='gris'||s.bord[0]=='b')sd=true}
 else if(s.prod=='verre'){m=p(s.type=='clair'?'v'+s.epv:VK[s.type]);if(s.bord=='poli')sd=true;kg=epV(s)*2.5}
 else{const g=+s.comp,f=s.face;kg=(f=='feuil'?12.8:8)*2.5;
  if(f=='feuil'){m=p(g<=14?'fa':'fb');if(g<8||g>18)sd=true}else if(f=='depoli'){m=p('dd');if(g!=16)sd=true}else m=p(g<=14?'da':'db');
  if(s.iso=='fe')sd=true;if(s.trou!='non'){plus=p('trou');if(f!='clair'||+s.trou+100>Math.min(s.w,s.h))sd=true}}
 const v=m*fact+plus;return{sd,ttc:sd?0:r2(Math.max(v,v/2+FIXE)),kg:kg*aire,aire,peri}}
const taille=s=>s.shape=='rond'?`Ø ${s.w} mm`:`L ${s.w} × H ${s.h} mm`;
function nom(s){return s.prod=='miroir'?`Miroir ${s.teinte} ${s.ep} mm`:s.prod=='verre'?`Verre ${VN[s.type]}${s.type=='clair'?' '+s.epv+' mm':s.type=='depoli'?' 4 mm':''}`:`Double vitrage ${s.face=='feuil'?'44.2':'4'}/${s.comp}/4`}
function det(s){const b=s.prod=='double'?[({clair:'',depoli:'une face opaque',feuil:'face extérieure feuilletée'})[s.face],s.iso=='fe'?'faible émissivité, gaz argon':'',s.trou!='non'?`trou Ø ${s.trou} mm, position à confirmer`:'','intercalaire '+s.inter]:[OPT.miroir[2][2][s.bord].toLowerCase(),s.prod=='miroir'&&s.film=='oui'?'film de sécurité au dos':''];return[SH[s.shape].toLowerCase(),...b].filter(Boolean).join(', ')}

// Vérifie une pièce reçue d'un navigateur : n'accepte que les choix connus et des mesures entières dans les limites.
const a=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function propre(x){if(!x||!a(PROD,x.prod)||!a(SH,x.shape))return null;const s={prod:x.prod,shape:x.shape,w:Math.round(+x.w),h:Math.round(+x.h)};
 if(!(s.w>=MIN&&s.h>=MIN&&s.w<=MAX.w&&s.h<=MAX.h))return null;
 for(const[k,,o]of OPT[x.prod]){const v=String(x[k]);if(!a(o,v))return null;s[k]=v}return s}
return{FIXE,LIV,MIN,MAX,IDF,eur,PROD,SH,OPT,VN,epV,lam,flou,outline,mes,calc,taille,nom,det,propre}});
