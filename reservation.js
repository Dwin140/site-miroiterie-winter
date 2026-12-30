// Réservation en ligne d'un remplacement de verre simple (page /reservation-vitre/).
// Prix calculé selon la grille écrite dans outils/generer_site.py (RESA), passée dans data-grille du formulaire.
(function(){
  var f=document.getElementById('resa'); if(!f) return;
  var G=JSON.parse(f.getAttribute('data-grille'));
  var $=function(id){return document.getElementById(id);};
  var montant=$('prix-montant'), detail=$('prix-detail'), prixChamp=$('prix_estime'), detailChamp=$('detail_calcul');
  // Mode test à 1 € (téléphone de Dwinter seulement, activé sur sa page privée) : bandeau + montant affiché 1 €.
  var TEST=/(?:^|;\s*)mw_test_vue=1/.test(document.cookie); if(TEST&&$('mode-test'))$('mode-test').hidden=false;
  var arrondi5=function(x){return Math.round(x/5)*5;};

  // Villes d'Île-de-France : [nom, code postal, km depuis Rosny] (fichier /villes-idf.json)
  var VILLES=null, norm=function(x){return (x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(.*?\)/g,' ').replace(/\bst\b/g,'saint').replace(/\bste\b/g,'sainte').replace(/[^a-z0-9]+/g,' ').trim();};
  fetch('/villes-idf.json').then(function(r){return r.json();}).then(function(v){
    VILLES=v; var dl=$('liste-villes'), h='';
    v.forEach(function(x){h+='<option value="'+x[0]+' ('+x[1]+')">';}); dl.innerHTML=h; calcul();
  }).catch(function(){});
  function zone(txt){
    txt=(txt||'').trim(); if(!txt) return null; if(!VILLES) return null;
    var cp=(txt.match(/\b(\d{5})\b/)||[])[1], n=norm(txt.replace(/\b\d{5}\b/,'')), i, x;
    if(n){for(i=0;i<VILLES.length;i++){x=VILLES[i];if(norm(x[0])===n&&(!cp||x[1].slice(0,2)===cp.slice(0,2)))return x;}}
    if(n==='paris'){for(i=0;i<VILLES.length;i++){if(cp?VILLES[i][1]===cp:VILLES[i][1]==='75001')return VILLES[i];}}
    if(cp&&!n){for(i=0;i<VILLES.length;i++){if(VILLES[i][1]===cp)return VILLES[i];} if(/^7[5789]|^9[1-5]/.test(cp)) return null; return false;}
    for(i=0;i<VILLES.length;i++){if(norm(VILLES[i][0]).indexOf(n)===0)return null;} // encore en train d'écrire
    return n.length<3?null:false; // ville inconnue (hors Île-de-France ou mal écrite)
  }
  function acompteDe(p){return Math.ceil(p/2/5)*5;} // toujours la moitié du prix (demande de Dwinter du 04/12/2026)
  function depl(km){for(var i=0;i<G.dep.length;i++){if(km<=G.dep[i][0])return G.dep[i][1];}return G.dep[G.dep.length-1][1];}
  function calcul(){
    var l=parseFloat($('largeur').value)||0, h=parseFloat($('hauteur').value)||0, n=parseInt($('nombre').value,10)||1, cp=($('cp').value||'').trim();
    var v=f.querySelector('input[name="type_verre"]:checked'), cle=v?v.getAttribute('data-cle'):'clair', nomV=v?v.value:'Verre';
    // Verre en hauteur (2 m et plus, marquise, verrière ou échelle) : supplément par verre compté dans le prix, sans le détailler au client.
    var emp=$('emplacement').value, ech=(f.querySelector('select[name="acces"]')||{}).value||'', hs=$('hauteur_sol').value;
    var mq=/Marquise/.test(emp); $('bloc-hauteur').hidden=false; $('hauteur_sol').required=mq; // question posée pour tous les verres depuis le 30/12/2026 (obligatoire pour marquise ou verrière)
    var fo=$('forme').value; $('bloc-forme').hidden=!mq; $('forme').required=mq; if(!mq)$('forme').value='';
    $('bloc-arc').hidden=!(mq&&fo==='melange');
    var haut=/Marquise/.test(emp)||/hauteur/i.test(ech)||/^(2|3|Plus)/.test(hs), maj=haut?n*(G.haut||40):0;
    // Verres de tailles différentes (demande de Dwinter du 30/12/2026) : « 60x100;80x120 » dans mesures_verres, un par verre.
    // Sinon, tous les verres ont la même taille (largeur × hauteur). Avec des tailles égales, le calcul est le même qu'avant.
    var MV=(($('mesures-verres')||{}).value||'').split(';').map(function(x){var m=x.match(/^(\d+)x(\d+)$/);return m?[+m[1],+m[2]]:null;}).filter(Boolean);
    var V=MV.length===n?MV:Array.apply(null,Array(n)).map(function(){return [l,h];}), diff=MV.length===n&&MV.some(function(x){return x[0]!==MV[0][0]||x[1]!==MV[0][1];});
    var pm=G.prix[cle], z=zone(cp), dim=nomV+' '+(diff?V.map(function(x){return x[0]+' × '+x[1];}).join(' + ')+' cm':l+' × '+h+' cm'+(n>1?', '+n+' verres':''));
    var devis=function(t){montant.textContent='Sur devis';detail.textContent=t;prixChamp.value='Sur devis';detailChamp.value=dim+', ville : '+cp;};
    if(!l||!h){montant.textContent='dès '+G.min+' €';detail.textContent='Indiquez vos mesures pour voir le prix.';prixChamp.value='';detailChamp.value='';return;}
    if(!pm) return devis(dim+' : nous regardons vos photos et nous vous répondons avec un devis.');
    if(V.some(function(x){return Math.max(x[0],x[1])>G.max;})) return devis('Verre de plus de 2,50 m : envoyez quand même votre demande, nous vous appelons avec le prix.');
    if(z===false) return devis('Ville hors Île-de-France ou pas trouvée : choisissez-la dans la liste, ou envoyez quand même votre demande, nous vous appelons avec le prix.');
    // 2 compagnons : un côté de 2 m ou plus, toute marquise/verrière, ou 3 verres et plus de 1,50 × 1,50 m (demande de Dwinter du 03/12/2026).
    var SV=V.map(function(x){return Math.max(x[0]*x[1]/1e4,G.m2_min);}), st=SV.reduce(function(a,b){return a+b;},0), s=st/n;
    var c=(V.some(function(x){return Math.max(x[0],x[1])>=G.deux;})||mq||V.filter(function(x){return Math.min(x[0],x[1])>=150;}).length>=3)?2:1;
    // Marquise/verrière : supplément par verre arrondi + marge de 30 % ; trou (chatière, clim) : prix de base. Rien de tout ça n'est détaillé au client.
    var na=!mq?0:fo==='arrondi'?n:fo==='melange'?Math.min(parseInt($('arcs').value,10)||1,n):0, arc=na*(G.arc||10), tk=$('trou').value, _a=($('aide-trou')&&($('aide-trou').hidden=!tk)), tr=tk?((G.trou||{})[tk]||0):0, marge=mq?(G.marge!=null?G.marge:0.1):0;
    // Chantier long : demi-journée (marquise/verrière, 4 verres et plus) = au moins G.demi h de pose ; journée (10 verres et plus) = au moins G.jour h. Rien n'est dit au client.
    var lg=n>=10?2:(mq||n>=4)?1:0, t=Math.max(lg===2?(G.jour||8):lg?(G.demi||4):1,Math.ceil((0.5+n*0.25+0.5*st)*2)/2), verre=st*pm, pose=t*G.taux*c;
    var tps=(t+' h').replace('.5',' h 30').replace(' h 30 h',' h 30');
    var lignes='Verre '+Math.round(verre)+' € · pose ('+tps+(lg===2?', journée bloquée':lg?', demi-journée bloquée':'')+(c===2?' à 2':'')+') '+Math.round(pose)+' € · intervention '+G.forfait+' €'+(maj?' · travail en hauteur'+(hs?' ('+hs+')':'')+' '+n+' × '+(G.haut||40)+' € = '+maj+' €':'')+(arc?' · '+na+' verre(s) arrondi(s) × '+(G.arc||10)+' € = '+arc+' €':'')+(tr?' · trou '+(tk==='chatiere'?'chatière':'clim/tuyau')+' '+tr+' €':'');
    if(!z){var sans=Math.ceil((verre+pose+G.forfait+maj+arc+tr)*(1+marge)/5)*5;montant.textContent=Math.max(G.min,sans)+' € + déplacement';detail.textContent=dim+' · choisissez votre ville pour le déplacement';prixChamp.value='';detailChamp.value='';return;}
    var dp=depl(z[2]), total=Math.max(G.min,Math.ceil((verre+pose+G.forfait+dp+maj+arc+tr)*(1+marge)/5)*5);
    montant.textContent=total+' €';
    detail.textContent=dim+(c===2?' · 2 compagnons':'');
    prixChamp.value=total+' € (acompte '+acompteDe(total)+' €)';
    detailChamp.value=dim+' · '+(s*n).toFixed(2)+' m² · '+lignes+' · déplacement ('+z[0]+' '+z[1]+', '+Math.round(z[2])+' km de Rosny) '+dp+' €'+(c===2?' · 2 compagnons':'')+(marge?' · marge marquise/verrière +'+Math.round(marge*100)+' % sur le tout':'')+' · total arrondi aux 5 € supérieurs : '+total+' €';
  }
  // Arrivée depuis la page Marquises et verrières (?verre=marquise) : « Où est le verre ? » ne propose QUE « Marquise ou verrière »
  // (demande de Dwinter du 04/12/2026).
  try{ if(/^marquise/i.test(new URLSearchParams(location.search).get('verre')||'')){ var em=$('emplacement'); for(var o=em.options.length-1;o>=0;o--){ if(!/Marquise/.test(em.options[o].value||em.options[o].text)) em.remove(o); } em.selectedIndex=0; } }catch(e){}
  f.addEventListener('input',calcul); f.addEventListener('change',calcul); calcul();
  // La ville choisie remplit aussi la ville de l'adresse (étape 6) si elle est vide
  $('cp').addEventListener('change',function(){var z=zone(this.value),vi=f.querySelector('input[name="ville"]');if(z&&vi&&!vi.value){vi.value=z[0];}});

  // Jours : aujourd'hui + 13 jours
  var jours=$('jours'), jourChamp=$('jour');
  var J=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  for(var k=0;k<14;k++){
    var d=new Date(); d.setDate(d.getDate()+k);
    var nom=k===0?'Aujourd\'hui':k===1?'Demain':J[d.getDay()];
    var val=J[d.getDay()]+' '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear();
    var b=document.createElement('button'); b.type='button'; b.className='jour'; b.setAttribute('role','radio'); b.setAttribute('aria-checked',k===0?'true':'false');
    b.dataset.val=val; b.innerHTML='<small>'+nom+'</small><b>'+d.getDate()+'</b><small>'+M[d.getMonth()]+'</small>';
    b.addEventListener('click',function(){jours.querySelectorAll('.jour').forEach(function(x){x.setAttribute('aria-checked','false');});this.setAttribute('aria-checked','true');jourChamp.value=this.dataset.val;majCreneaux();});
    jours.appendChild(b); if(k===0) jourChamp.value=val;
  }

  // Créneaux déjà réservés par d'autres clients : ils sont grisés (« Déjà réservé ») pour le jour choisi.
  var PRIS=[], PLAGES=['8h – 10h','10h – 12h','14h – 16h','16h – 18h','18h – 20h'];
  function DUREE(){ var n=parseInt(($('nombre')||{}).value,10)||1; return n>=10?2:(/Marquise/.test(($('emplacement')||{}).value||'')||n>=4)?1:0; } // 0 = 2 h, 1 = demi-journée, 2 = journée
  ['emplacement','nombre'].forEach(function(k){ if($(k)) $(k).addEventListener('change',function(){majCreneaux();}); });
  function majCreneaux(){
    var radios=f.querySelectorAll('input[name="creneau"]'), libre=null, perdu=false;
    radios.forEach(function(r){
      var fin=parseInt((r.value.match(/–\s*(\d+)h/)||[])[1],10), auj=jours.firstChild&&jourChamp.value===jours.firstChild.dataset.val;
      var passe=auj&&fin&&new Date().getHours()>=fin-1; // aujourd'hui : on ne propose plus un créneau qui se termine dans moins d'une heure
      // Durée du chantier (invisible pour le client) : 10 verres et plus = la journée (seul 8h – 10h proposé, si la journée est libre) ;
      // marquise/verrière ou 4 verres et plus = demi-journée (le créneau suivant doit être libre, pas de 18h – 20h).
      var du=DUREE(), i=PLAGES.indexOf(r.value), occupe=function(c){return PRIS.some(function(x){return x[0]===jourChamp.value&&x[1]===c;});};
      var bloque=du===2?(i!==0||PLAGES.some(occupe)):du===1?(i===PLAGES.length-1||(i>=0&&occupe(PLAGES[i+1]))):false;
      var urg=/^Dès que possible/.test(r.value), reel=!urg&&occupe(r.value), pris=passe||(!urg&&(reel||bloque));
      r.disabled=pris; r.parentElement.classList.toggle('pris',pris);
      var sp=r.parentElement.querySelector('span'); if(sp){if(!sp.dataset.t)sp.dataset.t=sp.textContent; sp.textContent=pris?sp.dataset.t+(passe?' · passé':reel?' · déjà réservé':' · indisponible'):sp.dataset.t;} // « indisponible » = trop court pour ce chantier (rien n'est réservé)
      if(pris&&r.checked){r.checked=false;perdu=true;} if(!pris&&!libre)libre=r;
    });
    if(perdu&&libre) libre.checked=true;
    // Chantier long : on explique au client pourquoi certains créneaux sont indisponibles (demande de Dwinter du 03/12/2026).
    var dc=$('duree-chantier'), du0=DUREE(); if(dc){dc.hidden=!du0; dc.textContent=du0===2?'Votre intervention prend la journée : elle commence à 8h. Choisissez un jour libre.':du0===1?'Votre intervention prend au minimum une matinée (4 h) : choisissez un créneau avec 4 h libres, en début de matinée (8h) ou d\'après-midi (14h). Les créneaux trop courts sont indisponibles.':'';}
    // Jour complet (gros chantier, ou tout est pris) : les autres clients peuvent quand même réserver un autre jour, ou en urgence.
    var jc=$('jour-complet'); if(jc) jc.hidden=!Array.prototype.every.call(radios,function(r){return /^Dès que possible/.test(r.value)||r.disabled;});
  }
  majCreneaux();
  fetch('/.netlify/functions/creneaux',{cache:'no-store'}).then(function(r){return r.ok?r.json():[];}).then(function(l){PRIS=l||[];majCreneaux();}).catch(function(){});

  // Photos : aperçu + réduction (les photos d'iPhone sont lourdes)
  var reduites={};
  function reduire(file){
    return new Promise(function(ok){
      if(!file||!/^image\//.test(file.type)){ok(file);return;}
      var img=new Image(), url=URL.createObjectURL(file);
      img.onload=function(){
        var max=1600, r=Math.min(1,max/Math.max(img.width,img.height)), c=document.createElement('canvas');
        c.width=Math.round(img.width*r); c.height=Math.round(img.height*r);
        c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
        c.toBlob(function(b){ok(b&&b.size<file.size?new File([b],(file.name||'photo').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):file);},'image/jpeg',0.82);
      };
      img.onerror=function(){URL.revokeObjectURL(url);ok(file);};
      img.src=url;
    });
  }
  ['photo','photo_acces'].forEach(function(id){
    var inp=$(id), ap=$('apercu-'+id);
    inp.addEventListener('change',function(){
      var file=inp.files&&inp.files[0]; if(!file) return;
      ap.src=URL.createObjectURL(file); ap.hidden=false; inp.parentElement.classList.add('ok');
      reduites[id]=reduire(file);
    });
  });

  // Sauvegarde : les réponses restent sur le téléphone (sauf les photos) pour reprendre plus tard,
  // et si le client quitte la page sans finir, une « demande incomplète » est envoyée à Dwinter.
  var CLE='resa-vitre-v1', fini=false, envoyee='';
  function lire(){var o={};f.querySelectorAll('input,select,textarea').forEach(function(el){if(!el.name||el.type==='file'||el.type==='hidden'||el.name==='adresse_web')return;if(el.type==='radio'){if(el.checked)o[el.name]=el.value;}else if(el.value)o[el.name]=el.value;});return o;}
  function garder(){if(fini)return;try{localStorage.setItem(CLE,JSON.stringify(lire()));}catch(e){}}
  (function reprendre(){
    var o=null;try{o=JSON.parse(localStorage.getItem(CLE)||'null');}catch(e){}
    if(!o||!Object.keys(o).length)return;
    Object.keys(o).forEach(function(n){var els=f.querySelectorAll('[name="'+n+'"]');els.forEach(function(el){if(el.type==='radio')el.checked=(el.value===o[n]);else el.value=o[n];});});
    $('reprise').hidden=false; calcul();
  })();
  $('effacer').addEventListener('click',function(){try{localStorage.removeItem(CLE);}catch(e){}location.reload();});
  f.addEventListener('input',garder); f.addEventListener('change',garder);
  function incomplete(){
    if(fini)return; var tel=($('tel').value||'').replace(/\D/g,''); if(tel.length<10)return;
    var o=lire(), resume=Object.keys(o).filter(function(k){return ['nom','telephone','email'].indexOf(k)<0;}).map(function(k){return k+' : '+o[k];}).join(' · ');
    if(prixChamp.value) resume+=' · prix affiché : '+prixChamp.value;
    if(resume===envoyee)return; envoyee=resume;
    var d=new URLSearchParams({'form-name':'demande-incomplete',nom:o.nom||'',telephone:o.telephone||'',email:o.email||'',resume:resume||'(rien d\'autre rempli)'});
    try{if(!(navigator.sendBeacon&&navigator.sendBeacon('/',d)))fetch('/',{method:'POST',body:d,keepalive:true});}catch(e){}
  }
  window.addEventListener('pagehide',incomplete);

  // Envoi (Netlify Forms reçoit le formulaire et envoie l'e-mail avec les photos)
  var etat=$('etat'), btn=$('envoyer');
  f.addEventListener('submit',function(ev){
    ev.preventDefault(); calcul();
    if(!f.reportValidity()) return;
    btn.disabled=true; btn.textContent='Envoi en cours…'; etat.textContent='';
    $('reference').value='R'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,6).toUpperCase();
    var data=new FormData(f);
    Promise.all(['photo','photo_acces'].map(function(id){return reduites[id]||Promise.resolve(null);})).then(function(ph){
      if(ph[0]) data.set('photo_verre',ph[0]);
      if(ph[1]) data.set('photo_acces',ph[1]);
      return fetch('/',{method:'POST',body:data});
    }).then(function(r){
      if(!r.ok) throw new Error(r.status);
      fini=true; try{localStorage.removeItem(CLE);}catch(e){}
      f.hidden=true; var m=$('merci'); m.hidden=false;
      var pr=parseInt(prixChamp.value,10);
      $('merci-prix').textContent=(pr?'Prix annoncé : '+pr+' € · ':'')+jourChamp.value+', '+(f.querySelector('input[name="creneau"]:checked')||{}).value;
      if(!pr){ $('prepaiement').hidden=true; $('merci-titre').textContent='Votre demande est envoyée.'; $('merci-prix').textContent='Devis : nous regardons vos photos et nous vous rappelons avec un prix. Créneau souhaité : '+jourChamp.value+', '+(f.querySelector('input[name="creneau"]:checked')||{}).value; }
      if(pr){var ac=TEST?1:acompteDe(pr); if($('merci-ac'))$('merci-ac').textContent=ac; if($('btn-payer'))$('btn-payer').href='/.netlify/functions/payer?ref='+encodeURIComponent($('reference').value)+'&p='+pr; $('merci-acompte').textContent='Votre créneau est réservé dès le paiement. Sans acompte, il n\'est pas réservé.'+(pr>ac?' Le reste ('+(pr-ac)+'\u00a0€) se paie à la fin de l\'intervention.':'');}
      m.focus(); m.scrollIntoView({behavior:'smooth',block:'start'});
    }).catch(function(){
      btn.disabled=false; btn.textContent='Réserver mon rendez-vous';
      etat.innerHTML='L\'envoi n\'a pas marché. Réessayez, ou appelez-nous au <a href="tel:+33783386824">07 83 38 68 24</a>.';
    });
  });
})();
