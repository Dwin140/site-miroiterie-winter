// Devis en conversation (demande de Dwinter du 17/12/2026) : les questions arrivent une par une, comme une discussion,
// avec des boutons de réponse. Ce n'est PAS une IA : chaque réponse remplit le formulaire de réservation (#resa)
// et le prix vient du même calcul (reservation.js, grille RESA). À la fin : le prix, puis « Réserver mon créneau »
// ouvre la suite du formulaire (coordonnées, photos, créneau, adresse, acompte).
(function(){
  var chat=document.getElementById('chat'), f=document.getElementById('resa'); if(!chat||!f) return;
  var $=function(id){return document.getElementById(id);};
  var fil=$('chat-fil'), zone=$('chat-reponse'), suite=$('chat-suite');
  var lent=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var esc=function(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;};
  // Le petit vitrier (mascotte du 16/12/2026) revient SEULEMENT ici, comme guide du devis (demande de Dwinter du 17/12/2026).
  // Il fait coucou au début, bouge la tête quand il « écrit », saute de joie quand le prix arrive.
  var PERSO = '<svg viewBox="0 0 200 220" aria-hidden="true">'
   +'<ellipse cx="100" cy="212" rx="50" ry="6" fill="#000" opacity=".12"/>'
   +'<g class="mv-jambe mv-jg"><rect x="80" y="166" width="14" height="38" rx="6" fill="#2b3038"/><rect x="74" y="198" width="24" height="10" rx="5" fill="#1c1f24"/></g>'
   +'<g class="mv-jambe mv-jd"><rect x="106" y="166" width="14" height="38" rx="6" fill="#2b3038"/><rect x="102" y="198" width="24" height="10" rx="5" fill="#1c1f24"/></g>'
   +'<rect x="70" y="106" width="60" height="70" rx="16" fill="#e05a14"/><rect x="84" y="116" width="32" height="24" rx="4" fill="#c94d10"/>'
   +'<g class="mv-bras"><path d="M74 122 q-22 6 -24 -20" stroke="#8d5a3b" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="50" cy="100" r="8" fill="#8d5a3b"/></g>'
   +'<circle cx="100" cy="72" r="34" fill="#8d5a3b"/>'
   +'<g class="mv-yeux"><circle cx="89" cy="72" r="5.5" fill="#1c1f24"/><circle cx="111" cy="72" r="5.5" fill="#1c1f24"/><circle cx="91" cy="70" r="1.8" fill="#fff"/><circle cx="113" cy="70" r="1.8" fill="#fff"/></g>'
   +'<path d="M90 87 q10 8 20 0" stroke="#1c1f24" stroke-width="4" fill="none" stroke-linecap="round"/>'
   +'<path d="M64 62 q36 -42 72 0 z" fill="#f4f4f4"/><rect x="60" y="58" width="80" height="9" rx="4.5" fill="#d9d9d9"/>'
   +'<path d="M126 122 q20 8 20 32" stroke="#8d5a3b" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="146" cy="156" r="8" fill="#8d5a3b"/>'
   +'</svg>';
  var perso=$('chat-perso'); if(perso) perso.innerHTML=PERSO;
  function anime(c,ms){ if(!perso||!lent) return; perso.classList.remove('coucou','parle','joie'); void perso.offsetWidth; perso.classList.add(c); if(ms) setTimeout(function(){perso.classList.remove(c);},ms); }
  var OK=['Noté !','Parfait.','Très bien.','Ça marche.','C\'est noté.'], k=0, ok=function(){return OK[(k++)%OK.length]+' ';};

  // Formulaire caché tant que la discussion n'est pas finie (sauf demande reprise ou choix « formulaire classique »)
  function ouvrirForm(cible){
    f.hidden=false; suite.hidden=true;
    var c=cible?$(cible):f; if(c){c.scrollIntoView({behavior:lent?'smooth':'auto',block:'start'});}
  }
  if($('reprise')&&!$('reprise').hidden){ chat.hidden=true; f.hidden=false; return; }
  f.hidden=true;
  $('chat-formulaire').addEventListener('click',function(e){e.preventDefault();chat.hidden=true;ouvrirForm();});

  function fixer(el,val){ if(!el)return; el.value=val; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
  function bas(){ var r=chat.getBoundingClientRect(); if(r.bottom>innerHeight) window.scrollBy({top:Math.min(r.bottom-innerHeight+16,400),behavior:lent?'smooth':'auto'}); }
  function dit(html,ok){
    anime('parle'); var b=document.createElement('div'); b.className='bulle bot ecrit'; b.innerHTML='<span class="points"><i></i><i></i><i></i></span>'; fil.appendChild(b); bas();
    setTimeout(function(){ if(perso) perso.classList.remove('parle'); b.classList.remove('ecrit'); b.innerHTML=html; bas(); if(ok) ok(); }, lent?650:0);
  }
  function repond(t){ var b=document.createElement('div'); b.className='bulle moi'; b.textContent=t; fil.appendChild(b); zone.innerHTML=''; }
  // choix : [[texte, valeur, petit texte]] ; fn(valeur, texte)
  function boutons(choix,fn){
    zone.innerHTML=''; choix.forEach(function(c){
      var b=document.createElement('button'); b.type='button'; b.className='chat-choix';
      b.innerHTML='<b>'+esc(c[0])+'</b>'+(c[2]?'<small>'+esc(c[2])+'</small>':'');
      b.addEventListener('click',function(){repond(c[0]);fn(c[1],c[0]);}); zone.appendChild(b);
    }); bas();
  }
  // champs : [[id, libellé, type, placeholder, liste]] ; fn([valeurs])
  function saisie(champs,bouton,fn){
    zone.innerHTML=''; var fo=document.createElement('form'); fo.className='chat-saisie'; fo.noValidate=true;
    champs.forEach(function(c){ fo.insertAdjacentHTML('beforeend','<label>'+esc(c[1])+'<input id="'+c[0]+'" type="'+c[2]+'"'+(c[2]==='number'?' inputmode="numeric" min="1" max="400"':'')+' placeholder="'+esc(c[3]||'')+'"'+(c[4]?' list="'+c[4]+'" autocomplete="off"':'')+'></label>'); });
    fo.insertAdjacentHTML('beforeend','<button class="btn" type="submit">'+esc(bouton)+'</button><p class="chat-erreur" hidden></p>');
    fo.addEventListener('submit',function(e){
      e.preventDefault(); var v=champs.map(function(c){return (fo.querySelector('#'+c[0]).value||'').trim();});
      if(v.some(function(x){return !x;})){var er=fo.querySelector('.chat-erreur');er.hidden=false;er.textContent='Il manque une réponse.';return;}
      repond(champs.map(function(c,i){return v[i]+(c[2]==='number'?' cm':'');}).join(champs[0][2]==='number'?' × ':' · ')); fn(v);
    });
    zone.appendChild(fo); var p=fo.querySelector('input'); if(p&&matchMedia('(min-width:760px)').matches) p.focus(); bas();
  }

  var em=$('emplacement'), mq=false;
  function qEmplacement(){
    var opts=[].slice.call(em.options).filter(function(o){return o.value;}).map(function(o){return [o.text,o.value];});
    if(opts.length===1){ fixer(em,opts[0][1]); mq=/Marquise/.test(opts[0][1]); anime('coucou',1800); return dit('Bonjour ! Je suis le petit vitrier de Miroiterie Winter. Je vous fais le prix de votre <b>marquise ou verrière</b> tout de suite. Quel verre faut-il mettre ?',qVerre); }
    anime('coucou',1800); dit('Bonjour ! Je suis le petit vitrier de Miroiterie Winter. Je vous fais le prix tout de suite, en quelques questions. <b>Où est le verre à remplacer ?</b>',function(){
      boutons(opts,function(v){ fixer(em,v); mq=/Marquise/.test(v); qVerre(); });
    });
  }
  function qVerre(){
    var r=[].slice.call(f.querySelectorAll('input[name="type_verre"]')).map(function(x){var s=x.parentElement;return [x.value,x.getAttribute('data-cle'),(s.querySelector('small')||{}).textContent||''];});
    var go=function(){ boutons(r,function(cle){
      var x=f.querySelector('input[name="type_verre"][data-cle="'+cle+'"]'); if(x){x.checked=true;x.dispatchEvent(new Event('change',{bubbles:true}));}
      if(cle==='double'||cle==='miroir') return dit('Pour un '+(cle==='double'?'double vitrage':'miroir')+', le prix se fait <b>sur devis</b>. Donnez-moi quand même les mesures : avec vos photos, nous vous répondons vite avec un prix.',mq?qHauteur:qNombre);
      mq?qHauteur():qNombre();
    }); };
    if(fil.children.length>1) dit(ok()+'<b>Quel type de verre ?</b> Pas sûr ? Choisissez « Je ne sais pas » : on le verra sur votre photo.',go); else go();
  }
  function qHauteur(){
    var o=[].slice.call($('hauteur_sol').options).filter(function(x){return x.value;}).map(function(x){return [x.text,x.value];});
    dit(ok()+'<b>À quelle hauteur</b> est la marquise ou la verrière, à peu près ?',function(){ boutons(o,function(v){ fixer($('hauteur_sol'),v); qForme(); }); });
  }
  function qForme(){
    var o=[].slice.call($('forme').options).filter(function(x){return x.value;}).map(function(x){return [x.text,x.value];});
    dit('<b>Les verres sont droits ou arrondis</b> (le bout en arc) ?',function(){ boutons(o,function(v){ fixer($('forme'),v); v==='melange'?qArcs():qNombre(); }); });
  }
  function qArcs(){
    dit('Combien de verres sont <b>arrondis</b> ?',function(){ saisie([['c-arcs','Verres arrondis','number','ex. 2']],'Valider',function(v){ fixer($('arcs'),String(Math.min(20,Math.max(1,parseInt(v[0],10)||1)))); qNombre(); }); });
  }
  function qNombre(){
    dit(ok()+'<b>Combien de verres</b> faut-il remplacer ?',function(){
      boutons([['1 verre','1'],['2 verres','2'],['3 verres','3'],['4 verres','4'],['Plus de 4','plus']],function(v){
        if(v!=='plus'){ fixer($('nombre'),v); return qMesures(); }
        dit('Combien exactement ? (jusqu\'à 20 en ligne)',function(){ saisie([['c-nb','Nombre de verres','number','ex. 8']],'Valider',function(x){ fixer($('nombre'),String(Math.min(20,Math.max(1,parseInt(x[0],10)||1)))); qMesures(); }); });
      });
    });
  }
  function qMesures(){
    var n=parseInt($('nombre').value,10)||1;
    dit('Je sors mon mètre… <b>Les mesures du verre</b>, à peu près, en centimètres'+(n>1?' (le plus grand si elles changent)':'')+'. Pas besoin d\'être précis : nous coupons le verre sur place à la bonne taille.',function(){
      saisie([['c-l','Largeur (cm)','number','ex. 60'],['c-h','Hauteur (cm)','number','ex. 100']],'Valider',function(v){ fixer($('largeur'),v[0]); fixer($('hauteur'),v[1]); qVille(); });
    });
  }
  function qVille(){
    dit(ok()+'<b>Dans quelle ville</b> se trouve le verre ? (pour le déplacement)',function(){
      saisie([['c-ville','Ville ou code postal','text','ex. Rosny-sous-Bois','liste-villes']],'Valider',function(v){ fixer($('cp'),v[0]); qTrou(); });
    });
  }
  function qTrou(){
    var cle=(f.querySelector('input[name="type_verre"]:checked')||{}).getAttribute?f.querySelector('input[name="type_verre"]:checked').getAttribute('data-cle'):'';
    if(cle==='double'||cle==='miroir') return prix();
    dit('Dernière question : faut-il <b>un trou dans le verre</b> ?',function(){
      boutons([['Non','',''],['Oui, pour une chatière','chatiere'],['Oui, pour une clim ou un tuyau','clim']],function(v){ fixer($('trou'),v); prix(); });
    });
  }
  function prix(){
    var m=$('prix-montant').textContent, d=$('prix-detail').textContent, chiffre=/^\d+ €$/.test(m);
    var ac=chiffre?Math.ceil(parseInt(m,10)/2/5)*5:0;
    var html=chiffre?'Votre prix tout compris (verre, pose et déplacement) : <span class="chat-prix">'+esc(m)+'</span><small>'+esc(d)+'</small>Pour réserver votre créneau, l\'acompte est de <b>'+ac+' €</b>. Le reste se paie à la fin.'
      :/Sur devis/.test(m)?'C\'est <b>sur devis</b> : '+esc(d)+' Continuez avec vos photos, nous vous répondons avec un prix.'
      :'Votre prix : <span class="chat-prix">'+esc(m)+'</span><small>'+esc(d)+'</small>';
    dit((chiffre?'Et voilà ! ':'')+html,function(){
      if(chiffre) anime('joie',1600); zone.innerHTML=''; suite.hidden=false; bas();
    });
  }
  $('chat-reserver').addEventListener('click',function(){ ouvrirForm('etape-coord'); setTimeout(function(){var n=$('nom'); if(n) n.focus({preventScroll:true});},500); });
  $('chat-recommencer').addEventListener('click',function(){ fil.innerHTML=''; zone.innerHTML=''; suite.hidden=true; f.hidden=true; mq=false; qEmplacement(); });
  // Lancement quand la discussion arrive à l'écran
  var parti=false, go=function(){ if(!parti){ parti=true; qEmplacement(); } };
  if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ io.disconnect(); go(); } },{threshold:.2}); io.observe(chat); } else go();
})();
