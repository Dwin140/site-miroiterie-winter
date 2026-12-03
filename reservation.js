// Réservation en ligne d'un remplacement de verre simple (page /reservation-vitre/).
// Prix calculé selon la grille écrite dans outils/generer_site.py (RESA), passée dans data-grille du formulaire.
(function(){
  var f=document.getElementById('resa'); if(!f) return;
  var G=JSON.parse(f.getAttribute('data-grille'));
  var $=function(id){return document.getElementById(id);};
  var montant=$('prix-montant'), detail=$('prix-detail'), prixChamp=$('prix_estime'), detailChamp=$('detail_calcul');
  var arrondi5=function(x){return Math.round(x/5)*5;};

  function calcul(){
    var l=parseFloat($('largeur').value)||0, h=parseFloat($('hauteur').value)||0, n=parseInt($('nombre').value,10)||1;
    var v=f.querySelector('input[name="type_verre"]:checked'); var sup=v?parseFloat(v.getAttribute('data-sup')):0;
    if(!l||!h){montant.textContent='dès '+G.tranches[0][1]+' €';detail.textContent='Indiquez vos mesures pour voir le prix.';prixChamp.value='';detailChamp.value='';return;}
    var cote=Math.max(l,h), t=null;
    for(var i=0;i<G.tranches.length;i++){if(cote<=G.tranches[i][0]){t=G.tranches[i];break;}}
    if(!t){montant.textContent='Sur devis';detail.textContent='Verre de plus de '+(G.tranches[G.tranches.length-1][0]/100).toString().replace('.',',')+' m : envoyez quand même votre demande, nous vous appelons avec le prix.';prixChamp.value='Sur devis (plus grand côté '+cote+' cm)';detailChamp.value=l+' x '+h+' cm, '+n+' verre(s), '+(v?v.value:'');return;}
    var unite=t[1]+sup, total=unite+(n-1)*arrondi5(unite*G.sup);
    montant.textContent=total+' €';
    var txt=(v?v.value:'Verre')+' '+l+' × '+h+' cm'+(n>1?', '+n+' verres':'')+(t[2]===2?' · 2 compagnons (verre de plus de 2 m)':'')+' · fourni et posé';
    detail.textContent=txt;
    prixChamp.value=total+' €';
    detailChamp.value=txt+' · tranche jusqu\'à '+t[0]+' cm : '+t[1]+' € + verre '+sup+' €'+(n>1?' + '+(n-1)+' x '+arrondi5(unite*G.sup)+' €':'');
  }
  f.addEventListener('input',calcul); f.addEventListener('change',calcul); calcul();

  // Jours : aujourd'hui + 13 jours
  var jours=$('jours'), jourChamp=$('jour');
  var J=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  for(var k=0;k<14;k++){
    var d=new Date(); d.setDate(d.getDate()+k);
    var nom=k===0?'Aujourd\'hui':k===1?'Demain':J[d.getDay()];
    var val=J[d.getDay()]+' '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear();
    var b=document.createElement('button'); b.type='button'; b.className='jour'; b.setAttribute('role','radio'); b.setAttribute('aria-checked',k===0?'true':'false');
    b.dataset.val=val; b.innerHTML='<small>'+nom+'</small><b>'+d.getDate()+'</b><small>'+M[d.getMonth()]+'</small>';
    b.addEventListener('click',function(){jours.querySelectorAll('.jour').forEach(function(x){x.setAttribute('aria-checked','false');});this.setAttribute('aria-checked','true');jourChamp.value=this.dataset.val;});
    jours.appendChild(b); if(k===0) jourChamp.value=val;
  }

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

  // Envoi (Netlify Forms reçoit le formulaire et envoie l'e-mail avec les photos)
  var etat=$('etat'), btn=$('envoyer');
  f.addEventListener('submit',function(ev){
    ev.preventDefault(); calcul();
    if(!f.reportValidity()) return;
    btn.disabled=true; btn.textContent='Envoi en cours…'; etat.textContent='';
    var data=new FormData(f);
    Promise.all(['photo','photo_acces'].map(function(id){return reduites[id]||Promise.resolve(null);})).then(function(ph){
      if(ph[0]) data.set('photo_verre',ph[0]);
      if(ph[1]) data.set('photo_acces',ph[1]);
      return fetch('/',{method:'POST',body:data});
    }).then(function(r){
      if(!r.ok) throw new Error(r.status);
      f.hidden=true; var m=$('merci'); m.hidden=false;
      $('merci-prix').textContent=prixChamp.value?('Prix annoncé : '+prixChamp.value+' · '+jourChamp.value+', '+(f.querySelector('input[name="creneau"]:checked')||{}).value):'';
      m.focus(); m.scrollIntoView({behavior:'smooth',block:'start'});
    }).catch(function(){
      btn.disabled=false; btn.textContent='Réserver mon rendez-vous';
      etat.innerHTML='L\'envoi n\'a pas marché. Réessayez, ou appelez-nous au <a href="tel:+33783386824">07 83 38 68 24</a>.';
    });
  });
})();
