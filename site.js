// Apparition en douceur des blocs au défilement (coupée si l'appareil demande moins de mouvement).
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.documentElement.classList.add('js');
  var els=document.querySelectorAll('section .wrap>*, .services>div, .reviews>figure, .faq-liste>details, .contact .wrap>*');
  els.forEach(function(el){el.classList.add('reveal');var k=Array.prototype.indexOf.call(el.parentElement.children,el);el.style.transitionDelay=(Math.min(k,7)*70)+'ms';});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('vu');io.unobserve(t);setTimeout(function(){t.style.transitionDelay='';},1200);}});},{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(el){io.observe(el);});
})();


// Diaporama avant / après : défile seul toutes les 4,5 s, s'arrête dès que le visiteur touche, flèches et points.
(function(){
  var auto=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.diaporama').forEach(function(d){
    var piste=d.querySelector('.dia-piste'),vues=d.querySelectorAll('.dia-vue'),pts=d.querySelectorAll('.dia-point'),n=vues.length,timer=null,arret=false;
    if(n<2)return;
    function idx(){return Math.round(piste.scrollLeft/piste.clientWidth)}
    function aller(k){k=(k+n)%n;piste.scrollTo({left:k*piste.clientWidth,behavior:'smooth'})}
    function maj(){var k=idx();pts.forEach(function(p,i){p.setAttribute('aria-current',i===k?'true':'false')})}
    function stop(){arret=true;clearInterval(timer);timer=null}
    function go(){if(auto&&!arret&&!timer)timer=setInterval(function(){aller(idx()+1)},4500)}
    piste.addEventListener('scroll',function(){clearTimeout(piste._t);piste._t=setTimeout(maj,60)},{passive:true});
    d.querySelector('.dia-prec').addEventListener('click',function(){stop();aller(idx()-1)});
    d.querySelector('.dia-suiv').addEventListener('click',function(){stop();aller(idx()+1)});
    pts.forEach(function(p,i){p.addEventListener('click',function(){stop();aller(i)})});
    piste.addEventListener('touchstart',stop,{passive:true});
    piste.addEventListener('mouseenter',function(){clearInterval(timer);timer=null});
    piste.addEventListener('mouseleave',go);
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)go();else{clearInterval(timer);timer=null}})}).observe(d)}else go();
    maj();
  });
})();

/* Petit vitrier qui se balade (mascotte choisie par Dwinter le 16/12/2026).
   Il marche sur la barre « Appeler » (téléphone) ou en bas de l'écran (ordinateur),
   s'arrête, fait coucou et parle. Un toucher : il montre le numéro. « × » : il part pour la visite. */
(function(){
  if(location.pathname.indexOf('/reservation-vitre')===0) return;
  try{ if(sessionStorage.getItem('mw-vitrier-parti')) return; }catch(e){}
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svg = '<svg viewBox="0 0 200 220" aria-hidden="true">'
   +'<ellipse cx="100" cy="212" rx="50" ry="6" fill="#000" opacity=".12"/>'
   +'<g class="mv-jambe mv-jg"><rect x="80" y="166" width="14" height="38" rx="6" fill="#2b3038"/><rect x="74" y="198" width="24" height="10" rx="5" fill="#1c1f24"/></g>'
   +'<g class="mv-jambe mv-jd"><rect x="106" y="166" width="14" height="38" rx="6" fill="#2b3038"/><rect x="102" y="198" width="24" height="10" rx="5" fill="#1c1f24"/></g>'
   +'<rect x="70" y="106" width="60" height="70" rx="16" fill="#e05a14"/><rect x="84" y="116" width="32" height="24" rx="4" fill="#c94d10"/>'
   +'<g class="mv-bras"><path d="M74 122 q-22 6 -24 -20" stroke="#8d5a3b" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="50" cy="100" r="8" fill="#8d5a3b"/></g>'
   +'<circle cx="100" cy="72" r="34" fill="#8d5a3b"/>'
   +'<g class="mv-yeux"><circle cx="89" cy="72" r="5.5" fill="#1c1f24"/><circle cx="111" cy="72" r="5.5" fill="#1c1f24"/><circle cx="91" cy="70" r="1.8" fill="#fff"/><circle cx="113" cy="70" r="1.8" fill="#fff"/></g>'
   +'<path d="M90 87 q10 8 20 0" stroke="#1c1f24" stroke-width="4" fill="none" stroke-linecap="round"/>'
   +'<path d="M64 62 q36 -42 72 0 z" fill="#f4f4f4"/><rect x="60" y="58" width="80" height="9" rx="4.5" fill="#d9d9d9"/>'
   +'<g transform="rotate(8 157 125)"><rect x="130" y="72" width="54" height="104" rx="3" fill="#cfe2f1" fill-opacity=".92" stroke="#9fb6c9" stroke-width="2"/><path d="M141 85 l15 -2 -13 22z" fill="#fff" opacity=".7"/></g>'
   +'<path d="M126 132 l18 -6" stroke="#8d5a3b" stroke-width="12" stroke-linecap="round"/>'
   +'<circle cx="150" cy="125" r="10" fill="#5f6670"/><rect x="143" y="112" width="18" height="6" rx="3" fill="#e05a14"/>'
   +'</svg>';
  var phrases = ['Vitre cassée ? Appelez-moi !','Une photo par SMS, et on vous dit le prix.','On intervient 24h/24, 7 jours sur 7.','Miroir, fenêtre, serrure : on s’en occupe.'];
  var el = document.createElement('div');
  el.className = 'mv'; el.setAttribute('role','complementary'); el.setAttribute('aria-label','Petit vitrier');
  el.innerHTML = '<div class="mv-bulle" hidden><span class="mv-txt"></span> <a class="mv-tel" href="tel:+33783386824">07 83 38 68 24</a></div>'
    + '<button class="mv-perso" type="button" aria-label="Parler au petit vitrier">' + svg + '</button>'
    + '<button class="mv-ferme" type="button" aria-label="Faire partir le petit vitrier">×</button>';
  document.body.appendChild(el);
  var perso = el.querySelector('.mv-perso'), bulle = el.querySelector('.mv-bulle'), txt = el.querySelector('.mv-txt');
  var barre = document.querySelector('.appel-fixe');
  var x = -120, n = 0, minuterie = null, cache = null;
  function sol(){
    var b = 12;
    if(barre && getComputedStyle(barre).display !== 'none'){ var r = barre.getBoundingClientRect(); b = window.innerHeight - r.top - 6; }
    el.style.bottom = Math.max(0,b) + 'px';
  }
  function largeur(){ return Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth); }
  function dire(t, duree){
    txt.textContent = t; el.classList.toggle('bulle-d', x > largeur()/2); bulle.hidden = false; el.classList.add('parle');
    clearTimeout(cache); cache = setTimeout(function(){ bulle.hidden = true; el.classList.remove('parle'); }, duree || 4200);
  }
  function marcher(vers, fin){
    var d = Math.abs(vers - x), t = Math.max(600, d / 70 * 1000);
    el.classList.toggle('gauche', vers < x); el.classList.add('marche');
    el.style.transition = 'transform ' + t + 'ms linear';
    el.style.transform = 'translateX(' + vers + 'px)';
    x = vers;
    minuterie = setTimeout(function(){ el.classList.remove('marche'); fin && fin(); }, t);
  }
  function coucou(){ el.classList.add('coucou'); setTimeout(function(){ el.classList.remove('coucou'); }, 1600); }
  function balade(){
    if(document.hidden){ minuterie = setTimeout(balade, 3000); return; }
    var w = largeur(), taille = el.offsetWidth || 80;
    var vers = 8 + Math.random() * Math.max(0, w - taille - 60);
    marcher(vers, function(){
      coucou();
      if(n % 2 === 0) dire(phrases[(n/2) % phrases.length]);
      n++;
      minuterie = setTimeout(balade, 5500 + Math.random()*4000);
    });
  }
  perso.addEventListener('click', function(){ coucou(); dire('Besoin d’un vitrier ? Appelez :', 6000); });
  el.querySelector('.mv-ferme').addEventListener('click', function(){
    try{ sessionStorage.setItem('mw-vitrier-parti','1'); }catch(e){}
    clearTimeout(minuterie); el.classList.add('marche','gauche');
    el.style.transition = 'transform 900ms linear'; el.style.transform = 'translateX(-140px)';
    setTimeout(function(){ el.remove(); }, 950);
  });
  sol(); window.addEventListener('resize', sol);
  window.addEventListener('scroll', function(){ if(!el.classList.contains('marche')) sol(); }, {passive:true});
  if(calme){ x = 8; el.style.transform = 'translateX(8px)'; el.classList.add('pose'); return; }
  el.style.transform = 'translateX(-120px)';
  setTimeout(function(){ marcher(16, function(){ coucou(); dire(phrases[0], 5000); n = 1; minuterie = setTimeout(balade, 7000); }); }, document.getElementById('intro-fenetre') ? 3200 : 1500);
})();
