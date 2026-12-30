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
  var PERSO = '<svg viewBox="0 0 200 240" aria-hidden="true">'
   +'<defs><linearGradient id="pv-veste" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f27a35"/><stop offset="1" stop-color="#d4540f"/></linearGradient>'
   +'<linearGradient id="pv-casque" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde2"/></linearGradient>'
   +'<radialGradient id="pv-peau" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#a06a48"/><stop offset="1" stop-color="#7c4c30"/></radialGradient>'
   +'<clipPath id="pv-corps"><rect x="64" y="118" width="72" height="66" rx="20"/></clipPath></defs>'
   +'<ellipse cx="100" cy="230" rx="52" ry="6" fill="#000" opacity=".13"/>'
   // jambes et chaussures de sécurité
   +'<rect x="77" y="182" width="19" height="38" rx="7" fill="#2f3d59"/><rect x="104" y="182" width="19" height="38" rx="7" fill="#2f3d59"/>'
   +'<rect x="70" y="214" width="30" height="13" rx="6.5" fill="#1f2228"/><rect x="100" y="214" width="30" height="13" rx="6.5" fill="#1f2228"/>'
   +'<rect x="70" y="222" width="30" height="5" rx="2.5" fill="#e05a14"/><rect x="100" y="222" width="30" height="5" rx="2.5" fill="#e05a14"/>'
   // bras droit (au repos), gant
   +'<path d="M128 132 Q152 142 149 168" stroke="url(#pv-veste)" stroke-width="17" stroke-linecap="round" fill="none"/>'
   +'<path d="M140 146 l12 4" stroke="#e9edf1" stroke-width="5" stroke-linecap="round"/>'
   +'<circle cx="149" cy="172" r="10" fill="#4a5361"/><circle cx="146" cy="169" r="3" fill="#6b7482"/>'
   // veste de travail orange avec bandes réfléchissantes
   +'<rect x="64" y="118" width="72" height="66" rx="20" fill="url(#pv-veste)"/>'
   +'<g clip-path="url(#pv-corps)"><rect x="60" y="152" width="80" height="7" fill="#e9edf1"/><rect x="60" y="152" width="80" height="2" fill="#fff" opacity=".7"/></g>'
   +'<path d="M88 118 L100 134 L112 118" fill="#c24a0c"/><path d="M100 134 V178" stroke="#b9450b" stroke-width="2"/>'
   +'<rect x="106" y="126" width="20" height="15" rx="3" fill="#fff"/><g fill="#2b3038"><rect x="108.5" y="128.5" width="4" height="10" rx="2"/><rect x="114" y="128.5" width="4" height="10" rx="2"/><rect x="119.5" y="128.5" width="4" height="10" rx="2"/></g>'
   +'<g fill="#e05a14"><path d="M108.5 138.5 l4 -3 v3z"/><path d="M114 138.5 l4 -3 v3z"/><path d="M119.5 138.5 l4 -3 v3z"/></g>'
   // ceinture, boucle et mètre ruban
   +'<rect x="64" y="174" width="72" height="10" rx="3" fill="#2b2f36"/><rect x="95" y="174" width="10" height="10" rx="2" fill="#c9a54f"/>'
   +'<rect x="116" y="171" width="18" height="16" rx="4" fill="#f2c230"/><circle cx="125" cy="179" r="4" fill="#2b2f36"/><rect x="132" y="181" width="6" height="3" rx="1" fill="#d9dde2"/>'
   // bras gauche qui fait coucou, gant
   +'<g class="mv-bras"><path d="M72 132 Q48 130 45 104" stroke="url(#pv-veste)" stroke-width="17" stroke-linecap="round" fill="none"/>'
   +'<path d="M50 120 l-9 -6" stroke="#e9edf1" stroke-width="5" stroke-linecap="round"/>'
   +'<circle cx="45" cy="97" r="10" fill="#4a5361"/><circle cx="42" cy="94" r="3" fill="#6b7482"/></g>'
   // cou, oreilles, tête
   +'<rect x="92" y="108" width="16" height="14" rx="5" fill="#7c4c30"/>'
   +'<circle cx="64" cy="86" r="8" fill="#7c4c30"/><circle cx="136" cy="86" r="8" fill="#7c4c30"/>'
   +'<circle cx="100" cy="82" r="37" fill="url(#pv-peau)"/>'
   +'<g class="pv-yeux"><ellipse cx="87" cy="86" rx="7" ry="8" fill="#fff"/><ellipse cx="113" cy="86" rx="7" ry="8" fill="#fff"/>'
   +'<circle cx="88" cy="87" r="4.5" fill="#1c1f24"/><circle cx="114" cy="87" r="4.5" fill="#1c1f24"/><circle cx="89.5" cy="85" r="1.6" fill="#fff"/><circle cx="115.5" cy="85" r="1.6" fill="#fff"/></g>'
   +'<path d="M79 75 q8 -5 15 -1" stroke="#2b1a10" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M106 74 q7 -4 15 1" stroke="#2b1a10" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
   +'<circle cx="77" cy="99" r="5.5" fill="#e0806a" opacity=".45"/><circle cx="123" cy="99" r="5.5" fill="#e0806a" opacity=".45"/>'
   +'<path d="M90 100 Q100 112 110 100 Z" fill="#4a2414"/><path d="M95 105 Q100 109 105 105" fill="#e07a6a"/>'
   // casque de chantier blanc avec le petit logo
   +'<path d="M62 74 Q62 32 100 32 Q138 32 138 74 Z" fill="url(#pv-casque)"/><rect x="95" y="33" width="10" height="40" rx="5" fill="#fff"/>'
   +'<rect x="55" y="68" width="90" height="11" rx="5.5" fill="#e3e7ec"/><rect x="55" y="68" width="90" height="4" rx="2" fill="#fff"/>'
   +'<path d="M66 62 H134" stroke="#e05a14" stroke-width="3"/>'
   +'</svg>';
  var perso=$('chat-perso'); if(perso) perso.innerHTML=PERSO;
  function anime(c,ms){ if(!perso||!lent) return; perso.classList.remove('coucou','parle','joie'); void perso.offsetWidth; perso.classList.add(c); if(ms) setTimeout(function(){perso.classList.remove(c);},ms); }
  var OK=['Noté !','Parfait.','Très bien.','Ça marche.','C\'est noté.'], k=0, ok=function(){return OK[(k++)%OK.length]+' ';};

  // Formulaire caché tant que la discussion n'est pas finie (sauf demande reprise ou choix « formulaire classique »)
  function ouvrirForm(cible){
    f.hidden=false; suite.hidden=true; if(rp&&garde) rp.hidden=false;
    var v=f.querySelector('input[name="ville"]'); if(v&&!v.value) v.value=$('cp').value.replace(/\s*\(\d{5}\)\s*$/,'');
    var c=cible?$(cible):f; if(c){c.scrollIntoView({behavior:lent?'smooth':'auto',block:'start'});}
  }
  // Le question-réponse remplace le formulaire : même une demande gardée passe par le petit vitrier
  var rp=$('reprise'), garde=!!(rp&&!rp.hidden); if(rp) rp.hidden=true;
  f.hidden=true;
  // Ce que le petit vitrier a déjà demandé (verre, mesures, photos) n'est plus redemandé dans le formulaire (demande du 17/12/2026) :
  // il reste seulement coordonnées → créneau → adresse complète → paiement. Le prix est rappelé en haut.
  ['etape-verre','etape-mesures','etape-photos'].forEach(function(id){var x=$(id); if(x) x.hidden=true;});
  var pl=$('prix-live'), ec=$('etape-coord'); if(pl&&ec) ec.parentNode.insertBefore(pl,ec);
  [['etape-coord',1],['etape-creneau',2],['etape-adresse',3]].forEach(function(e){var x=$(e[0]); var s=x&&x.querySelector('legend span'); if(s) s.textContent=e[1];});
  // Les champs photo passent dans la discussion (toujours liés au formulaire par form="resa")
  var fich=$('chat-fichiers');
  ['photo','photo_acces'].forEach(function(id){var i=$(id); if(i&&fich){ i.setAttribute('form','resa'); fich.appendChild(i); }});
  var cf=$('chat-formulaire'); if(cf) cf.addEventListener('click',function(e){e.preventDefault();chat.hidden=true;ouvrirForm();});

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

  // Mesures au curseur (demande de Dwinter du 30/12/2026 : « pas besoin de les écrire ») : on fait glisser,
  // + / − pour ajuster au centimètre, la vitre dessinée change de taille. fn(largeur, hauteur)
  function curseurs(fn){
    zone.innerHTML=''; var l=parseInt($('largeur').value,10)||60, h=parseInt($('hauteur').value,10)||100, MAX=300;
    var fo=document.createElement('form'); fo.className='chat-mesures'; fo.noValidate=true;
    var ligne=function(id,nom,v){return '<div class="cm-ligne"><label for="'+id+'">'+nom+' <output id="'+id+'-o">'+v+' cm</output></label>'
      +'<div class="cm-regle"><button type="button" class="cm-pas" data-c="'+id+'" data-d="-1" aria-label="'+nom+' : 1 cm de moins">−</button>'
      +'<input type="range" id="'+id+'" min="10" max="'+MAX+'" step="1" value="'+v+'">'
      +'<button type="button" class="cm-pas" data-c="'+id+'" data-d="1" aria-label="'+nom+' : 1 cm de plus">+</button></div></div>';};
    fo.innerHTML='<div class="cm-champs">'+ligne('c-l','Largeur',l)+ligne('c-h','Hauteur',h)+'</div>'
      +'<div class="cm-apercu" aria-hidden="true"><span class="cm-vitre" id="cm-vitre"></span><small id="cm-surf"></small></div>'
      +'<button class="btn" type="submit">Valider</button>';
    zone.appendChild(fo);
    var il=fo.querySelector('#c-l'), ih=fo.querySelector('#c-h'), v=fo.querySelector('#cm-vitre');
    function maj(){ l=+il.value; h=+ih.value; fo.querySelector('#c-l-o').textContent=l+' cm'; fo.querySelector('#c-h-o').textContent=h+' cm';
      var k=96/Math.max(200,l,h); v.style.width=Math.max(8,l*k)+'px'; v.style.height=Math.max(8,h*k)+'px';
      fo.querySelector('#cm-surf').textContent=(l*h/1e4).toFixed(2).replace('.',',')+' m²'; }
    il.addEventListener('input',maj); ih.addEventListener('input',maj);
    fo.addEventListener('click',function(e){ var b=e.target.closest('.cm-pas'); if(!b) return; var i=fo.querySelector('#'+b.dataset.c); i.value=Math.min(MAX,Math.max(10,+i.value+(+b.dataset.d))); maj(); });
    fo.addEventListener('submit',function(e){ e.preventDefault(); repond(l+' cm × '+h+' cm'); fn(String(l),String(h)); });
    maj(); bas();
  }

  var em=$('emplacement'), mq=false;
  function qEmplacement(){
    var opts=[].slice.call(em.options).filter(function(o){return o.value;}).map(function(o){return [o.text,o.value];});
    if(opts.length===1){ fixer(em,opts[0][1]); mq=/Marquise/.test(opts[0][1]); anime('coucou',1800); return dit('Bonjour ! Je suis le petit vitrier de Miroiterie Winter. Je vous fais le prix de votre <b>marquise ou verrière</b> tout de suite. Quel verre faut-il mettre ?',qVerre); }
    anime('coucou',1800); dit('Bonjour ! Je suis le petit vitrier de Miroiterie Winter. Je vous fais le prix tout de suite, en quelques questions. <b>Où est le verre à remplacer ?</b><small>Paroi ou pare-douche : c\'est du verre de sécurité spécial, sur devis seulement.</small>',function(){
      boutons(opts,function(v){ fixer(em,v); mq=/Marquise/.test(v); qVerre(); });
    });
  }
  function qVerre(){
    var r=[].slice.call(f.querySelectorAll('input[name="type_verre"]')).map(function(x){var s=x.parentElement;return [x.value,x.getAttribute('data-cle'),(s.querySelector('small')||{}).textContent||''];});
    var go=function(){ boutons(r,function(cle){
      var x=f.querySelector('input[name="type_verre"][data-cle="'+cle+'"]'); if(x){x.checked=true;x.dispatchEvent(new Event('change',{bubbles:true}));}
      if(cle==='double'||cle==='miroir') return dit('Pour un '+(cle==='double'?'double vitrage':'miroir')+', le prix se fait <b>sur devis</b>. Donnez-moi quand même les mesures : avec vos photos, nous vous répondons vite avec un prix.',qHauteur);
      qHauteur();
    }); };
    if(fil.children.length>1) dit(ok()+'<b>Quel type de verre ?</b> Pas sûr ? Choisissez « Je ne sais pas » : on le verra sur votre photo.',go); else go();
  }
  function qHauteur(){
    // (flux : type de verre → hauteur → forme si marquise → nombre)
    var o=[].slice.call($('hauteur_sol').options).filter(function(x){return x.value;}).map(function(x){return [x.text,x.value];});
    // Demandé pour TOUS les verres (demande de Dwinter du 30/12/2026), pas seulement les marquises : à 2 m et plus, supplément par verre compté dans le prix, jamais détaillé.
    var q=mq?'<b>À quelle hauteur</b> est la marquise ou la verrière, à peu près ?':'<b>Le verre est-il en hauteur ?</b> Depuis là où l\'on se tient pour travailler (une fenêtre d\'étage changée de l\'intérieur est « à hauteur d\'homme »).';
    dit(ok()+q,function(){ boutons(o,function(v){ fixer($('hauteur_sol'),v); mq?qForme():qNombre(); }); });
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
    var n=parseInt($('nombre').value,10)||1, mv=$('mesures-verres'); if(mv) fixer(mv,'');
    var expl=' Pas besoin d\'être précis : nous coupons le verre sur place à la bonne taille.';
    var une=function(intro){ dit(intro+expl,function(){ curseurs(function(l,h){ fixer($('largeur'),l); fixer($('hauteur'),h); qVille(); }); }); };
    if(n<2||!mv) return une('Je sors mon mètre… <b>Réglez les mesures du verre</b> en faisant glisser les ronds orange.');
    // Plusieurs verres : ont-ils tous la même taille ? Sinon, une mesure par verre (demande de Dwinter du 30/12/2026).
    dit(ok()+'Les '+n+' verres font-ils <b>tous les mêmes mesures</b> ?',function(){
      boutons([['Oui, la même taille','oui'],['Non, des tailles différentes','non']],function(v){
        if(v==='oui') return une('Je sors mon mètre… <b>Réglez les mesures d\'un verre</b> en faisant glisser les ronds orange.');
        var L=[];
        (function suivant(){
          var i=L.length;
          dit((i?ok():'Je sors mon mètre… On fait verre par verre. ')+'<b>Verre '+(i+1)+' sur '+n+'</b> : réglez ses mesures.'+(i?'':expl),function(){
            curseurs(function(l,h){
              L.push([+l,+h]); if(L.length<n){ fixer($('largeur'),l); fixer($('hauteur'),h); return suivant(); }
              // Le plus grand verre va dans largeur / hauteur (lecture rapide, e-mails) ; le détail verre par verre dans mesures_verres.
              var g=L.slice().sort(function(a,b){return b[0]*b[1]-a[0]*a[1];})[0];
              fixer($('largeur'),String(g[0])); fixer($('hauteur'),String(g[1]));
              fixer(mv,L.map(function(x){return x[0]+'x'+x[1];}).join(';')); qVille();
            });
          });
        })();
      });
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
      if(chiffre) anime('joie',1600); zone.innerHTML=''; setTimeout(qPhoto,lent?900:0);
    });
  }
  // Photos demandées dans la discussion (obligatoires)
  function boutonPhoto(id,texte,fn){
    var inp=$(id); zone.innerHTML='';
    var l=document.createElement('label'); l.className='btn chat-photo'; l.htmlFor=id;
    l.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg> '+esc(texte);
    zone.appendChild(l); bas();
    var h=function(){ if(!inp.files||!inp.files[0]) return; inp.removeEventListener('change',h);
      var b=document.createElement('div'); b.className='bulle moi bulle-photo'; var im=document.createElement('img'); im.alt='Votre photo'; im.src=URL.createObjectURL(inp.files[0]); b.appendChild(im); fil.appendChild(b);
      zone.innerHTML=''; fn(); };
    inp.addEventListener('change',h);
  }
  function aDeja(id){ var i=$(id); return i&&i.files&&i.files.length; }
  function qPhoto(){
    if(aDeja('photo')) return qPhotoAcces();
    dit('Maintenant, <b>une photo du verre</b>, en entier avec le cadre. Elle nous montre le type de verre et le cadre.',function(){ boutonPhoto('photo','Photo du verre',qPhotoAcces); });
  }
  function qPhotoAcces(){
    if(aDeja('photo_acces')) return qAcces();
    dit(ok()+'Et <b>une photo de l\'accès</b> : l\'escalier, le couloir, ou la fenêtre vue de loin.',function(){ boutonPhoto('photo_acces','Photo de l\'accès',qAcces); });
  }
  function qAcces(){
    var s=f.querySelector('select[name="acces"]'); var o=[].slice.call(s.options).filter(function(x){return x.value;}).map(function(x){return [x.text,x.value];});
    dit(ok()+'<b>Le verre est à quel niveau ?</b>',function(){ boutons(o,function(v){ fixer(s,v); dit('Merci ! Il ne reste que vos coordonnées, le créneau et l\'adresse.',function(){ zone.innerHTML=''; suite.hidden=false; bas(); }); }); });
  }
  $('chat-reserver').addEventListener('click',function(){ ouvrirForm('etape-coord'); setTimeout(function(){var n=$('nom'); if(n) n.focus({preventScroll:true});},500); });
  $('chat-recommencer').addEventListener('click',function(){ fil.innerHTML=''; zone.innerHTML=''; suite.hidden=true; f.hidden=true; mq=false; qEmplacement(); });
  // Lancement quand la discussion arrive à l'écran
  function accueil(){
    if(!garde) return qEmplacement();
    anime('coucou',1800); dit('Re-bonjour ! J\'ai gardé votre demande de la dernière fois. <b>On la reprend ?</b>',function(){
      boutons([['Oui, reprendre ma demande','oui'],['Non, recommencer','non']],function(v){
        if(v==='oui'){ zone.innerHTML=''; mq=/Marquise/.test(em.value); return prix(); }
        try{localStorage.removeItem('resa-vitre-v1');}catch(e){} garde=false; qEmplacement();
      });
    });
  }
  var parti=false, go=function(){ if(!parti){ parti=true; accueil(); } };
  if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ io.disconnect(); go(); } },{threshold:.2}); io.observe(chat); } else go();
})();
