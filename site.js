// Apparition en douceur des blocs au défilement (coupée si l'appareil demande moins de mouvement).
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.documentElement.classList.add('js');
  var els=document.querySelectorAll('section .wrap>*, .services>div, .reviews>figure, .faq-liste>details, .contact .wrap>*');
  els.forEach(function(el){el.classList.add('reveal');var k=Array.prototype.indexOf.call(el.parentElement.children,el);el.style.transitionDelay=(Math.min(k,7)*70)+'ms';});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('vu');io.unobserve(t);setTimeout(function(){t.style.transitionDelay='';},1200);}});},{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(el){io.observe(el);});
})();

// Aperçu des 3 propositions de design (?design=1, 2 ou 3). Sans ce paramètre, le site reste tel quel.
// À retirer quand Dwinter aura choisi : le design retenu sera fusionné dans style.css.
(function(){
  var F={'1':'1-anthracite','2':'2-verre-miroir','3':'3-clair-elegant'},N={'1':'Anthracite','2':'Verre & miroir','3':'Clair élégant','0':'Actuel'};
  var m=location.search.match(/[?&]design=(\d)/),d=null;
  try{if(m){d=m[1];sessionStorage.setItem('design',d);}else{d=sessionStorage.getItem('design');}}catch(e){d=m&&m[1];}
  if(!d)return;
  if(F[d]){var l=document.createElement('link');l.rel='stylesheet';l.href='/designs/'+F[d]+'.css';document.head.appendChild(l);}
  var bar=document.createElement('div');
  bar.setAttribute('style','position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:40;display:flex;gap:4px;background:rgba(20,22,26,.88);padding:5px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.3);font:600 13px system-ui,sans-serif');
  ['1','2','3','0'].forEach(function(k){var a=document.createElement('a');a.href='?design='+k;a.textContent=k==='0'?'Actuel':'Design '+k;a.title=N[k];
    a.setAttribute('style','color:#fff;text-decoration:none;padding:7px 10px;border-radius:999px;white-space:nowrap;'+(k===d?'background:#e8601c':''));bar.appendChild(a);});
  (document.body?Promise.resolve():new Promise(function(r){document.addEventListener('DOMContentLoaded',r)})).then(function(){document.body.appendChild(bar);});
})();
