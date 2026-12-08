// Devis en ligne des volets roulants (page /devis-volet-roulant/, demande de Dwinter du 04/12/2026).
// Prix calculé selon VOLETS (outils/generer_site.py), passé dans data-volets du formulaire. Le client voit SEULEMENT le prix global.
(function(){
  var f=document.getElementById('resa'); if(!f) return;
  var G=JSON.parse(f.getAttribute('data-volets'));
  var $=function(id){return document.getElementById(id);};
  var montant=$('prix-montant'), detail=$('prix-detail'), prixChamp=$('prix_estime'), detailChamp=$('detail_calcul');
  var TEST=/(?:^|;\s*)mw_test_vue=1/.test(document.cookie); if(TEST&&$('mode-test'))$('mode-test').hidden=false;

  // Villes d'Île-de-France : [nom, code postal, km depuis Rosny] (même fichier et même déplacement que la vitrerie)
  var VILLES=null, norm=function(x){return (x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\(.*?\)/g,' ').replace(/\bst\b/g,'saint').replace(/\bste\b/g,'sainte').replace(/[^a-z0-9]+/g,' ').trim();};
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
    for(i=0;i<VILLES.length;i++){if(norm(VILLES[i][0]).indexOf(n)===0)return null;}
    return n.length<3?null:false;
  }
  function acompteDe(p){return Math.ceil(p/2/5)*5;} // toujours la moitié du prix
  function depl(km){for(var i=0;i<G.dep.length;i++){if(km<=G.dep[i][0])return G.dep[i][1];}return G.dep[G.dep.length-1][1];}
  // Durée (invisible pour le client) : 1 volet = 2 h, 2 volets = 4 h, 3 à 5 = 1 journée, puis 1 journée par tranche de 5.
  function NB(){return parseInt($('nombre').value,10)||1;}
  function JOURS(){var n=NB();return n>=3?Math.ceil(n/5):0;}
  function travaux(){var t=f.querySelector('input[name="travaux"]:checked');return t?t.getAttribute('data-cle'):'neuf';}

  function affichage(){
    var t=travaux(), neuf=t==='neuf', mo=t==='moto', man=$('manoeuvre').value, n=NB();
    $('bloc-manoeuvre').hidden=!neuf; $('bloc-pose').hidden=!neuf; $('bloc-depose').hidden=!neuf; $('bloc-moteur').hidden=!mo; $('bloc-couleur').hidden=mo;
    var elec=(neuf&&man==='electrique')||(mo&&$('moteur').value!=='solaire');
    $('bloc-prise').hidden=!elec; $('prise').required=elec; if(!elec)$('prise').value='';
    $('aide-prise').hidden=!(elec&&$('prise').value==='Non');
    $('type_pose').required=neuf; if(!neuf)$('type_pose').value='';
    if(!neuf)$('depose').value='';
    // Solaire : seulement les poses où le coffre (et le panneau) reste dehors (demande de Dwinter du 04/12/2026)
    var sol=neuf&&man==='solaire', inv=$('type_pose').querySelector('option[value="inverse"]');
    inv.hidden=sol; inv.disabled=sol; if(sol&&$('type_pose').value==='inverse')$('type_pose').value='';
    $('aide-solaire').hidden=!sol;
    $('aide-mesures').textContent=t==='tablier'?'Mesurez la largeur entre les deux coulisses et la hauteur de la fenêtre, en centimètres. Une mesure à peu près suffit : nous vérifions les mesures exactes avant la fabrication.':mo?'Mesurez la largeur et la hauteur de chaque volet, en centimètres, à peu près.':'Mesurez l\'ouverture de chaque fenêtre en centimètres (largeur × hauteur). Une mesure à peu près suffit : nous vérifions les mesures exactes avant la fabrication.';
    f.querySelectorAll('.volet-ligne').forEach(function(l){var i=+l.getAttribute('data-i'),on=i<=n;l.hidden=!on;l.querySelectorAll('input').forEach(function(x){x.required=on;if(!on)x.value='';});});
  }

  function calcul(){
    affichage();
    var t=travaux(), n=NB(), cp=($('cp').value||'').trim(), z=zone(cp), man=$('manoeuvre').value, mot=$('moteur').value, coul=$('couleur').value;
    var dims=[], s=0, manque=false, grand=false;
    for(var i=1;i<=n;i++){var l=parseFloat((f.querySelector('[name="largeur_'+i+'"]')||{}).value)||0, h=parseFloat((f.querySelector('[name="hauteur_'+i+'"]')||{}).value)||0;
      if(!l||!h){manque=true;continue;} if(l>G.max_l||h>G.max_h)grand=true; s+=Math.max(l*h/1e4,0.5); dims.push(l+' × '+h);}
    $('mesures_volets').value=dims.join(' ; ');
    var quoi=t==='tablier'?'Tablier seul':t==='moto'?'Motorisation '+mot:'Volet '+man;
    var resume=n+' × '+quoi+(dims.length?' ('+dims.join(', ')+' cm)':'');
    var devis=function(x){montant.textContent='Sur devis';detail.textContent=x;prixChamp.value='Sur devis';detailChamp.value=resume+', ville : '+cp;};
    if(manque){montant.textContent='—';detail.textContent='Indiquez les mesures de '+(n>1?'chaque volet':'votre volet')+' pour voir le prix.';prixChamp.value='';detailChamp.value='';return;}
    if(grand) return devis('Volet de plus de '+(G.max_l/100).toFixed(2).replace('.',',')+' m de large ou '+(G.max_h/100)+' m de haut : envoyez quand même votre demande, nous vous appelons avec le prix.');
    if(t!=='moto'&&coul==='Autre couleur') return devis('Autre couleur : envoyez quand même votre demande, nous vous répondons avec le prix.');
    if(!$('bloc-prise').hidden&&$('prise').value==='Non') return devis('Sans arrivée électrique près de la fenêtre : envoyez quand même votre demande, nous vous répondons avec le prix (ou choisissez le solaire).');
    if(z===false) return devis('Ville hors Île-de-France ou pas trouvée : choisissez-la dans la liste, ou envoyez quand même votre demande, nous vous appelons avec le prix.');
    var j=Math.max(1,JOURS()), fourn, lignes;
    if(t==='tablier'){fourn=n*G.tablier_base+s*G.tablier_m2; lignes='tabliers '+n+' × '+G.tablier_base+' € + '+s.toFixed(2)+' m² × '+G.tablier_m2+' €';}
    else if(t==='moto'){fourn=n*(G.moto[mot]||G.moto.radio); lignes='moteurs '+n+' × '+(G.moto[mot]||G.moto.radio)+' €';}
    else{fourn=n*G.base[man]+s*G.m2; lignes='volets '+n+' × '+G.base[man]+' € + '+s.toFixed(2)+' m² × '+G.m2+' €';}
    var cou=(t!=='moto'&&coul!=='Blanc')?n*G.couleur:0, dep=$('depose').value?n*G.depose:0, mo=j*G.main_oeuvre;
    if(!z){var sans=Math.ceil((fourn+cou+dep+mo)*(1+G.marge)/5)*5;montant.textContent=sans+' € + déplacement';detail.textContent='Choisissez votre ville pour le prix complet.';prixChamp.value='';detailChamp.value='';return;}
    var dp=j*depl(z[2]), total=Math.ceil((fourn+cou+dep+mo+dp)*(1+G.marge)/5)*5;
    montant.textContent=total+' €';
    detail.textContent=n+' '+(t==='tablier'?'tablier'+(n>1?'s':''):t==='moto'?'volet'+(n>1?'s':'')+' motorisé'+(n>1?'s':''):'volet'+(n>1?'s':''))+' · fourni'+(t==='tablier'?'':'')+' et posé, déplacement compris';
    prixChamp.value=total+' € (acompte '+acompteDe(total)+' €)';
    detailChamp.value=resume+' · '+lignes+' = '+Math.round(fourn)+' €'+(cou?' · couleur '+n+' × '+G.couleur+' €':'')+(dep?' · dépose '+n+' × '+G.depose+' €':'')+' · 2 poseurs '+j+' jour'+(j>1?'s':'')+' '+mo+' € · déplacement ('+z[0]+' '+z[1]+', '+Math.round(z[2])+' km) '+dp+' € · +'+Math.round(G.marge*100)+' % · total arrondi aux 5 € : '+total+' €';
  }
  f.addEventListener('input',calcul); f.addEventListener('change',calcul);
  $('cp').addEventListener('change',function(){var z=zone(this.value),vi=f.querySelector('input[name="ville"]');if(z&&vi&&!vi.value){vi.value=z[0];}});

  // Jours proposés : à partir de G.delai_jours (fabrication sur mesure), sur 14 jours
  var jours=$('jours'), jourChamp=$('jour');
  var J=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  var ecrit=function(d){return J[d.getDay()]+' '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear();};
  var apres=function(val,k){var b=jours.querySelector('[data-val="'+val+'"]');if(!b)return null;var d=new Date(+b.dataset.t);d.setDate(d.getDate()+k);return ecrit(d);};
  for(var k=0;k<14;k++){
    var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+(G.delai_jours||0)+k);
    var b=document.createElement('button'); b.type='button'; b.className='jour'; b.setAttribute('role','radio'); b.setAttribute('aria-checked',k===0?'true':'false');
    b.dataset.val=ecrit(d); b.dataset.t=d.getTime(); b.innerHTML='<small>'+J[d.getDay()]+'</small><b>'+d.getDate()+'</b><small>'+M[d.getMonth()]+'</small>';
    b.addEventListener('click',function(){jours.querySelectorAll('.jour').forEach(function(x){x.setAttribute('aria-checked','false');});this.setAttribute('aria-checked','true');jourChamp.value=this.dataset.val;majCreneaux();});
    jours.appendChild(b); if(k===0) jourChamp.value=b.dataset.val;
  }

  // Créneaux pris par d'autres clients (payés). 2 volets : le créneau suivant doit être libre ; 3 volets et plus : la journée
  // (seul 8h – 10h, si la journée est libre) ; 6 volets et plus : les jours suivants aussi.
  var PRIS=[], PLAGES=['8h – 10h','10h – 12h','14h – 16h','16h – 18h','18h – 20h'];
  ['nombre'].forEach(function(k){$(k).addEventListener('change',function(){majCreneaux();});});
  function majCreneaux(){
    var radios=f.querySelectorAll('input[name="creneau"]'), libre=null, perdu=false, n=NB(), nj=JOURS();
    var occupe=function(j,c){return PRIS.some(function(x){return x[0]===j&&x[1]===c;});};
    var jourLibre=function(j){return j&&!PLAGES.some(function(c){return occupe(j,c);});};
    var joursLibres=true; for(var a=0;a<nj;a++){if(!jourLibre(a?apres(jourChamp.value,a):jourChamp.value))joursLibres=false;}
    radios.forEach(function(r){
      var i=PLAGES.indexOf(r.value), reel=occupe(jourChamp.value,r.value);
      var bloque=nj?(i!==0||!joursLibres):n===2?(i===PLAGES.length-1||occupe(jourChamp.value,PLAGES[i+1])):false, pris=reel||bloque;
      r.disabled=pris; r.parentElement.classList.toggle('pris',pris);
      var sp=r.parentElement.querySelector('span'); if(sp){if(!sp.dataset.t)sp.dataset.t=sp.textContent; sp.textContent=pris?sp.dataset.t+(reel?' · déjà réservé':' · indisponible'):sp.dataset.t;}
      if(pris&&r.checked){r.checked=false;perdu=true;} if(!pris&&!libre)libre=r;
    });
    if(perdu&&libre) libre.checked=true;
    var dc=$('duree-chantier'); dc.hidden=!(nj||n===2);
    dc.textContent=nj>1?'Votre pose prend '+nj+' jours de suite : elle commence à 8h. Choisissez un premier jour libre.':nj?'Votre pose prend la journée : elle commence à 8h. Choisissez un jour libre.':n===2?'Votre pose prend environ 4 h : choisissez un créneau en début de matinée (8h) ou d\'après-midi (14h). Les créneaux trop courts sont indisponibles.':'';
    $('jour-complet').hidden=!Array.prototype.every.call(radios,function(r){return r.disabled;});
  }
  majCreneaux();
  fetch('/.netlify/functions/creneaux',{cache:'no-store'}).then(function(r){return r.ok?r.json():[];}).then(function(l){PRIS=l||[];majCreneaux();}).catch(function(){});

  // Photos : aperçu + réduction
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

  // Sauvegarde sur le téléphone + « demande incomplète » si le client quitte sans finir
  var CLE='devis-volet-v1', fini=false, envoyee='';
  function lire(){var o={};f.querySelectorAll('input,select,textarea').forEach(function(el){if(!el.name||el.type==='file'||el.type==='hidden'||el.name==='adresse_web')return;if(el.type==='radio'){if(el.checked)o[el.name]=el.value;}else if(el.value)o[el.name]=el.value;});return o;}
  function garder(){if(fini)return;try{localStorage.setItem(CLE,JSON.stringify(lire()));}catch(e){}}
  (function reprendre(){
    var o=null;try{o=JSON.parse(localStorage.getItem(CLE)||'null');}catch(e){}
    if(!o||!Object.keys(o).length)return;
    if(o.nombre_volets)$('nombre').value=o.nombre_volets; affichage();
    Object.keys(o).forEach(function(n){f.querySelectorAll('[name="'+n+'"]').forEach(function(el){if(el.type==='radio')el.checked=(el.value===o[n]);else el.value=o[n];});});
    $('reprise').hidden=false;
  })();
  $('effacer').addEventListener('click',function(){try{localStorage.removeItem(CLE);}catch(e){}location.reload();});
  f.addEventListener('input',garder); f.addEventListener('change',garder);
  calcul(); majCreneaux();
  function incomplete(){
    if(fini)return; var tel=($('tel').value||'').replace(/\D/g,''); if(tel.length<10)return;
    var o=lire(), resume='Volets roulants · '+Object.keys(o).filter(function(k){return ['nom','telephone','email'].indexOf(k)<0;}).map(function(k){return k+' : '+o[k];}).join(' · ');
    if(prixChamp.value) resume+=' · prix affiché : '+prixChamp.value;
    if(resume===envoyee)return; envoyee=resume;
    var d=new URLSearchParams({'form-name':'demande-incomplete',nom:o.nom||'',telephone:o.telephone||'',email:o.email||'',resume:resume,page:'volet'});
    try{if(!(navigator.sendBeacon&&navigator.sendBeacon('/',d)))fetch('/',{method:'POST',body:d,keepalive:true});}catch(e){}
  }
  window.addEventListener('pagehide',incomplete);

  // Envoi (Netlify Forms, formulaire « reservation-volet »)
  var etat=$('etat'), btn=$('envoyer');
  f.addEventListener('submit',function(ev){
    ev.preventDefault(); calcul();
    if(!f.reportValidity()) return;
    btn.disabled=true; btn.textContent='Envoi en cours…'; etat.textContent='';
    $('reference').value='V'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,6).toUpperCase();
    var data=new FormData(f);
    Promise.all(['photo','photo_acces'].map(function(id){return reduites[id]||Promise.resolve(null);})).then(function(ph){
      if(ph[0]) data.set('photo_fenetre',ph[0]);
      if(ph[1]) data.set('photo_acces',ph[1]);
      return fetch('/',{method:'POST',body:data});
    }).then(function(r){
      if(!r.ok) throw new Error(r.status);
      fini=true; try{localStorage.removeItem(CLE);}catch(e){}
      f.hidden=true; var m=$('merci'); m.hidden=false;
      var pr=parseInt(prixChamp.value,10), quand=jourChamp.value+', '+(f.querySelector('input[name="creneau"]:checked')||{}).value;
      $('merci-prix').textContent=(pr?'Prix annoncé : '+pr+' € · ':'')+'Pose : '+quand;
      if(!pr){ $('prepaiement').hidden=true; $('merci-titre').textContent='Votre demande est envoyée.'; $('merci-prix').textContent='Devis : nous regardons vos photos et nous vous rappelons avec un prix. Date souhaitée : '+quand; }
      else { var ac=TEST?1:acompteDe(pr); $('merci-ac').textContent=ac; $('btn-payer').href='/.netlify/functions/payer?ref='+encodeURIComponent($('reference').value)+'&p='+pr; $('merci-acompte').textContent='Votre date est réservée dès le paiement. Sans acompte, elle n\'est pas réservée. Nous vous envoyons ensuite le devis écrit.'+(pr>ac?' Le reste ('+(pr-ac)+' €) se paie à la fin de la pose.':''); }
      m.focus(); m.scrollIntoView({behavior:'smooth',block:'start'});
    }).catch(function(){
      btn.disabled=false; btn.textContent='Réserver ma pose';
      etat.innerHTML='L\'envoi n\'a pas marché. Réessayez, ou appelez-nous au <a href="tel:+33783386824">07 83 38 68 24</a>.';
    });
  });
})();
