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
